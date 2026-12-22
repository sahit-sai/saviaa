// Login cookie for the admin panel, shared by middleware.js and api/admin.js.
export const COOKIE = 'sv_admin';
export const DAYS = 7;
const enc = new TextEncoder();

const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
// Compare two strings without leaking how much of them matched.
export async function same(a, b) {
  const [x, y] = await Promise.all([hmac('cmp', String(a)), hmac('cmp', String(b))]);
  let d = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
export const isConfigured = env => !!(env.ADMIN_USER && env.ADMIN_PASSWORD && env.ADMIN_SECRET);
const signingKey = env => env.ADMIN_SECRET + '|' + env.ADMIN_PASSWORD;

export async function makeToken(env) {
  const exp = Date.now() + DAYS * 864e5;
  return `${exp}.${await hmac(signingKey(env), 'saviah:' + exp)}`;
}
async function validToken(env, token) {
  const [exp, sig] = String(token || '').split('.');
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  return same(sig, await hmac(signingKey(env), 'saviah:' + exp));
}
function readCookie(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  try { return m ? decodeURIComponent(m[1]) : ''; } catch { return ''; }
}
export const isLoggedIn = async (req, env) => isConfigured(env) && validToken(env, readCookie(req, COOKIE));
