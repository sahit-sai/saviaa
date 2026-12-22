// Changes made in the admin panel besides orders' and bookings' status. api/admin.js checks the login first.
import { randomBytes } from 'node:crypto';
import { HttpError, newId, query, T, text } from './db.js';
import { cleanProduct } from './catalogue.js';
import { isBookable } from './fittings.js';
import { sendAlert } from './alerts.js';

const day = v => {
  if (!/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(Date.parse(v))) throw new HttpError(400, 'Please choose a date.');
  return v;
};
const jpeg = v => {
  const data = Buffer.from(typeof v === 'string' ? v : '', 'base64');
  if (data.length < 100 || data.length > 1.5e6 || data.readUIntBE(0, 3) !== 0xffd8ff) throw new HttpError(400, 'That photo could not be used. Please try another.');
  return data;
};
const one = rows => { if (!rows.length) throw new HttpError(404, 'That record no longer exists.'); return { id: rows[0].id }; };

export const ACTIONS = {
  async saveProduct(b) {
    const id = b.id ? text(b.id, 12) : newId('p');
    if (!/^p\d{1,6}$/.test(id)) throw new HttpError(400, 'Unknown product.');
    await query(`insert into ${T.products} (id, data, hidden) values ($1, $2, $3)
      on conflict (id) do update set data = excluded.data, hidden = excluded.hidden, updated_at = now()`, [id, JSON.stringify(cleanProduct(b.product || {})), b.hidden === true]);
    return { id };
  },
  async savePhoto(b) {
    const id = randomBytes(8).toString('hex');
    await query(`insert into ${T.photos} (id, size, data) values ($1, 400, $2), ($1, 900, $3)`, [id, jpeg(b.small), jpeg(b.large)]);
    return { id: `/photos/${id}` };
  },
  // Rebuilds the site with the saved products.
  async publish() {
    const hook = process.env.DEPLOY_HOOK_URL || '';
    if (!hook.startsWith('https://api.vercel.com/v1/integrations/deploy/')) throw new HttpError(503, 'Publishing is not set up yet. Your changes are saved and will go live with the next site update.');
    const r = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(10000) });
    if (!r.ok) throw new HttpError(502, 'Vercel did not start the update. Your changes are saved. Please try again in a few minutes.');
    return { ok: true };
  },
  async setPrice(b) {
    if (!(b.total === null || (Number.isInteger(b.total) && b.total >= 0 && b.total <= 1e7))) throw new HttpError(400, 'Please enter the price in whole rupees.');
    return one(await query(`update ${T.orders} set total = $2 where id = $1 returning id`, [text(b.id, 20), b.total]));
  },
  async moveBooking(b) {
    const taken = () => new HttpError(409, 'That time is not available. Please choose another.');
    if (!await isBookable(b.date, b.slot)) throw taken();
    return one(await query(`update ${T.bookings} set day = $2, slot = $3 where id = $1 and status <> 'Cancelled' returning id`, [text(b.id, 20), b.date, b.slot])
      .catch(e => { throw e.code === '23505' ? taken() : e; }));
  },
  async closeDay(b) {
    await query(`insert into ${T.closed_days} (day) values ($1) on conflict do nothing`, [day(b.date)]);
    const [{ n }] = await query(`select count(*)::int n from ${T.bookings} where day = $1 and status <> 'Cancelled'`, [b.date]);
    return { booked: n };
  },
  async openDay(b) { await query(`delete from ${T.closed_days} where day = $1`, [day(b.date)]); return { ok: true }; },
  async alertsOn(b) {
    const { endpoint, keys } = b.device || {};
    if (!/^https:\/\//.test(endpoint) || endpoint.length > 1000 || !text(keys?.p256dh, 200) || !text(keys?.auth, 100)) throw new HttpError(400, 'This device could not be added.');
    await query(`insert into ${T.alert_devices} (endpoint, keys) values ($1, $2) on conflict (endpoint) do update set keys = excluded.keys`, [endpoint, JSON.stringify({ p256dh: keys.p256dh, auth: keys.auth })]);
    return { sent: await sendAlert('Alerts are on', 'New bookings and orders will show up like this.', endpoint) };
  },
  async alertsOff(b) { await query(`delete from ${T.alert_devices} where endpoint = $1`, [text(b.endpoint, 1000)]); return { ok: true }; }
};
