// 数据访问层
import { treatyCode } from './util.js';
import { readSettings } from './settings.js';
import { isPair, hasFixedCap, memberCapOf } from './clauses.js';

export function safeJson(str, fallback) {
  if (str === null || str === undefined) return fallback;
  try {
    const v = JSON.parse(str);
    return v === null || v === undefined ? fallback : v;
  } catch {
    return fallback;
  }
}

export async function getTreatyByCode(db, code) {
  return db.prepare('SELECT * FROM treaties WHERE code = ?').bind(String(code || '').toUpperCase()).first();
}

export async function getTreatyById(db, id) {
  return db.prepare('SELECT * FROM treaties WHERE id = ?').bind(id).first();
}

export async function listParties(db, treatyId) {
  const { results } = await db
    .prepare(
      `SELECT p.*, u.nickname, u.avatar, u.motto, u.username
       FROM parties p JOIN users u ON u.id = p.user_id
       WHERE p.treaty_id = ?
       ORDER BY p.signed_at IS NULL, p.signed_at ASC, p.id ASC`,
    )
    .bind(treatyId)
    .all();
  return results || [];
}

export async function listEvents(db, treatyId, limit = 40) {
  const { results } = await db
    .prepare(
      `SELECT e.*, a.nickname AS actor_nick, t.nickname AS target_nick
       FROM events e
       LEFT JOIN users a ON a.id = e.actor_id
       LEFT JOIN users t ON t.id = e.target_id
       WHERE e.treaty_id = ?
       ORDER BY e.id DESC LIMIT ?`,
    )
    .bind(treatyId, limit)
    .all();
  return results || [];
}

export async function getParty(db, treatyId, userId) {
  return db.prepare('SELECT * FROM parties WHERE treaty_id = ? AND user_id = ?').bind(treatyId, userId).first();
}

export async function listMyTreaties(db, userId) {
  const { results } = await db
    .prepare(
      `SELECT t.*, p.status AS my_status, p.role AS role, p.signed_at AS my_signed_at,
              (SELECT COUNT(*) FROM parties x WHERE x.treaty_id = t.id AND x.status NOT IN ('exited','pending')) AS party_count,
              (SELECT COUNT(*) FROM parties x WHERE x.treaty_id = t.id AND x.status = 'signed') AS signed_count
       FROM treaties t JOIN parties p ON p.treaty_id = t.id
       WHERE p.user_id = ? AND p.status != 'exited'
       ORDER BY t.id DESC`,
    )
    .bind(userId)
    .all();
  return results || [];
}

export async function decorate(db, t, viewerId) {
  if (!t) return null;
  const parties = await listParties(db, t.id);
  const active = parties.filter((p) => p.status !== 'exited' && p.status !== 'pending');
  const signed = active.filter((p) => p.status === 'signed');
  const pending = parties.filter((p) => p.status === 'pending');
  const t2 = { ...t };
  t2.clauses = safeJson(t.clauses, []);
  t2.optional = safeJson(t.optional, []);
  t2.extra_clauses = safeJson(t.extra_clauses, []);
  t2.penalties = safeJson(t.penalties, []);
  t2.settings = readSettings(t.settings, t.capacity);
  t2.pair = isPair(t.capacity);
  t2.parties = active;
  t2.pending = pending;
  t2.exited = parties.filter((p) => p.status === 'exited');
  t2.signedCount = signed.length;
  // 人数口径：fixedCap === 0 表示创建时没设固定人数，只受 MEMBER_HARD_CAP 约束
  t2.fixedCap = hasFixedCap(t.capacity) ? Number(t.capacity) : 0;
  t2.memberCap = memberCapOf(t.capacity);
  t2.partyCount = active.length;
  t2.pendingCount = pending.length;
  // 排队中的申请人也占住名额，避免逐一表决通过后越界
  t2.atCap = t2.partyCount + t2.pendingCount >= t2.memberCap;
  // openSlots 为 null 表示没设固定人数（还剩多少人不设上限，只受硬上限约束）
  t2.openSlots = t2.fixedCap ? Math.max(0, t2.fixedCap - t2.partyCount) : null;
  t2.voters = signed.map((p) => ({ user_id: p.user_id, nickname: p.nickname }));
  t2.voteMap = {};
  t2.myVotes = [];
  if (viewerId) {
    const { results } = await db
      .prepare('SELECT user_id, voter_id, approve FROM join_votes WHERE treaty_id = ?')
      .bind(t.id)
      .all();
    for (const v of results || []) {
      (t2.voteMap[v.user_id] = t2.voteMap[v.user_id] || []).push(v.voter_id);
      if (v.voter_id === viewerId) t2.myVotes.push(v.user_id);
    }
  }
  return t2;
}

/** 提出加入申请（或直接加入）后，判断是否已获得现有全体已签署成员同意 */
export async function pendingApprovals(db, treatyId, applicantId) {
  const { results } = await db
    .prepare(
      `SELECT p.user_id AS voter_id, u.nickname
         FROM parties p JOIN users u ON u.id = p.user_id
        WHERE p.treaty_id = ? AND p.status = 'signed'`,
    )
    .bind(treatyId)
    .all();
  const voters = results || [];
  const { results: votes } = await db
    .prepare('SELECT voter_id FROM join_votes WHERE treaty_id = ? AND user_id = ? AND approve = 1')
    .bind(treatyId, applicantId)
    .all();
  const approved = new Set((votes || []).map((v) => v.voter_id));
  return { total: voters.length, approved: approved.size, voters, pending: voters.filter((v) => !approved.has(v.voter_id)) };
}

export async function activeClauseCount(t) {
  return (t.clauses?.length || 0) + (t.optional?.length || 0) + (t.extra_clauses?.length || 0);
}

export async function createTreaty(db, payload) {
  const t = Date.now();
  const res = await db
    .prepare(
      `INSERT INTO treaties
        (code, title, creator_id, secrecy, duration, capacity, visibility, settings, status,
         clauses, optional, extra_clauses, penalties, pledge, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      'PENDING',
      payload.title,
      payload.creatorId,
      payload.secrecy,
      payload.duration,
      payload.capacity,
      payload.visibility,
      JSON.stringify(payload.settings || {}),
      JSON.stringify(payload.clauses),
      JSON.stringify(payload.optional),
      JSON.stringify(payload.extra_clauses),
      JSON.stringify(payload.penalties),
      payload.pledge || '',
      t,
    )
    .run();
  const id = res.meta.last_row_id;
  const code = treatyCode(id, t);
  await db.prepare('UPDATE treaties SET code = ? WHERE id = ?').bind(code, id).run();
  return { id, code };
}

export async function logEvent(db, treatyId, type, actorId, payload = {}, targetId = null) {
  await db
    .prepare('INSERT INTO events (treaty_id, type, actor_id, target_id, payload, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(treatyId, type, actorId, targetId, JSON.stringify(payload), Date.now())
    .run();
}

export async function platformStats(db) {
  const row = await db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM treaties) AS treaties,
        (SELECT COUNT(*) FROM treaties WHERE status IN ('active','disputed')) AS active,
        (SELECT COUNT(*) FROM parties WHERE status = 'signed') AS signatures,
        (SELECT COUNT(*) FROM users) AS users,
        (SELECT COALESCE(SUM(views),0) FROM treaties) AS views`,
    )
    .first();
  return row || { treaties: 0, active: 0, signatures: 0, users: 0, views: 0 };
}

export async function publicWall(db, limit = 24) {
  const { results } = await db
    .prepare(
      `SELECT t.code, t.title, t.secrecy, t.status, t.sealed_at, t.created_at, t.views, t.views AS v,
              (SELECT COUNT(*) FROM parties x WHERE x.treaty_id = t.id AND x.status = 'signed') AS signed_count,
              (SELECT GROUP_CONCAT(u.nickname, '|||') FROM parties p JOIN users u ON u.id = p.user_id
                WHERE p.treaty_id = t.id AND p.status = 'signed') AS names
       FROM treaties t
       WHERE t.visibility = 'public' AND t.status IN ('active','disputed','recruiting','ended')
       ORDER BY t.sealed_at DESC, t.id DESC LIMIT ?`,
    )
    .bind(limit)
    .all();
  return results || [];
}
