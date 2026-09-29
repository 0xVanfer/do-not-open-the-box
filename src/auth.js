// 认证：PBKDF2 密码哈希 + HttpOnly Cookie 会话
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import { randomToken, now } from './util.js';

export const COOKIE = 'bnpt_session';
const SESSION_DAYS = 30;

function toHex(buf) {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password, salt, iterations) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: enc.encode(salt), iterations, hash: 'SHA-256' },
    key,
    256,
  );
  return toHex(bits);
}

export function timingSafeEqual(a, b) {
  const x = String(a || '');
  const y = String(b || '');
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return diff === 0;
}

export async function createUser(db, { username, password, nickname, avatar, motto }, iterations = 25000) {
  const salt = randomToken(12);
  const hash = await hashPassword(password, salt, iterations);
  const res = await db
    .prepare(
      `INSERT INTO users (username, nickname, password_hash, salt, iterations, avatar, motto, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(username, nickname, hash, salt, iterations, avatar || '🕶️', motto || '', now())
    .run();
  return res.meta.last_row_id;
}

export async function verifyUser(db, username, password) {
  const row = await db.prepare('SELECT * FROM users WHERE username = ?').bind(username).first();
  if (!row) return null;
  const hash = await hashPassword(password, row.salt, row.iterations);
  if (!timingSafeEqual(hash, row.password_hash)) return null;
  return row;
}

export async function startSession(c, userId) {
  const token = randomToken(32);
  const t = now();
  await c.env.DB.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .bind(token, userId, t, t + SESSION_DAYS * 86400000)
    .run();
  setCookie(c, COOKIE, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'Lax',
    secure: new URL(c.req.url).protocol === 'https:',
    maxAge: SESSION_DAYS * 86400,
  });
  return token;
}

export async function endSession(c) {
  const token = getCookie(c, COOKIE);
  if (token) await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
  deleteCookie(c, COOKIE, { path: '/' });
}

export async function currentUser(c) {
  const token = getCookie(c, COOKIE);
  if (!token) return null;
  const row = await c.env.DB.prepare(
    `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > ?`,
  )
    .bind(token, now())
    .first();
  if (!row) return null;
  const n = await c.env.DB.prepare(
    "SELECT COUNT(*) AS n FROM parties WHERE user_id = ? AND status != 'exited'",
  )
    .bind(row.id)
    .first();
  row.treatyCount = n ? n.n : 0;
  return row;
}

/** 供 API 使用：要求登录，否则抛 401 */
export async function requireUser(c) {
  const user = await currentUser(c);
  if (!user) {
    const err = new Error('api.unauthorized');
    err.status = 401;
    err.code = 'api.unauthorized';
    throw err;
  }
  return user;
}

export function publicUser(u) {
  if (!u) return null;
  return { id: u.id, nickname: u.nickname, avatar: u.avatar, motto: u.motto, created_at: u.created_at };
}
