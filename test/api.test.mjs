// Runs only against a throwaway database: TEST_DATABASE_URL=postgres://... npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { fittingDays } from '../lib/schedule.js';

const skip = !process.env.TEST_DATABASE_URL && 'set TEST_DATABASE_URL to run';
Object.assign(process.env, { DATABASE_URL: process.env.TEST_DATABASE_URL || '', ADMIN_USER: 'test', ADMIN_PASSWORD: 'test-password', ADMIN_SECRET: 'test-secret', VERCEL_ENV: 'preview' });
const load = async n => (await import(`../api/${n}.js`)).default;
const { makeToken } = await import('../lib/admin-auth.js');

const call = async (name, method = 'GET', body, headers = {}) => {
  const r = await (await load(name)).fetch(new Request(`http://x.test/api/${name}`, { method, headers: { host: 'x.test', ...headers }, body: body && JSON.stringify(body) }));
  return { status: r.status, ...(await r.json()) };
};
const phone = () => '9' + String(Math.floor(Math.random() * 1e9)).padStart(9, '0');
const freeSlots = async () => {
  const { taken } = await call('bookings');
  return fittingDays(taken).flatMap(d => d.groups.flatMap(g => g.slots.filter(s => s.open).map(s => ({ date: d.date, slot: s.time }))));
};
const booking = o => ({ key: randomUUID(), name: 'Test Person', phone: phone(), service: 'Trial Fitting & Adjustments', notes: '', ...o });
const order = o => ({ key: randomUUID(), name: 'Test Person', phone: phone(), items: [{ id: 'p1', qty: 1, extra: 0, opts: { neck: 'Boat' } }], ship: 'pickup', pay: 'UPI', total: 3450, note: '', ...o });
const admin = async () => ({ cookie: `sv_admin=${encodeURIComponent(await makeToken(process.env))}` });

test('API', { skip }, async t => {
  await t.test('only one of many simultaneous bookings gets the slot', async () => {
    const [s] = await freeSlots();
    const r = await Promise.all(Array.from({ length: 6 }, () => call('bookings', 'POST', booking(s))));
    assert.deepEqual(r.map(x => x.status).sort(), [200, 409, 409, 409, 409, 409]);
  });
  await t.test('retrying the same booking returns the same reference', async () => {
    const [s] = await freeSlots(), b = booking(s);
    const r = await Promise.all([call('bookings', 'POST', b), call('bookings', 'POST', b)]);
    assert.equal(r[0].id, r[1].id); assert.match(r[0].id, /^BK-\d{6}$/);
  });
  await t.test('Sunday before 3 pm, past and made-up times are refused', async () => {
    const sunday = fittingDays().find(d => new Date(d.date).getUTCDay() === 0).date;
    for (const s of [{ date: sunday, slot: '10:30 AM' }, { date: sunday, slot: '02:30 PM' }, { date: '2020-01-01', slot: '02:30 PM' }, { date: sunday, slot: '03:00 AM' }]) assert.equal((await call('bookings', 'POST', booking(s))).status, 409);
  });
  await t.test('one phone number holds at most 3 fittings', async () => {
    const slots = await freeSlots(), p = phone(), got = [];
    for (let i = 0; i < 4; i++) got.push((await call('bookings', 'POST', booking({ ...slots[i], phone: p }))).status);
    assert.deepEqual(got, [200, 200, 200, 429]);
  });
  await t.test('admin needs a login and sees everything; cancelling frees the slot', async () => {
    for (const m of ['GET', 'POST', 'PATCH', 'DELETE']) assert.equal((await call('admin', m, m === 'GET' ? undefined : {})).status, 401);
    const h = await admin(), [s] = await freeSlots();
    const bk = await call('bookings', 'POST', booking(s));
    const o = await call('orders', 'POST', order({ ship: 'india', address: '12 Beach Road', city: 'Hyderabad', pin: '500001' }));
    const slip = await call('slips', 'POST', { key: randomUUID(), measurements: { Bust: '36 in' }, notes: '' });
    const all = await call('admin', 'GET', undefined, h);
    assert.equal(all.bookings.find(x => x.id === bk.id).date, s.date);
    assert.equal(all.orders.find(x => x.id === o.id).address, '12 Beach Road');
    assert.deepEqual(all.slips.find(x => x.id === slip.id).measurements, { Bust: '36 in' });
    assert.equal((await call('admin', 'PATCH', { type: 'bookings', id: bk.id, status: 'Cancelled' }, h)).status, 200);
    assert.equal((await call('bookings', 'POST', booking(s))).status, 200);
    assert.equal((await call('admin', 'PATCH', { type: 'bookings', id: bk.id, status: 'New' }, h)).status, 409);
    assert.equal((await call('admin', 'DELETE', { type: 'orders', id: o.id }, h)).status, 200);
    assert.equal((await call('admin', 'PATCH', { type: 'constructor', id: 'x', status: 'New' }, h)).status, 400);
  });
  await t.test('bad input and other websites are refused', async () => {
    assert.equal((await call('orders', 'POST', order({ phone: '12345' }))).status, 400);
    assert.equal((await call('orders', 'POST', order({ items: [] }))).status, 400);
    assert.equal((await call('orders', 'POST', order({ ship: 'india' }))).status, 400);
    assert.equal((await call('orders', 'POST', order({ total: undefined }))).status, 200);
    assert.equal((await call('orders', 'POST', order({ total: -5 }))).status, 400);
    assert.equal((await call('orders', 'POST', order({ key: 'x' }))).status, 400);
    assert.equal((await call('orders', 'POST', order(), { origin: 'https://evil.example' })).status, 403);
  });
});
