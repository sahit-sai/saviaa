// POST: keep a copy of the homepage measurement form, which customers also send on WhatsApp.
import { api, clientKey, HttpError, insert, limitByIp, readBody, T, text } from '../lib/db.js';

export default api(async request => {
  if (request.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const b = await readBody(request), client_key = clientKey(b);
  const rows = Object.entries(b.measurements || {}).slice(0, 20).map(([k, v]) => [text(k, 40), text(v, 20)]).filter(([k, v]) => k && v);
  if (!rows.length) throw new HttpError(400, 'Please add at least one measurement.');
  const ip_hash = await limitByIp(request, T.slips, 15);
  return { id: await insert(T.slips, 'SLIP-', { client_key, measurements: JSON.stringify(Object.fromEntries(rows)), notes: text(b.notes, 1000), ip_hash }) };
});
