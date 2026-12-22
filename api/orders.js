// POST: place an order from the checkout.
import { api, clientKey, HttpError, insert, limitByIp, query, readBody, T } from '../lib/db.js';
import { alertLater } from '../lib/alerts.js';
import { cleanOrder } from '../lib/order.js';

export default api(async request => {
  if (request.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const b = await readBody(request), client_key = clientKey(b), order = cleanOrder(b);
  const ip_hash = await limitByIp(request, T.orders, 15);
  const [before] = await query(`select id from ${T.orders} where client_key = $1`, [client_key]);
  if (before) return { id: before.id };
  const id = await insert(T.orders, 'SV', { client_key, ...order, ip_hash });
  alertLater('New order', `${order.name}, order ${id}`);
  return { id };
});
