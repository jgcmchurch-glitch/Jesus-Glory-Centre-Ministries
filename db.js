import { SCHEMA } from './schema.js';
import { buildSeed } from './seed.js';

let ready = false;

export async function db(env) {
  const d = env.DB;
  if (!ready) {
    await d.exec(SCHEMA);
    const seeded = await d.prepare("SELECT value FROM settings WHERE key='seeded'").first();
    if (!seeded) {
      const seed = buildSeed(new Date());
      for (let i = 0; i < seed.length; i += 40) {
        await d.exec(seed.slice(i, i + 40).join(';\n'));
      }
    }
    ready = true;
  }
  return d;
}

export async function getSettings(d) {
  const rows = await d.prepare('SELECT key, value FROM settings').all();
  const out = {};
  for (const r of rows.results) out[r.key] = r.value;
  return out;
}

export async function setSetting(d, key, value) {
  await d
    .prepare('INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value')
    .bind(key, String(value ?? ''))
    .run();
}

export async function getPublicData(env) {
  const d = await db(env);
  const [heroes, milestones, ministries, services, events, leaders, beliefs, values, gallery, settings] =
    await Promise.all([
      d.prepare('SELECT * FROM heroes ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM milestones ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM ministries ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM services ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM events ORDER BY starts_at').all(),
      d.prepare('SELECT * FROM leaders ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM beliefs ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM values_list ORDER BY sort, id').all(),
      d.prepare('SELECT * FROM gallery ORDER BY id DESC').all(),
      getSettings(d),
    ]);
  return {
    settings,
    heroes: heroes.results,
    milestones: milestones.results,
    ministries: ministries.results,
    services: services.results,
    events: events.results.filter((e) => e.published === 1),
    leaders: leaders.results,
    beliefs: beliefs.results,
    values: values.results,
    gallery: gallery.results,
  };
}

/* ---------- auth ---------- */

const enc = new TextEncoder();
const hex = (buf) =>
  [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

export async function hashPassword(password, saltHex) {
  const salt = saltHex
    ? Uint8Array.from(saltHex.match(/.{2}/g).map((h) => parseInt(h, 16)))
    : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' },
    key,
    256
  );
  return { hash: hex(bits), salt: hex(salt) };
}

export async function adminExists(d) {
  const row = await d.prepare("SELECT value FROM settings WHERE key='admin_hash'").first();
  return !!row;
}

export async function createAdmin(d, password) {
  const { hash, salt } = await hashPassword(password);
  await setSetting(d, 'admin_hash', hash);
  await setSetting(d, 'admin_salt', salt);
}

export async function verifyAdmin(d, password) {
  const hashRow = await d.prepare("SELECT value FROM settings WHERE key='admin_hash'").first();
  const saltRow = await d.prepare("SELECT value FROM settings WHERE key='admin_salt'").first();
  if (!hashRow || !saltRow) return false;
  const { hash } = await hashPassword(password, saltRow.value);
  return timingSafeEqual(hash, hashRow.value);
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

export function readCookie(request, name) {
  const cookie = request.headers.get('Cookie') || '';
  const m = cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return m ? decodeURIComponent(m[1]) : '';
}

export async function createSession(d) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const expires = new Date(Date.now() + 12 * 3600 * 1000).toISOString();
  await d.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(new Date().toISOString()).run();
  await d.prepare('INSERT INTO sessions (token, expires_at) VALUES (?,?)').bind(token, expires).run();
  return token;
}

export async function isAuthed(request, env) {
  const d = await db(env);
  const token = readCookie(request, 'jgc_session');
  if (!token) return false;
  const row = await d.prepare('SELECT expires_at FROM sessions WHERE token=?').bind(token).first();
  return !!row && row.expires_at > new Date().toISOString();
}
