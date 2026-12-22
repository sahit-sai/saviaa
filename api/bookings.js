// GET: times already taken. POST: book a fitting.
import { api, clientKey, HttpError, insert, limitByIp, person, query, readBody, T, text } from '../lib/db.js';
import { fittingDays } from '../lib/schedule.js';

const SERVICES = ['Bridal Trousseau Consultation', 'Bespoke Blouse Fitting & Cut', 'Trial Fitting & Adjustments', 'WhatsApp Video Consultation'];

export default api(async request => {
  if (request.method === 'GET') {
    return { taken: await query(`select to_char(day, 'YYYY-MM-DD') date, slot from ${T.bookings}
      where status <> 'Cancelled' and day >= (now() at time zone 'Asia/Kolkata')::date`) };
  }
  if (request.method !== 'POST') throw new HttpError(405, 'Not allowed.');
  const b = await readBody(request), client_key = clientKey(b), who = person(b);
  // A retry of a booking that did get saved.
  const [done] = await query(`select id from ${T.bookings} where client_key = $1`, [client_key]);
  if (done) return { id: done.id };

  if (!SERVICES.includes(b.service)) throw new HttpError(400, 'Please choose a service.');
  const slot = fittingDays().find(d => d.date === b.date)?.groups.flatMap(g => g.slots).find(s => s.time === b.slot);
  if (!slot?.open) throw new HttpError(409, 'That time is not available. Please choose another.', 'slot_unavailable');
  const [{ n }] = await query(`select count(*)::int n from ${T.bookings}
    where phone = $1 and status <> 'Cancelled' and day >= (now() at time zone 'Asia/Kolkata')::date`, [who.phone]);
  if (n >= 3) throw new HttpError(429, 'You already have 3 fittings booked. Please message us on WhatsApp to change them.');
  const ip_hash = await limitByIp(request, T.bookings, 10);
  try {
    return { id: await insert(T.bookings, 'BK-', { client_key, ...who, service: b.service, day: b.date, slot: b.slot, notes: text(b.notes, 1000), ip_hash }) };
  } catch (e) {
    if (e.code !== '23505') throw e;
    const [mine] = await query(`select id from ${T.bookings} where client_key = $1`, [client_key]);
    if (mine) return { id: mine.id };
    throw new HttpError(409, 'Someone just booked that time. Please choose another.', 'slot_unavailable');
  }
});
