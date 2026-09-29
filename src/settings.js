// 条约的可扩展设置
//
// 新增一项设置只需要在 TREATY_SETTINGS 里加一条：
//   key     —— 存进 treaties.settings JSON 的字段名
//   def     —— 默认值
//   scope   —— 'both' | 'multi'（仅多人条约可见/生效）
//   label   —— i18n key（设置项标题）
//   desc    —— i18n key（一句话说明）
//   lockedInPair —— 双人条约强制取值（不展示开关）

export const TREATY_SETTINGS = [
  {
    key: 'openJoin',
    def: true,
    scope: 'multi',
    label: 'tp.setting.openJoin',
    desc: 'tp.setting.openJoin.desc',
  },
  {
    key: 'autoApprove',
    def: true,
    scope: 'both',
    label: 'tp.setting.autoApprove',
    desc: 'tp.setting.autoApprove.desc',
  },
];

export const SETTING_KEYS = TREATY_SETTINGS.map((s) => s.key);

/** 读取某条约的完整设置（补默认值、按 scope 收敛） */
export function readSettings(raw, capacity) {
  let src = {};
  if (raw) {
    try {
      src = JSON.parse(raw) || {};
    } catch {
      src = {};
    }
  }
  const pair = Number(capacity) === 2;
  const out = {};
  for (const s of TREATY_SETTINGS) {
    let v = src[s.key];
    if (typeof v !== 'boolean') v = s.def;
    if (pair && s.scope === 'multi') v = false; // 双人条约不接受新成员
    out[s.key] = v;
  }
  return out;
}

/** 只保留已知字段的补丁合并 */
export function mergeSettings(raw, patch, capacity) {
  const base = readSettings(raw, capacity);
  for (const s of TREATY_SETTINGS) {
    if (patch && typeof patch[s.key] === 'boolean') base[s.key] = patch[s.key];
  }
  return readSettings(JSON.stringify(base), capacity);
}

/** 供前端渲染的设置项清单（已按容量过滤） */
export function settingsFor(capacity) {
  const pair = Number(capacity) === 2;
  return TREATY_SETTINGS.filter((s) => !(pair && s.scope === 'multi'));
}
