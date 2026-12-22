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
  const { taken, closed } = await call('bookings');
  return fittingDays(taken, closed).flatMap(d => d.groups.flatMap(g => g.slots.filter(s => s.open).map(s => ({ date: d.date, slot: s.time }))));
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
  await t.test('products and photos saved in the admin panel come back', async () => {
    const h = await admin(), act = b => call('admin', 'POST', b, h);
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(200, 1)]).toString('base64');
    assert.equal((await act({ action: 'savePhoto', small: 'aGk=', large: jpg })).status, 400);
    const { id: photo } = await act({ action: 'savePhoto', small: jpg, large: jpg });
    const img = await (await load('photo')).fetch(new Request(`http://x.test/api/photo?file=${photo.slice(8)}-900.jpg`));
    assert.equal(img.headers.get('content-type'), 'image/jpeg');
    assert.equal(Buffer.from(await img.arrayBuffer()).toString('base64'), jpg);
    const product = { name: 'Test <b>Blouse', price: 2500, cat: 'festive', desc: 'A blouse made for this test.', imgs: [photo], ai: false };
    for (const bad of [{ price: 0 }, { price: 10.5 }, { imgs: [] }, { imgs: ['https://evil.example/x.jpg'] }, { cat: 'hats' }, { name: '' }]) assert.equal((await act({ action: 'saveProduct', product: { ...product, ...bad } })).status, 400);
    const { id } = await act({ action: 'saveProduct', product });
    assert.equal((await act({ action: 'saveProduct', id, product: { ...product, price: 2600 }, hidden: true })).id, id);
    const saved = (await call('admin', 'GET', undefined, h)).products.find(p => p.id === id);
    assert.deepEqual([saved.data.name, saved.data.price, saved.hidden], ['Test bBlouse', 2600, true]);
    assert.equal((await act({ action: 'saveProduct', id: '../x', product })).status, 400);
    assert.equal((await act({ action: 'toString' })).status, 400);
    assert.equal((await act({ action: 'publish' })).status, 503);
  });
  await t.test('a fitting can be moved to a free time only, and a day off takes no bookings', async () => {
    const h = await admin(), act = b => call('admin', 'POST', b, h), [a, b, c] = (await freeSlots()).reverse();
    const x = await call('bookings', 'POST', booking(a)), y = await call('bookings', 'POST', booking(b));
    assert.equal((await act({ action: 'moveBooking', id: x.id, ...b })).status, 409);
    assert.equal((await act({ action: 'moveBooking', id: x.id, ...c })).status, 200);
    assert.equal((await call('bookings', 'POST', booking(a))).status, 200);
    const off = await act({ action: 'closeDay', date: b.date });
    assert.ok(y.id && off.booked >= 1);
    assert.ok(!(await freeSlots()).some(s => s.date === b.date));
    assert.equal((await call('bookings', 'POST', booking(b))).status, 409);
    assert.equal((await act({ action: 'openDay', date: b.date })).status, 200);
    assert.ok((await freeSlots()).some(s => s.date === b.date));
  });
  await t.test('an order price can be set and cleared', async () => {
    const h = await admin(), o = await call('orders', 'POST', order());
    for (const total of [4100, null]) {
      assert.equal((await call('admin', 'POST', { action: 'setPrice', id: o.id, total }, h)).status, 200);
      assert.equal((await call('admin', 'GET', undefined, h)).orders.find(x => x.id === o.id).total, total);
    }
    assert.equal((await call('admin', 'POST', { action: 'setPrice', id: o.id, total: -1 }, h)).status, 400);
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
