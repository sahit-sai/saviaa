// Phone and computer alerts for new bookings and orders (standard web push, no account needed).
// The signing keys are made on first use and kept in the database.
import { generateVAPIDKeys, sendNotification } from 'web-push';
import { waitUntil } from '@vercel/functions';
import { query, T } from './db.js';

async function keys() {
  const find = async () => (await query(`select value from ${T.settings} where key = 'alert_keys'`))[0]?.value;
  const have = await find();
  if (have) return have;
  await query(`insert into ${T.settings} (key, value) values ('alert_keys', $1) on conflict do nothing`, [JSON.stringify(generateVAPIDKeys())]);
  return find();
}
export const alertPublicKey = async () => (await keys()).publicKey;

export async function sendAlert(title, body, only) {
  const devices = await query(`select endpoint, keys from ${T.alert_devices} where $1::text is null or endpoint = $1`, [only ?? null]);
  if (!devices.length) return 0;
  const { publicKey, privateKey } = await keys();
  const sent = await Promise.allSettled(devices.map(d => sendNotification(d, JSON.stringify({ title, body, url: '/saviah' }), {
    vapidDetails: { subject: 'https://www.saviaa.in', publicKey, privateKey }, TTL: 86400, urgency: 'high', timeout: 8000
  })));
  // Browsers answer 404 or 410 when a device has turned alerts off.
  const gone = devices.filter((_, i) => [404, 410].includes(sent[i].reason?.statusCode)).map(d => d.endpoint);
  if (gone.length) await query(`delete from ${T.alert_devices} where endpoint = any($1)`, [gone]);
  return sent.filter(s => s.status === 'fulfilled').length;
}
// Sends after the customer has their answer. A failed alert never affects the booking or order.
export const alertLater = (title, body) => waitUntil(sendAlert(title, body).catch(e => console.error('Alert failed:', e.message)));
