// JSON API
import { Hono } from 'hono';
import { createUser, verifyUser, startSession, endSession, requireUser, currentUser, publicUser } from './auth.js';
import { createTreaty, getTreatyByCode, getParty, listParties, logEvent, safeJson, publicWall, platformStats } from './data.js';
import { randomToken } from './util.js';
import { CORE_CLAUSES, OPTIONAL_CLAUSES, PENALTIES, normalizeClauses } from './clauses.js';

const api = new Hono();

/* --------------------------- 基础工具 --------------------------- */

const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;

function bad(msg, status = 400) {
  const e = new Error(msg);
  e.status = status;
  return e;
}

function cleanText(s, max = 200) {
  return String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function cleanLines(s, max = 120, limit = 6) {
  return String(s ?? '')
    .split('\n')
    .map((x) => x.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, limit)
    .map((x) => x.slice(0, max));
}

async function loadTreaty(c, code) {
  const t = await getTreatyByCode(c.env.DB, code);
  if (!t) throw bad('条约不存在', 404);
  return t;
}

/* --------------------------- 账号 --------------------------- */

api.get('/me', async (c) => {
  const u = await currentUser(c);
  return c.json({ user: publicUser(u) });
});

api.get('/check/nickname', async (c) => {
  const v = cleanText(c.req.query('value'), 16);
  if (!v) return c.json({ available: false, reason: '请输入昵称' });
  const row = await c.env.DB.prepare('SELECT id FROM users WHERE nickname = ?').bind(v).first();
  return c.json({ available: !row, reason: row ? '这个昵称已经被占用了' : '可以用' });
});

api.get('/check/username', async (c) => {
  const v = cleanText(c.req.query('value'), 20);
  if (!USERNAME_RE.test(v)) return c.json({ available: false, reason: '3-20 位字母、数字或下划线' });
  const row = await c.env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(v).first();
  return c.json({ available: !row, reason: row ? '这个用户名已被注册' : '可以用' });
});

api.post('/register', async (c) => {
  const body = await c.req.json().catch(() => ({}));
  const username = cleanText(body.username, 20);
  const nickname = cleanText(body.nickname, 16);
  const password = String(body.password || '');
  const avatar = cleanText(body.avatar, 4) || '🕶️';
  const motto = cleanText(body.motto, 40);

  if (!USERNAME_RE.test(username)) throw bad('用户名需为 3-20 位字母、数字或下划线');
  if (nickname.length < 1 || nickname.length > 16) throw bad('昵称需为 1-16 个字符');
  if (password.length < 6) throw bad('密码至少 6 位');

  const dupUser = await c.env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first();
  if (dupUser) throw bad('这个用户名已被注册');
  const dupNick = await c.env.DB.prepare('SELECT id FROM users WHERE nickname = ?').bind(nickname).first();
  if (dupNick) throw bad('这个昵称已经被占用了，换一个吧');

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
  if (!u) throw bad('用户名或密码不对', 401);
  await startSession(c, u.id);
  return c.json({ user: publicUser(u) });
});

api.post('/logout', async (c) => {
  await endSession(c);
  return c.json({ ok: true });
});

/* --------------------------- 条款库 --------------------------- */

api.get('/library', (c) =>
  c.json({
    core: CORE_CLAUSES,
    optional: OPTIONAL_CLAUSES,
    penalties: PENALTIES,
  }),
);

/* --------------------------- 条约 --------------------------- */

api.post('/treaties', async (c) => {
  const u = await requireUser(c);
  const body = await c.req.json().catch(() => ({}));

  const optional = (Array.isArray(body.optional) ? body.optional : []).filter((id) =>
    OPTIONAL_CLAUSES.some((x) => x.id === id),
  );
  const extra_clauses = cleanLines(body.extra_clauses, 120, 6).map((text, i) => ({ title: `自填条款 ${i + 1}`, text }));

  const penalties = [];
  for (const p of Array.isArray(body.penalties) ? body.penalties : []) {
    if (!p || !p.id) continue;
    const def = PENALTIES.find((x) => x.id === p.id);
    if (!def) continue;
    const params = {};
    if (def.params && p.params) {
      for (const pa of def.params) {
        const v = cleanText(p.params[pa.key], 12);
        if (v) params[pa.key] = v;
      }
    }
    penalties.push({ id: p.id, params });
  }
  for (const text of cleanLines(body.extra_penalties, 120, 5)) {
    penalties.push({ id: 'custom_' + randomToken(4), custom: true, title: '自填罚则', text });
  }
  if (!penalties.length) penalties.push({ id: 'p1', params: {} });

  const title = cleanText(body.title, 40) || '关于互不扩散对方个人信息之条约';
  const capacity = [2, 3, 4, 5, 0].includes(Number(body.capacity)) ? Number(body.capacity) : 2;

  const { code } = await createTreaty(c.env.DB, {
    title,
    creatorId: u.id,
    secrecy: ['public', 'internal', 'top'].includes(body.secrecy) ? body.secrecy : 'internal',
    duration: ['forever', 'y1', 'y3', 'until_betrayal', 'custom'].includes(body.duration) ? body.duration : 'forever',
    capacity,
    join_mode: body.join_mode === 'approval' ? 'approval' : 'link',
    visibility: body.visibility === 'private' ? 'private' : 'public',
    clauses: normalizeClauses(CORE_CLAUSES.map((x) => x.id)),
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
  await logEvent(c.env.DB, t.id, 'created', u.id, { title });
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
  if (!['draft', 'recruiting'].includes(t.status)) throw bad('本条约已封存，无法再加入');
  const existing = await getParty(c.env.DB, t.id, u.id);
  if (existing && existing.status !== 'exited') throw bad('你已经在缔约方名单里了');
  const parties = (await listParties(c.env.DB, t.id)).filter((p) => p.status !== 'exited' && p.status !== 'pending');
  if (t.capacity > 0 && parties.length >= t.capacity) throw bad('席位已满');

  const status = t.join_mode === 'approval' ? 'pending' : 'joined';
  if (existing) {
    await c.env.DB.prepare(
      `UPDATE parties SET status = ?, joined_at = ?, exited_at = NULL, optional = ?, penalties = ? WHERE id = ?`,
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
  if (t.creator_id !== u.id) throw bad('只有发起方可以处理加入申请', 403);
  const body = await c.req.json().catch(() => ({}));
  const targetId = Number(body.user_id);
  const p = await getParty(c.env.DB, t.id, targetId);
  if (!p || p.status !== 'pending') throw bad('没有这条申请');
  if (body.reject) {
    await c.env.DB.prepare('DELETE FROM parties WHERE id = ?').bind(p.id).run();
    return c.json({ ok: true, rejected: true });
  }
  await c.env.DB.prepare('UPDATE parties SET status = ? WHERE id = ?').bind('joined', p.id).run();
  return c.json({ ok: true });
});

api.post('/treaties/:code/sign', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  if (t.status === 'ended') throw bad('本条约已终止');
  if (!['draft', 'recruiting'].includes(t.status)) throw bad('本条约已封存，无法再签署');
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status === 'exited') throw bad('你不在缔约方名单里');
  if (p.status === 'pending') throw bad('加入申请尚未获得发起方同意');
  if (p.status === 'signed') throw bad('你已经签过了');

  const body = await c.req.json().catch(() => ({}));
  const coreIds = CORE_CLAUSES.map((x) => x.id);
  const signedCore = Array.isArray(body.core) ? body.core : [];
  const missing = coreIds.filter((id) => !signedCore.includes(id));
  if (missing.length) throw bad(`还有 ${missing.length} 条基本约束没有确认`);

  const optional = (Array.isArray(body.optional) ? body.optional : []).filter((id) =>
    safeJson(t.optional, []).includes(id),
  );
  const extra = cleanLines(body.extra, 120, 5).map((text, i) => ({ title: `我的附加条款 ${i + 1}`, text }));
  const allowedPens = safeJson(t.penalties, []);
  const pens = (Array.isArray(body.penalties) ? body.penalties : []).filter((id) => allowedPens.some((x) => x.id === id));
  const customPens = cleanLines(body.extra_penalties, 120, 5).map((text, i) => ({
    id: 'custom_' + randomToken(4),
    custom: true,
    title: `我的自填罚则 ${i + 1}`,
    text,
  }));
  const signature = cleanText(body.signature, 20) || u.nickname;
  const line = cleanText(body.line, 50);
  const reservation = cleanText(body.reservation, 60);

  await c.env.DB.prepare(
    `UPDATE parties SET status = 'signed', signed_at = ?, signature = ?, sign_line = ?, reservation = ?,
      optional = ?, extra_clauses = ?, penalties = ? WHERE id = ?`,
  )
    .bind(
      Date.now(),
      signature,
      line,
      reservation,
      JSON.stringify(optional),
      JSON.stringify(extra),
      JSON.stringify([...pens.map((id) => ({ id, params: (allowedPens.find((x) => x.id === id) || {}).params || {} })), ...customPens]),
      p.id,
    )
    .run();
  await logEvent(c.env.DB, t.id, 'signed', u.id, { signature, line });

  const all = (await listParties(c.env.DB, t.id)).filter((x) => x.status !== 'exited' && x.status !== 'pending');
  const signedCount = all.filter((x) => x.status === 'signed').length;
  let sealed = false;
  const nextStatus = t.status === 'draft' ? 'recruiting' : t.status;
  if (t.capacity > 0 && signedCount >= t.capacity) {
    sealed = true;
    await c.env.DB.prepare("UPDATE treaties SET status = 'active', sealed_at = ? WHERE id = ?").bind(Date.now(), t.id).run();
    await logEvent(c.env.DB, t.id, 'sealed', u.id, {});
  } else {
    await c.env.DB.prepare('UPDATE treaties SET status = ? WHERE id = ?').bind(nextStatus, t.id).run();
  }
  return c.json({ ok: true, sealed, need: Math.max(0, t.capacity - signedCount) });
});

api.post('/treaties/:code/seal', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  if (t.creator_id !== u.id) throw bad('只有发起方可以宣布生效', 403);
  const all = await listParties(c.env.DB, t.id);
  const active = all.filter((x) => x.status !== 'exited' && x.status !== 'pending');
  if (active.length < 2) throw bad('至少需要两方才能封存');
  if (active.some((x) => x.status !== 'signed')) throw bad('还有缔约方没有签署');
  await c.env.DB.prepare("UPDATE treaties SET status = 'active', sealed_at = ? WHERE id = ?").bind(Date.now(), t.id).run();
  await logEvent(c.env.DB, t.id, 'sealed', u.id, {});
  return c.json({ ok: true });
});

api.post('/treaties/:code/checkin', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status !== 'signed') throw bad('只有缔约方可以打卡');
  const today = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  const last = p.last_checkin ? new Date(p.last_checkin + 8 * 3600 * 1000).toISOString().slice(0, 10) : null;
  if (last === today) throw bad('今天已经打过卡了，明天再来');
  await c.env.DB.prepare('UPDATE parties SET checkins = checkins + 1, last_checkin = ? WHERE id = ?').bind(Date.now(), p.id).run();
  await logEvent(c.env.DB, t.id, 'checkin', u.id, {});
  return c.json({ ok: true, checkins: p.checkins + 1 });
});

api.post('/treaties/:code/charge', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const me = await getParty(c.env.DB, t.id, u.id);
  if (!me || me.status !== 'signed') throw bad('只有缔约方可以发起指控');
  if (t.status === 'ended') throw bad('条约已终止');
  const body = await c.req.json().catch(() => ({}));
  const targetId = Number(body.target_id);
  const target = await getParty(c.env.DB, t.id, targetId);
  if (!target || target.status !== 'signed') throw bad('请选择一位缔约方');
  if (targetId === u.id) throw bad('不能指控自己');

  const detail = cleanText(body.detail, 200);
  if (detail.length < 5) throw bad('请描述一下发生了什么');
  const demand = cleanText(body.demand, 120);

  await logEvent(
    c.env.DB,
    t.id,
    'charge',
    u.id,
    { detail, demand, verdict: 'pending' },
    targetId,
  );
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
  if (!ev || ev.type !== 'charge') throw bad('找不到这条指控');
  if (ev.target_id !== u.id) throw bad('这不是对你的指控', 403);

  const guilty = !!body.guilty;
  const reply = cleanText(body.reply, 200);
  const payload = safeJson(ev.payload, {});
  payload.verdict = guilty ? 'guilty' : 'denied';
  payload.reply = reply;
  await c.env.DB.prepare('UPDATE events SET payload = ? WHERE id = ?').bind(JSON.stringify(payload), ev.id).run();
  await logEvent(c.env.DB, t.id, 'respond', u.id, { reply, guilty }, ev.actor_id);

  if (guilty && t.duration === 'until_betrayal') {
    await c.env.DB.prepare("UPDATE treaties SET status = 'ended', ended_at = ?, end_reason = ? WHERE id = ?")
      .bind(Date.now(), '一方承认违约，条约依约终止', t.id)
      .run();
    await logEvent(c.env.DB, t.id, 'ended', u.id, { reason: '一方承认违约' });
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
  if (!p || p.status === 'exited') throw bad('你不在缔约方名单里');
  const body = await c.req.json().catch(() => ({}));
  await c.env.DB.prepare("UPDATE parties SET status = 'exited', exited_at = ? WHERE id = ?").bind(Date.now(), p.id).run();
  await logEvent(c.env.DB, t.id, 'exit', u.id, { reason: cleanText(body.reason, 120) });

  const rest = (await listParties(c.env.DB, t.id)).filter((x) => x.status === 'signed');
  if (rest.length < 2 && t.status === 'active') {
    await c.env.DB.prepare("UPDATE treaties SET status = 'ended', ended_at = ?, end_reason = ? WHERE id = ?")
      .bind(Date.now(), '缔约方不足两方，条约自动终止', t.id)
      .run();
    await logEvent(c.env.DB, t.id, 'ended', u.id, { reason: '缔约方不足' });
  } else if (rest.length === 0) {
    await c.env.DB.prepare("UPDATE treaties SET status = 'ended', ended_at = ?, end_reason = ? WHERE id = ?")
      .bind(Date.now(), '全体缔约方已退出', t.id)
      .run();
  }
  return c.json({ ok: true });
});

/* --------------------------- 分享卡片 --------------------------- */

api.post('/treaties/:code/card', async (c) => {
  const u = await requireUser(c);
  const t = await loadTreaty(c, c.req.param('code'));
  const p = await getParty(c.env.DB, t.id, u.id);
  if (!p || p.status === 'exited') throw bad('只有缔约方可以制作分享卡', 403);

  const body = await c.req.json().catch(() => ({}));
  const dataUrl = String(body.dataUrl || '');
  const m = /^data:image\/(png|jpeg);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) throw bad('图片格式不对');
  const binary = Uint8Array.from(atob(m[2]), (ch) => ch.charCodeAt(0));
  if (binary.byteLength > 4 * 1024 * 1024) throw bad('图片太大了');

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

/* --------------------------- 公示墙 --------------------------- */

api.get('/wall', async (c) => {
  const rows = await publicWall(c.env.DB, 40);
  return c.json({ rows });
});

api.get('/stats', async (c) => c.json(await platformStats(c.env.DB)));

export default api;
