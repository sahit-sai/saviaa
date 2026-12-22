// Postgres storage for bookings, orders and measurement slips.
// Needs DATABASE_URL, which Vercel adds by itself when a Neon database is connected to the
// project (Storage tab). Tables are created on first use. Preview deployments keep their
// data in a separate "preview" schema, so testing never mixes with real customers.
import pg from 'pg';
import { randomInt } from 'node:crypto';
import { hmac } from './admin-auth.js';

const S = process.env.VERCEL_ENV === 'preview' ? 'preview' : 'public';
export const T = Object.fromEntries(['bookings', 'orders', 'slips', 'products', 'photos', 'closed_days', 'alert_devices', 'settings'].map(t => [t, `${S}.${t}`]));

const SCHEMA = `
  select pg_advisory_xact_lock(780424);
  create schema if not exists ${S};
  create table if not exists ${T.bookings} (
    id text primary key, client_key uuid not null unique, name text not null, phone text not null,
    service text not null, day date not null, slot text not null, notes text not null default '',
    status text not null default 'New', ip_hash text not null default '', created_at timestamptz not null default now());
  create unique index if not exists bookings_one_per_slot on ${T.bookings} (day, slot) where status <> 'Cancelled';
  create table if not exists ${T.orders} (
    id text primary key, client_key uuid not null unique, name text not null, phone text not null, email text not null default '',
    items jsonb not null, ship text not null, address text not null default '', city text not null default '', pin text not null default '',
    pay text not null, total integer, note text not null default '',
    status text not null default 'Pending Review', ip_hash text not null default '', created_at timestamptz not null default now());
  create table if not exists ${T.slips} (
    id text primary key, client_key uuid not null unique, name text not null default '', phone text not null default '',
    measurements jsonb not null, notes text not null default '',
    status text not null default 'New', ip_hash text not null default '', created_at timestamptz not null default now());
  create table if not exists ${T.products} (
    id text primary key, data jsonb not null, hidden boolean not null default false,
    created_at timestamptz not null default now(), updated_at timestamptz not null default now());
  create table if not exists ${T.photos} (
    id text not null, size integer not null, data bytea not null, created_at timestamptz not null default now(), primary key (id, size));
  create table if not exists ${T.closed_days} (day date primary key);
  create table if not exists ${T.alert_devices} (endpoint text primary key, keys jsonb not null, created_at timestamptz not null default now());
  create table if not exists ${T.settings} (key text primary key, value jsonb not null);`;

let pool, ready;
export async function query(text, values) {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) throw new HttpError(503, 'Storage is not set up yet.');
  pool ??= new pg.Pool({ connectionString, max: 3, idleTimeoutMillis: 5000, connectionTimeoutMillis: 8000 })
    .on('error', e => console.error('Idle database connection failed:', e.message));
  ready ??= pool.query(SCHEMA).catch(e => { ready = null; throw e; });
  await ready;
  return (await pool.query(text, values)).rows;
}

export const closeDb = () => pool?.end();

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code; }
}
export const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// Wraps an API handler: same-site JSON requests only, and no internal details in errors.
export const api = handler => ({
  async fetch(request) {
    try {
      if (request.method !== 'GET') {
        const origin = request.headers.get('origin');
        if (origin && (!URL.canParse(origin) || new URL(origin).host !== request.headers.get('host'))) throw new HttpError(403, 'Please use the Saviaa website.');
      }
      const result = await handler(request);
      return result instanceof Response ? result : json(result);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message, code: e.code }, e.status);
      console.error(`${request.method} ${new URL(request.url).pathname} failed:`, e.code || '', e.message);
      return json({ error: 'Something went wrong on our side.' }, 500);
    }
  }
});

export async function readBody(request, max = 30000) {
  const raw = await request.text();
  if (raw.length > max) throw new HttpError(413, 'That is too much to send at once.');
  let b; try { b = JSON.parse(raw); } catch { b = null; }
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new HttpError(400, 'Please check the form and try again.');
  return b;
}
export const text = (v, max) => (typeof v === 'string' ? v : '').replace(/\0/g, '').trim().slice(0, max);
export function person(b) {
  const name = text(b.name, 80), phone = text(b.phone, 30).replace(/\D/g, '').slice(-10);
  if (name.length < 2) throw new HttpError(400, 'Please enter your full name.');
  if (!/^[6-9]\d{9}$/.test(phone)) throw new HttpError(400, 'Please enter a valid 10-digit mobile number.');
  return { name, phone };
}
// Made once per form by the browser, so a retry or double tap never saves the same thing twice.
export function clientKey(b) {
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(b.key)) throw new HttpError(400, 'Please reload the page and try again.');
  return b.key.toLowerCase();
}
export const newId = prefix => prefix + randomInt(100000, 1000000);

// Stops one connection from flooding the shop. Only a scrambled form of the IP is kept.
export async function limitByIp(request, table, perHour) {
  const ip = request.headers.get('x-real-ip') || '';
  if (!ip) return '';
  const hash = await hmac(process.env.ADMIN_SECRET || 'saviaa', 'ip:' + ip);
  const [{ n }] = await query(`select count(*)::int n from ${table} where ip_hash = $1 and created_at > now() - interval '1 hour'`, [hash]);
  if (n >= perHour) throw new HttpError(429, 'Too many requests from your connection. Please message us on WhatsApp instead.');
  return hash;
}
// Inserts a row under a fresh short id, trying again if that id is already used.
export async function insert(table, prefix, row) {
  for (let i = 0; ; i++) {
    const r = { id: newId(prefix), ...row }, cols = Object.keys(r);
    try {
      await query(`insert into ${table} (${cols}) values (${cols.map((_, n) => '$' + (n + 1))})`, Object.values(r));
      return r.id;
    } catch (e) {
      if (e.code === '23505' && /_pkey$/.test(e.constraint) && i < 5) continue;
      if (e.code === '23505' && /client_key/.test(e.constraint)) return (await query(`select id from ${table} where client_key = $1`, [row.client_key]))[0].id;
      throw e;
    }
  }
}
