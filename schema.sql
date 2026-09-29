-- 盒不扩散条约 · 数据库结构（Cloudflare D1 / SQLite）
-- 说明：本系统为娱乐性质，不产生任何法律效力。

DROP TABLE IF EXISTS join_votes;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS parties;
DROP TABLE IF EXISTS treaties;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;

-- 用户（用户名+密码登录，昵称全局唯一）
CREATE TABLE users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL COLLATE NOCASE UNIQUE,
  nickname      TEXT NOT NULL COLLATE NOCASE UNIQUE,
  password_hash TEXT NOT NULL,
  salt          TEXT NOT NULL,
  iterations    INTEGER NOT NULL DEFAULT 25000,
  avatar        TEXT NOT NULL DEFAULT '🕶️',
  motto         TEXT NOT NULL DEFAULT '',
  created_at    INTEGER NOT NULL
);

-- 会话
CREATE TABLE sessions (
  token      TEXT PRIMARY KEY,
  user_id    INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

-- 条约
-- status: draft(起草中) / recruiting(招募中) / active(已生效) / disputed(争议中) / ended(已终止)
-- capacity: 缔约方席位数量，2 表示双人条约，3–99 表示多人条约
-- settings: 可扩展的条约设置 JSON，见 src/settings.js
--   { openJoin: bool, autoApprove: bool, ... }
CREATE TABLE treaties (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  code          TEXT NOT NULL UNIQUE,
  title         TEXT NOT NULL,
  creator_id    INTEGER NOT NULL,
  secrecy       TEXT NOT NULL DEFAULT 'internal',  -- public / internal / top
  duration      TEXT NOT NULL DEFAULT 'forever',   -- forever / y1 / y3 / until_betrayal / custom
  capacity      INTEGER NOT NULL DEFAULT 2,
  visibility    TEXT NOT NULL DEFAULT 'public',    -- public(可上公示墙) / private
  settings      TEXT NOT NULL DEFAULT '{}',
  status        TEXT NOT NULL DEFAULT 'draft',
  clauses       TEXT NOT NULL DEFAULT '[]',        -- 勾选的核心条款 id
  optional      TEXT NOT NULL DEFAULT '[]',        -- 勾选的可选条款 id
  extra_clauses TEXT NOT NULL DEFAULT '[]',        -- 自填条款 [{text}]
  penalties     TEXT NOT NULL DEFAULT '[]',        -- 惩罚措施 [{id, params, custom, text}]
  pledge        TEXT NOT NULL DEFAULT '',          -- 缔约宣言
  created_at    INTEGER NOT NULL,
  sealed_at     INTEGER,
  ended_at      INTEGER,
  end_reason    TEXT,
  card_token    TEXT,
  card_kind     TEXT,
  card_at       INTEGER,
  views         INTEGER NOT NULL DEFAULT 0,
  share_count   INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX idx_treaties_creator ON treaties(creator_id);
CREATE INDEX idx_treaties_status ON treaties(status);

-- 缔约方
-- status: pending(已申请待表决) / joined(已加入未签署) / signed(已签署) / exited(已退约)
CREATE TABLE parties (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  treaty_id    INTEGER NOT NULL,
  user_id      INTEGER NOT NULL,
  role         TEXT NOT NULL DEFAULT 'party',   -- creator / party
  status       TEXT NOT NULL DEFAULT 'joined',
  optional     TEXT NOT NULL DEFAULT '[]',      -- 该方勾选的可选条款
  extra_clauses TEXT NOT NULL DEFAULT '[]',     -- 该方自填条款
  penalties    TEXT NOT NULL DEFAULT '[]',      -- 该方勾选的惩罚措施
  reservation  TEXT NOT NULL DEFAULT '',        -- 声明保留
  signature    TEXT NOT NULL DEFAULT '',
  sign_line    TEXT NOT NULL DEFAULT '',        -- 签署时留下的一句话
  checkins     INTEGER NOT NULL DEFAULT 0,
  last_checkin INTEGER,
  joined_at    INTEGER NOT NULL,
  signed_at    INTEGER,
  exited_at    INTEGER,
  UNIQUE(treaty_id, user_id)
);
CREATE INDEX idx_parties_treaty ON parties(treaty_id);
CREATE INDEX idx_parties_user ON parties(user_id);

-- 加入申请的表决记录：多方条约新增成员需现有全体已签署成员一致同意
CREATE TABLE join_votes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  treaty_id  INTEGER NOT NULL,
  user_id    INTEGER NOT NULL,   -- 申请人
  voter_id   INTEGER NOT NULL,   -- 表决人
  approve    INTEGER NOT NULL,   -- 1 同意 / 0 驳回
  created_at INTEGER NOT NULL,
  UNIQUE(treaty_id, user_id, voter_id)
);
CREATE INDEX idx_join_votes_treaty ON join_votes(treaty_id);

-- 条约事件档案（时间轴）
CREATE TABLE events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  treaty_id  INTEGER NOT NULL,
  type       TEXT NOT NULL,   -- created/joined/requested/voted/signed/sealed/checkin/charge/respond/exit/ended/card/settings
  actor_id   INTEGER,
  target_id  INTEGER,
  payload    TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_events_treaty ON events(treaty_id);
