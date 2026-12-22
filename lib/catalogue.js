// Products changed in the admin panel are stored in the database and replace the ones written
// in index.html (same id) or are added to them, each time the site is built.
import { HttpError, text } from './db.js';

const CATEGORIES = ['bridal', 'festive', 'party', 'everyday'];
const PHOTO = /^(\/images\/blouses\/[\w-]{1,80}|\/photos\/[0-9a-f]{16}|\d{6,16}-[0-9a-f]{6,20})$/;

// rows: [{ id, data, hidden }], newest product first. New products go to the front of the shop.
export function mergeCatalogue(base, rows) {
  const byId = new Map(rows.map(r => [r.id, r])), known = new Set(base.map(p => p.id));
  return [...rows.filter(r => !known.has(r.id)).map(r => ({ ...r.data, id: r.id })), ...base.map(p => (byId.has(p.id) ? { ...byId.get(p.id).data, id: p.id } : p))]
    .filter(p => !byId.get(p.id)?.hidden);
}

export function cleanProduct(b) {
  const t = (v, max) => text(v, max).replace(/[<>]/g, '');
  const p = { name: t(b.name, 90), cat: b.cat, price: b.price, desc: t(b.desc, 600), imgs: Array.isArray(b.imgs) ? b.imgs.slice(0, 6) : [] };
  const need = (ok, message) => { if (!ok) throw new HttpError(400, message); };
  need(p.name.length >= 3, 'Please enter a product name.');
  need(CATEGORIES.includes(p.cat), 'Please choose a category.');
  need(Number.isInteger(p.price) && p.price > 0 && p.price <= 1e6, 'Please enter the price in whole rupees.');
  need(p.desc.length >= 10, 'Please write a short description.');
  need(p.imgs.length && p.imgs.every(i => typeof i === 'string' && PHOTO.test(i)), 'Please add at least one photo.');
  for (const k of ['tag', 'neck', 'back', 'sleeve', 'closure']) if (t(b[k], 60)) p[k] = t(b[k], 60);
  if (b.design === true) p.design = true;
  p.ai = b.ai === true;
  return p;
}
