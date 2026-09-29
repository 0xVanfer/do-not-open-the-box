// JSON API
import { Hono } from 'hono';
import { getCookie } from 'hono/cookie';
import { createUser, verifyUser, startSession, endSession, requireUser, currentUser, publicUser } from './auth.js';
import { createTreaty, getTreatyByCode, getParty, listParties, logEvent, safeJson, publicWall, platformStats } from './data.js';
import { randomToken } from './util.js';
import { normalizeLocale, fromAcceptLanguage, makeT, COOKIE_LANG, DEFAULT_LOCALE } from './i18n.js';
import {
  CORE_IDS,
  OPTIONAL_IDS,
  PENALTY_IDS,
  coreClauses,
  optionalClauses,
  penalties as penaltyLib,
  findPenalty,
} from './clauses.js';

const api = new Hono();

/* --------------------------- 基础工具 --------------------------- */

const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
const CAPACITIES = [2, 3, 4, 5, 6, 8, 0];

function apiLang(c) {
  return (
    normalizeLocale(c.req.query('lang')) ||
    normalizeLocale(getCookie(c, COOKIE_LANG)) ||
    fromAcceptLanguage(c.req.header('accept-language')) ||
    DEFAULT_LOCALE
  );
}

function bad(c, code, status = 400, vars) {
  const e = new Error(code);
  e.status = status;
  e.code = code;
  e.vars = vars;
  throw e;
}

function cleanText(s, max = 200) {
  return String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanLines(s, max = 140, limit = 6) {
  return String(s ?? '')
    .split('\n')
    .map((x) => x.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, limit)
    .map((x) => x.slice(0, max));
}

async function loadTreaty(c, code) {
  const t = await getTreatyByCode(c.env.DB, code);
  if (!t) bad(c, 'api.not_found', 404);
  return t;
}

/* --------------------------- 账号 --------------------------- */

api.get('/me', async (c) => {
  const u = await currentUser(c);
  return c.json({ user: publicUser(u), lang: apiLang(c) });
});

api.get('/check/nickname', async (c) => {
  const v = cleanText(c.req.query('value'), 16);
  if (!v) return c.json({ available: false, code: 'api.nickname_len' });
  const row = await c.env.DB.prepare('SELECT id FROM users WHERE nickname = ?').bind(v).first();
  return c.json({ available: !row, code: row ? 'api.nickname_taken' : 'ok' });
});

api.get('/check/username', async (c) => {
  const v = cleanText(c.req.query('value'), 20);
  if (!USERNAME_RE.test(v)) return c.json({ available: false, code: 'api.username_format' });
  const row = await c.env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(v).first();
  return c.json({ available: !row, code: row ? 'api.username_taken' : 'ok' });
});

api.post('/register', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const username = cleanText(body.username, 20);
  const nickname = cleanText(body.nickname, 16);
  const password = String(body.password || '');
  const avatar = cleanText(body.avatar, 4) || '🕶️';
  const motto = cleanText(body.motto, 40);

  if (!USERNAME_RE.test(username)) bad(c, 'api.username_format');
  if (nickname.length < 1 || nickname.length > 16) bad(c, 'api.nickname_len');
  if (password.length < 6) bad(c, 'api.password_len');

  if (await c.env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first())
    bad(c, 'api.username_taken');
  if (await c.env.DB.prepare('SELECT id FROM users WHERE nickname = ?').bind(nickname).first())
    bad(c, 'api.nickname_taken');

  const iterations = Number(c.env.PBKDF2_ITERATIONS || 25000);
  const id = await createUser(c.env.DB, { username, password, nickname, avatar, motto }, iterations);
  await startSession(c, id);
  const u = await c.env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
  return c.json({ user: publicUser(u) });
});

api.post('/login', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const username = cleanText(body.username, 20);
  const password = String(body.password || '');
  const u = await verifyUser(c.env.DB, username, password);
  if (!u) bad(c, 'api.bad_credentials', 401);
  await startSession(c, u.id);
  return c.json({ user: publicUser(u) });
});

api.post('/logout', async (c) => {
  await endSession(c);
  return c.json({ ok: true });
});

/* --------------------------- 条款库 --------------------------- */

api.get('/library', (c) => {
  const lang = apiLang(c);
  return c.json({
    locale: lang,
    coreIds: CORE_IDS,
    optionalIds: OPTIONAL_IDS,
    penaltyIds: PENALTY_IDS,
    core: coreClauses(lang),
    optional: optionalClauses(lang),
    penalties: penaltyLib(lang),
  });
});

/* --------------------------- 条约 --------------------------- */

api.post('/treaties', async (c) => {
  const u = await requireUser(c);
  const body = await c.req.json().catch(() => ({}));

  const optional = (Array.isArray(body.optional) ? body.optional : []).filter((id) =>
    OPTIONAL_IDS.includes(id),
  );
  const extra_clauses = cleanLines(body.extra_clauses, 140, 6).map((text) => ({ text }));

  const penalties = [];
  for (const p of Array.isArray(body.penalties) ? body.penalties : []) {
    if (!p || !p.id || !PENALTY_IDS.includes(p.id)) continue;
    const def = findPenalty('zh-CN', p.id);
    const params = {};
    if (def && def.params && p.params) {
      for (const pa of def.params) {
        const v = cleanText(p.params[pa.key], 12);
        if (v) params[pa.key] = v;
      }
    }
    penalties.push({ id: p.id, params });
  }
  for (const text of cleanLines(body.extra_penalties, 140, 5)) {
    penalties.push({ id: 'custom_' + randomToken(4), custom: true, text });
  }
  if (!penalties.length) penalties.push({ id: 'p1', params: {} });

  const title = cleanText(body.title, 60) || makeT(apiLang(c))('new.defaultTitle');
  const capacity = CAPACITIES.includes(Number(body.capacity)) ? Number(body.capacity) : 2;

  const { code } = await createTreaty(c.env.DB, {
    title: title || '',
    creatorId: u.id,
    secrecy: ['public', 'internal', 'top'].includes(body.secrecy) ? body.secrecy : 'internal',
    duration: ['forever', 'y1', 'y3', 'until_betrayal', 'custom'].includes(body.duration) ? body.duration : 'forever',
    capacity,
    join_mode: body.join_mode === 'approval' ? 'approval' : 'link',
    visibility: body.visibility === 'private' ? 'private' : 'public',
    clauses: CORE_IDS.slice(),
    optional,
    extra_clauses,
    penalties,
    pledge: cleanText(body.pledge, 80),
  });

  const t = await getTreatyByCode(c.env.DB, code);
  await c.env.DB.prepare(
    `INSERT INTO parties (treaty_id, user_id, role, status, optional, extra_clauses, penalties, joined_at)
     VALUES (?, ?, 'creator', 'joined', ?, '[]', ?, ?)`,
  )
    .bind(t.id, u.id, JSON.stringify(optional), JSON.stringify(penalties), Date.now())
    .run();
  await logEvent(c.env.DB, t.id, 'created', u.id, {});
  return c.json({ code });
});

api.get('/treaties/:code', async (c) => {
  const t = await loadTreaty(c, c.req.param('code'));
  const parties = await listParties(c.env.DB, t.id);
  return c.json({
    treaty: {
      ...t,
      clauses: safeJson(t.clauses, []),
      optional: safeJson(t.optional, []),
      extra_clauses: safeJson(t.extra_clauses, []),
      penalties: safeJson(t.penalties, []),
    },
    parties: parties.map((p) => ({
      user_id: p.user_id,
      nickname: p.nickname,
      avatar: p.avatar,
      role: p.role,
      status: p.status,
      signed_at: p.signed_at,
    })),
  });
});

api.post('/treaties/:code/join', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  if (!['draft', 'recruiting'].includes(t.status)) bad(c, 'api.join_closed');
  const existing = await getParty(c.env.DB, t.id, u.id);
  if (existing && existing.status !== 'exited') bad(c, 'api.already_party');
  const parties = (await listParties(c.env.DB, t.id)).filter((p) => p.status !== 'exited' && p.status !== 'pending');
  if (t.capacity > 0 && parties.length >= t.capacity) bad(c, 'api.seats_full');

  const status = t.join_mode === 'approval' ? 'pending' : 'joined';
  if (existing) {
    await c.env.DB.prepare(
      'UPDATE parties SET status = ?, joined_at = ?, exited_at = NULL, optional = ?, penalties = ? WHERE id = ?',
    )
      .bind(status, Date.now(), t.optional, t.penalties, existing.id)
      .run();
  } else {
    await c.env.DB.prepare(
      `INSERT INTO parties (treaty_id, user_id, role, status, optional, extra_clauses, penalties, joined_at)
       VALUES (?, ?, 'party', ?, ?, '[]', ?, ?)`,
    )
      .bind(t.id, u.id, status, t.optional, t.penalties, Date.now())
      .run();
  }
  await logEvent(c.env.DB, t.id, 'joined', u.id, { approval: status === 'pending' });
  return c.json({ status });
});

api.post('/treaties/:code/approve', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  if (t.creator_id !== u.id) bad(c, 'api.only_creator', 403);
  const body = await c.req.json().catch(() => ({}));
  const p = await getParty(c.env.DB, t.id, Number(body.user_id));
  if (!p || p.status !== 'pending') bad(c, 'api.no_request');
  if (body.reject) {
    await c.env.DB.prepare('DELETE FROM parties WHERE id = ?').bind(p.id).run();
    return c.json({ ok: true, rejected: true });
  }
  await c.env.DB.prepare("UPDATE parties SET status = 'joined' WHERE id = ?").bind(p.id).run();
  return c.json({ ok: true });
});

api.post('/treaties/:code/sign', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  if (t.status === 'ended') bad(c, 'api.treaty_ended');
  if (!['draft', 'recruiting'].includes(t.status)) bad(c, 'api.treaty_sealed');
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status === 'exited') bad(c, 'api.not_in_parties');
  if (p.status === 'pending') bad(c, 'api.pending_approval');
  if (p.status === 'signed') bad(c, 'api.already_signed');

  const body = await c.req.json().catch(() => ({}));
  const signedCore = Array.isArray(body.core) ? body.core : [];
  const missing = CORE_IDS.filter((id) => !signedCore.includes(id));
  if (missing.length) bad(c, 'api.core_unconfirmed', 400, { n: missing.length });

  const treatyOptional = safeJson(t.optional, []);
  const optional = (Array.isArray(body.optional) ? body.optional : []).filter((id) => treatyOptional.includes(id));
  const extra = cleanLines(body.extra, 140, 5).map((text) => ({ text }));
  const allowedPens = safeJson(t.penalties, []);
  const pens = (Array.isArray(body.penalties) ? body.penalties : []).filter((id) => allowedPens.some((x) => x.id === id));
  const customPens = cleanLines(body.extra_penalties, 140, 5).map((text) => ({
    id: 'custom_' + randomToken(4),
    custom: true,
    text,
  }));

  await c.env.DB.prepare(
    `UPDATE parties SET status = 'signed', signed_at = ?, signature = ?, sign_line = ?, reservation = ?,
      optional = ?, extra_clauses = ?, penalties = ? WHERE id = ?`,
  )
    .bind(
      Date.now(),
      cleanText(body.signature, 20) || u.nickname,
      cleanText(body.line, 50),
      cleanText(body.reservation, 60),
      JSON.stringify(optional),
      JSON.stringify(extra),
      JSON.stringify([...pens.map((id) => ({ id, params: (allowedPens.find((x) => x.id === id) || {}).params || {} })), ...customPens]),
      p.id,
    )
    .run();
  await logEvent(c.env.DB, t.id, 'signed', u.id, { signature: cleanText(body.signature, 20) || u.nickname });

  const all = (await listParties(c.env.DB, t.id)).filter((x) => x.status !== 'exited' && x.status !== 'pending');
  const signedCount = all.filter((x) => x.status === 'signed').length;
  let sealed = false;
  if (t.capacity > 0 && signedCount >= t.capacity) {
    sealed = true;
    await c.env.DB.prepare("UPDATE treaties SET status = 'active', sealed_at = ? WHERE id = ?").bind(Date.now(), t.id).run();
    await logEvent(c.env.DB, t.id, 'sealed', u.id, {});
  } else if (t.status === 'draft') {
    await c.env.DB.prepare("UPDATE treaties SET status = 'recruiting' WHERE id = ?").bind(t.id).run();
  }
  return c.json({ ok: true, sealed, need: Math.max(0, t.capacity - signedCount) });
});

api.post('/treaties/:code/seal', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  if (t.creator_id !== u.id) bad(c, 'api.only_creator', 403);
  const active = (await listParties(c.env.DB, t.id)).filter((x) => x.status !== 'exited' && x.status !== 'pending');
  if (active.length < 2) bad(c, 'api.need_two');
  if (active.some((x) => x.status !== 'signed')) bad(c, 'api.not_all_signed');
  await c.env.DB.prepare("UPDATE treaties SET status = 'active', sealed_at = ? WHERE id = ?").bind(Date.now(), t.id).run();
  await logEvent(c.env.DB, t.id, 'sealed', u.id, {});
  return c.json({ ok: true });
});

api.post('/treaties/:code/checkin', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status !== 'signed') bad(c, 'api.only_party_checkin');
  const day = (ts) => new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
  if (p.last_checkin && day(p.last_checkin) === day(Date.now())) bad(c, 'api.already_checked_in');
  await c.env.DB.prepare('UPDATE parties SET checkins = checkins + 1, last_checkin = ? WHERE id = ?').bind(Date.now(), p.id).run();
  await logEvent(c.env.DB, t.id, 'checkin', u.id, {});
  return c.json({ ok: true, checkins: p.checkins + 1 });
});

api.post('/treaties/:code/charge', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const me = await getParty(c.env.DB, t.id, u.id);
  if (!me || me.status !== 'signed') bad(c, 'api.charge_only_party');
  if (t.status === 'ended') bad(c, 'api.treaty_ended');
  const body = await c.req.json().catch(() => ({}));
  const targetId = Number(body.target_id);
  const target = await getParty(c.env.DB, t.id, targetId);
  if (!target || target.status !== 'signed') bad(c, 'api.charge_target');
  if (targetId === u.id) bad(c, 'api.charge_self');
  const detail = cleanText(body.detail, 200);
  if (detail.length < 5) bad(c, 'api.detail_too_short');

  await logEvent(c.env.DB, t.id, 'charge', u.id, { detail, demand: cleanText(body.demand, 120), verdict: 'pending' }, targetId);
  await c.env.DB.prepare("UPDATE treaties SET status = 'disputed' WHERE id = ?").bind(t.id).run();
  return c.json({ ok: true });
});

api.post('/treaties/:code/respond', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const body = await c.req.json().catch(() => ({}));
  const ev = await c.env.DB.prepare('SELECT * FROM events WHERE id = ? AND treaty_id = ?')
    .bind(Number(body.event_id), t.id)
    .first();
  if (!ev || ev.type !== 'charge') bad(c, 'api.charge_not_found');
  if (ev.target_id !== u.id) bad(c, 'api.not_your_charge', 403);

  const guilty = !!body.guilty;
  const reply = cleanText(body.reply, 200);
  const payload = safeJson(ev.payload, {});
  payload.verdict = guilty ? 'guilty' : 'denied';
  payload.reply = reply;
  await c.env.DB.prepare('UPDATE events SET payload = ? WHERE id = ?').bind(JSON.stringify(payload), ev.id).run();
  await logEvent(c.env.DB, t.id, 'respond', u.id, { reply, guilty }, ev.actor_id);

  if (guilty && t.duration === 'until_betrayal') {
    await c.env.DB.prepare("UPDATE treaties SET status = 'ended', ended_at = ?, end_reason = ? WHERE id = ?")
      .bind(Date.now(), 'betrayal', t.id)
      .run();
    await logEvent(c.env.DB, t.id, 'ended', u.id, {});
  } else {
    const pending = await c.env.DB.prepare(
      "SELECT COUNT(*) AS n FROM events WHERE treaty_id = ? AND type = 'charge' AND payload LIKE '%\"pending\"%'",
    )
      .bind(t.id)
      .first();
    if (!pending || pending.n === 0) {
      await c.env.DB.prepare("UPDATE treaties SET status = 'active' WHERE id = ?").bind(t.id).run();
    }
  }
  return c.json({ ok: true, guilty });
});

api.post('/treaties/:code/exit', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status === 'exited') bad(c, 'api.not_in_parties');
  const body = await c.req.json().catch(() => ({}));
  await c.env.DB.prepare("UPDATE parties SET status = 'exited', exited_at = ? WHERE id = ?").bind(Date.now(), p.id).run();
  await logEvent(c.env.DB, t.id, 'exit', u.id, { reason: cleanText(body.reason, 120) });

  const rest = (await listParties(c.env.DB, t.id)).filter((x) => x.status === 'signed');
  if (rest.length < 2 && t.status === 'active') {
    await c.env.DB.prepare("UPDATE treaties SET status = 'ended', ended_at = ?, end_reason = ? WHERE id = ?")
      .bind(Date.now(), 'too_few', t.id)
      .run();
    await logEvent(c.env.DB, t.id, 'ended', u.id, {});
  } else if (rest.length === 0) {
    await c.env.DB.prepare("UPDATE treaties SET status = 'ended', ended_at = ?, end_reason = ? WHERE id = ?")
      .bind(Date.now(), 'all_left', t.id)
      .run();
  }
  return c.json({ ok: true });
});

/* --------------------------- 分享卡片 --------------------------- */

api.post('/treaties/:code/card', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status === 'exited') bad(c, 'api.card_only_party', 403);

  const body = await c.req.json().catch(() => ({}));
  const dataUrl = String(body.dataUrl || '');
  const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) bad(c, 'api.bad_image');
  const binary = Uint8Array.from(atob(m[2]), (ch) => ch.charCodeAt(0));
  if (binary.byteLength > 4 * 1024 * 1024) bad(c, 'api.image_too_large');

  const kind = ['treaty', 'alive', 'invite', 'wanted'].includes(body.kind) ? body.kind : 'treaty';
  const token = randomToken(10);
  await c.env.CARDS.put(`card:${token}`, binary, {
    metadata: { ct: m[1] === 'png' ? 'image/png' : 'image/jpeg', code: t.code, kind },
  });
  await c.env.DB.prepare('UPDATE treaties SET card_token = ?, card_kind = ?, card_at = ?, share_count = share_count + 1 WHERE id = ?')
    .bind(token, kind, Date.now(), t.id)
    .run();
  await logEvent(c.env.DB, t.id, 'card', u.id, { kind });
  return c.json({ token, url: `/share/${token}` });
});

/* --------------------------- 其它 --------------------------- */

api.get('/wall', async (c) => c.json({ rows: await publicWall(c.env.DB, 40) }));

api.get('/stats', async (c) => c.json(await platformStats(c.env.DB)));

export default api;
