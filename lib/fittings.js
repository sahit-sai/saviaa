import { query, T } from './db.js';
import { fittingDays } from './schedule.js';

// Times already booked and days off, from today on.
export async function busyTimes() {
  const [taken, closed] = await Promise.all([
    query(`select to_char(day, 'YYYY-MM-DD') date, slot from ${T.bookings} where status <> 'Cancelled' and day >= (now() at time zone 'Asia/Kolkata')::date`),
    query(`select to_char(day, 'YYYY-MM-DD') date from ${T.closed_days} where day >= (now() at time zone 'Asia/Kolkata')::date order by day`)
  ]);
  return { taken, closed: closed.map(c => c.date) };
}
export async function isBookable(date, slot) {
  const { taken, closed } = await busyTimes();
  return !!fittingDays(taken, closed).find(d => d.date === date)?.groups.flatMap(g => g.slots).find(s => s.time === slot)?.open;
}
