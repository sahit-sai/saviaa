// Protects the Saviaa admin panel at /saviah.
// Runs on Vercel's servers before anything is sent, so the admin page is never
// delivered to anyone who hasn't logged in. Customers' pages are not touched.
//
// Set these in Vercel → Project → Settings → Environment Variables:
//   ADMIN_USER      the login name you'll type
//   ADMIN_PASSWORD  a long, unique password (12+ characters)
//   ADMIN_SECRET    a long random string used to sign the login cookie
// Changing ADMIN_PASSWORD or ADMIN_SECRET logs out every device.
import { next, rewrite } from '@vercel/functions';

export const config = { matcher: ['/saviah', '/saviah/:path*', '/_saviah', '/_saviah/:path*'] };

const COOKIE = 'sv_admin';
const DAYS = 7;
const enc = new TextEncoder();

const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', k, enc.encode(msg)));
}
// Compare two strings without leaking how much of them matched.
async function same(a, b) {
  const [x, y] = await Promise.all([hmac('cmp', String(a)), hmac('cmp', String(b))]);
  let d = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
const signingKey = env => env.ADMIN_SECRET + '|' + env.ADMIN_PASSWORD;

async function makeToken(env) {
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
  return m ? decodeURIComponent(m[1]) : '';
}

const PRIVATE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY' };
const html = (body, status = 200, extra = {}) =>
  new Response(body, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...PRIVATE, ...extra } });
const redirect = (to, cookie) =>
  new Response(null, { status: 303, headers: { Location: to, ...PRIVATE, ...(cookie ? { 'Set-Cookie': cookie } : {}) } });
const notFound = () => new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain', ...PRIVATE } });

const loginPage = (error = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Sign in · Saviaa</title>
<style>
:root{--bone:#F7F4EF;--ink:#111;--stone:#6B6662;--line:#E4DED6;--wine:#7A1F3D}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bone);color:var(--ink);font:15px/1.6 "Helvetica Neue",Arial,sans-serif;padding:20px}
form{width:100%;max-width:360px;background:#fff;border:1px solid var(--line);padding:36px 32px;display:flex;flex-direction:column;gap:16px}
h1{margin:0 0 4px;font-weight:300;font-size:26px;letter-spacing:-.02em}
label{display:flex;flex-direction:column;gap:6px;font-size:13px;color:var(--stone)}
input{font:inherit;font-size:16px;padding:12px;border:1px solid var(--line);background:var(--bone);color:var(--ink)}
input:focus{outline:1px solid var(--wine);outline-offset:2px}
button{font:inherit;background:var(--wine);color:var(--bone);border:0;padding:14px;cursor:pointer;margin-top:6px}
button:hover{opacity:.9}.err{color:var(--wine);font-size:13px;margin:0}
</style></head><body>
<form method="post" action="/saviah/login">
<h1>Saviaa atelier</h1>
${error ? `<p class="err" role="alert">${error}</p>` : ''}
<label>Username<input name="user" autocomplete="username" required autofocus></label>
<label>Password<input name="password" type="password" autocomplete="current-password" required></label>
<button type="submit">Sign in</button>
</form></body></html>`;

export default async function middleware(request) {
  const url = new URL(request.url);
  const env = process.env;
  const path = url.pathname.replace(/\/+$/, '') || '/';

  // Fail closed: without credentials configured, nobody gets in.
  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD || !env.ADMIN_SECRET) {
    return html('<p style="font-family:sans-serif;padding:40px">Admin login is not set up yet. Add ADMIN_USER, ADMIN_PASSWORD and ADMIN_SECRET in Vercel, then redeploy.</p>', 503);
  }
  const loggedIn = await validToken(env, readCookie(request, COOKIE));
  const secure = url.protocol === 'https:' ? '; Secure' : '';

  // The built admin file is only reachable through /saviah.
  if (path === '/_saviah' || path.startsWith('/_saviah/')) return loggedIn ? next({ headers: PRIVATE }) : notFound();

  if (path === '/saviah/login') {
    if (request.method !== 'POST') return redirect('/saviah');
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return html(loginPage('Please sign in from this page.'), 403);
    const form = await request.formData().catch(() => null);
    const okUser = await same(form?.get('user') || '', env.ADMIN_USER);
    const okPass = await same(form?.get('password') || '', env.ADMIN_PASSWORD);
    if (!(okUser && okPass)) {
      await new Promise(r => setTimeout(r, 1200)); // slows down password guessing
      return html(loginPage('That username or password is wrong.'), 401);
    }
    const cookie = `${COOKIE}=${encodeURIComponent(await makeToken(env))}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DAYS * 86400}${secure}`;
    return redirect('/saviah', cookie);
  }

  if (path === '/saviah/logout') {
    return redirect('/saviah', `${COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`);
  }

  if (path === '/saviah') {
    if (!loggedIn) return html(loginPage());
    return rewrite(new URL('/_saviah/index.html', request.url), { headers: PRIVATE });
  }

  return notFound();
}
