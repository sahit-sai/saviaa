// POST: place an order from the checkout.
import { api, clientKey, HttpError, insert, limitByIp, readBody, T } from '../lib/db.js';
import { cleanOrder } from '../lib/order.js';

export default api(async request => {
  if (request.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const b = await readBody(request), client_key = clientKey(b), order = cleanOrder(b);
  const ip_hash = await limitByIp(request, T.orders, 15);
  return { id: await insert(T.orders, 'SV', { client_key, ...order, ip_hash }) };
});
