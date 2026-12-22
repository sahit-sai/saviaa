import { HttpError, person, text } from './db.js';

const SHIP = ['pickup', 'vizag', 'india'], PAY = ['UPI', 'Card', 'Pay at atelier'];
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

// Checks an order from the checkout or the admin panel and keeps only the known fields.
// The total is optional, because the price can be agreed with the customer later.
// The admin panel points out a total that differs from the website price.
export function cleanOrder(b) {
  const bad = () => { throw new HttpError(400, 'Please check your order and try again.'); };
  if (!Array.isArray(b.items) || !b.items.length || b.items.length > 30) bad();
  const items = b.items.map(it => {
    if (!it || typeof it !== 'object' || !/^[\w-]{1,30}$/.test(it.id) || !whole(it.qty, 1, 50) || !whole(it.extra ?? 0, 0, 1e5)) bad();
    const o = it.opts || {}, opts = {};
    for (const k of ['colour', 'neck', 'sleeve', 'back', 'fabric', 'fit', 'size', 'meas']) if (text(o[k], 300)) opts[k] = text(o[k], 300);
    return { id: it.id, qty: it.qty, extra: it.extra ?? 0, opts };
  });
  if (!SHIP.includes(b.ship) || !PAY.includes(b.pay) || !(b.total == null || whole(b.total, 0, 1e7))) bad();
  const address = b.ship === 'pickup' ? {} : { address: text(b.address, 300), city: text(b.city, 80), pin: text(b.pin, 6) };
  if (b.ship !== 'pickup' && (address.address.length < 6 || !/^\d{6}$/.test(address.pin))) throw new HttpError(400, 'Please enter your full address and PIN code.');
  return { ...person(b), email: text(b.email, 120), items: JSON.stringify(items), ship: b.ship, ...address, pay: b.pay, total: b.total ?? null, note: text(b.note, 1000) };
}
