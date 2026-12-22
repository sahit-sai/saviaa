// Everything the admin panel at /saviah reads and changes. Only answers when logged in.
import { api, clientKey, HttpError, insert, query, readBody, T, text } from '../lib/db.js';
import { cleanOrder } from '../lib/order.js';
import { ACTIONS } from '../lib/admin-actions.js';
import { alertPublicKey } from '../lib/alerts.js';
import { busyTimes } from '../lib/fittings.js';
import { isLoggedIn } from '../lib/admin-auth.js';

const STATUSES = {
  orders: ['Pending Review', 'Pattern Cutting', 'Tailoring & Zari', 'Trial Fitting', 'Shipped', 'Delivered', 'Cancelled'],
  bookings: ['New', 'Confirmed', 'Cancelled'],
  slips: ['New', 'Confirmed']
};

export default api(async request => {
  if (!await isLoggedIn(request, process.env)) throw new HttpError(401, 'Please sign in again.');
  if (request.method === 'GET') {
    const [bookings, orders, slips, products, { closed }, alertKey] = await Promise.all([
      query(`select id, name, phone, service, to_char(day, 'YYYY-MM-DD') date, slot, notes, status, created_at from ${T.bookings} order by created_at desc limit 1000`),
      query(`select id, name, phone, email, items, ship, address, city, pin, pay, total, note, status, created_at from ${T.orders} order by created_at desc limit 1000`),
      query(`select id, name, phone, measurements, notes, status, created_at from ${T.slips} order by created_at desc limit 1000`),
      query(`select id, data, hidden, updated_at from ${T.products} order by created_at desc`),
      busyTimes(), alertPublicKey()
    ]);
    return { bookings, orders, slips, products, closed, alertKey };
  }
  const b = await readBody(request, 4e6);
  if (request.method === 'POST' && b.action) {
    if (!Object.hasOwn(ACTIONS, b.action)) throw new HttpError(400, 'Unknown action.');
    return ACTIONS[b.action](b);
  }
  if (request.method === 'POST') return { id: await insert(T.orders, 'SV', { client_key: clientKey(b), ...cleanOrder(b) }) };

  if (!Object.hasOwn(STATUSES, b.type)) throw new HttpError(400, 'Unknown record.');
  const id = text(b.id, 20);
  let rows;
  if (request.method === 'PATCH') {
    if (!STATUSES[b.type].includes(b.status)) throw new HttpError(400, 'Unknown status.');
    rows = await query(`update ${T[b.type]} set status = $2 where id = $1 returning id`, [id, b.status]).catch(e => {
      if (e.code === '23505') throw new HttpError(409, 'Another customer now has that time.');
      throw e;
    });
  } else if (request.method === 'DELETE') {
    rows = await query(`delete from ${T[b.type]} where id = $1 returning id`, [id]);
  } else throw new HttpError(405, 'Not allowed.');
  if (!rows.length) throw new HttpError(404, 'That record no longer exists.');
  return { id };
});
