-- 迁移：v1 → v2
-- 适用于已经跑过第一版 schema.sql 的库（尚未部署则可直接重建，不需要本文件）。
--
--   npx wrangler d1 execute bnpt --remote --file=./migrations/001_v2_settings.sql
--
-- 变更内容：
--   1. treaties 新增 settings（可扩展设置 JSON），取代原来的 join_mode
--   2. 新增 join_votes 表：多方条约的新成员加入需现有全体已签署成员一致同意
--   3. capacity 语义收敛为 2（双人）或 3–99（多人），不再使用 0 表示不限

ALTER TABLE treaties ADD COLUMN settings TEXT NOT NULL DEFAULT '{}';

CREATE TABLE IF NOT EXISTS join_votes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  treaty_id  INTEGER NOT NULL,
  user_id    INTEGER NOT NULL,
  voter_id   INTEGER NOT NULL,
  approve    INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE(treaty_id, user_id, voter_id)
);
CREATE INDEX IF NOT EXISTS idx_join_votes_treaty ON join_votes(treaty_id);

-- 旧数据：把 join_mode='approval' 的条约迁移为「需成员同意」
UPDATE treaties
   SET settings = '{"openJoin":true,"autoApprove":false}'
 WHERE EXISTS (SELECT 1 FROM pragma_table_info('treaties') WHERE name = 'join_mode')
   AND join_mode = 'approval';

-- 其余旧数据统一为「持链接可直接加入、且生效后允许新成员申请」
UPDATE treaties
   SET settings = '{"openJoin":true,"autoApprove":true}'
 WHERE settings IS NULL OR settings = '' OR settings = '{}';

UPDATE treaties SET capacity = 2 WHERE capacity IS NULL OR capacity < 2;
UPDATE treaties SET capacity = 99 WHERE capacity > 99;
