// Fitting times customers can book. The build copies this file into the website, and
// api/bookings.js checks every booking against it, so both always follow the same rules.
// All times are Vizag time (IST). One customer per slot.
export const FITTING_TIMES = [
  { label: 'Morning slots', slots: ['10:30 AM', '11:30 AM', '12:15 PM'] },
  { label: 'Afternoon slots', slots: ['02:30 PM', '03:45 PM', '04:45 PM'] },
  { label: 'Evening slots', slots: ['05:30 PM', '06:30 PM', '07:15 PM'] }
];
// Sunday fittings are 3 pm to 8 pm, so earlier times are not offered that day.
export const SUNDAY_FROM = '03:00 PM';
export const DAYS_AHEAD = 7;

const IST_OFFSET = 5.5 * 36e5;
export function slotStart(date, slot) {
  const [, h, m, half] = slot.match(/^(\d\d):(\d\d) (AM|PM)$/);
  return Date.parse(`${date}T00:00:00Z`) - IST_OFFSET + ((h % 12) + (half === 'PM' ? 12 : 0)) * 36e5 + m * 6e4;
}
// The bookable days from today, each with its open and unavailable times.
// taken: [{ date: '2026-12-27', slot: '03:45 PM' }], closed: ['2026-12-25'] (days off set in the admin panel)
export function fittingDays(taken = [], closed = [], now = Date.now()) {
  const busy = new Set(taken.map(t => `${t.date} ${t.slot}`));
  return Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const day = new Date(now + IST_OFFSET + i * 864e5), date = day.toISOString().slice(0, 10);
    const opens = day.getUTCDay() === 0 ? slotStart(date, SUNDAY_FROM) : 0;
    const groups = FITTING_TIMES.map(g => ({
      label: g.label,
      slots: g.slots.filter(time => slotStart(date, time) >= opens).map(time => ({ time, open: slotStart(date, time) > now && !closed.includes(date) && !busy.has(`${date} ${time}`) }))
    })).filter(g => g.slots.length);
    return { date, groups };
  });
}
export const fittingDateLabel = date =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', timeZone: 'UTC' });
