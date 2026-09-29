// 通用工具：ID、时间、编码

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 去掉易混淆字符

export function randomToken(bytes = 24) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function randomCode(len = 6) {
  const buf = new Uint8Array(len);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

export function treatyCode(id, ts) {
  const d = new Date((ts || Date.now()) + 8 * 3600 * 1000);
  return `BNPT-${d.getUTCFullYear()}-${String(id).padStart(4, '0')}`;
}

export function now() {
  return Date.now();
}

/** 北京时间日期串：2026-09-29 */
export function bjDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 10);
}

export function bjDateTime(ts) {
  if (!ts) return '—';
  const d = new Date(ts + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 16).replace('T', ' ');
}

const CN_NUM = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];

/** 二〇二六年九月二十九日 */
export function cnDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts + 8 * 3600 * 1000);
  const y = String(d.getUTCFullYear());
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const cnYear = y.split('').map((c) => CN_NUM[Number(c)]).join('');
  return `${cnYear}年${cnMonth(m)}月${cnMonth(day)}日`;
}

function cnMonth(n) {
  if (n <= 10) return n === 10 ? '十' : CN_NUM[n];
  if (n < 20) return '十' + CN_NUM[n - 10];
  return CN_NUM[Math.floor(n / 10)] + '十' + (n % 10 ? CN_NUM[n % 10] : '');
}

export function daysBetween(from, to) {
  if (!from) return 0;
  return Math.max(0, Math.floor((to - from) / 86400000));
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

/** 短指纹，用于条约防伪标记（纯装饰性） */
export async function fingerprint(input) {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)]
    .slice(0, 6)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

export function nickMask(nick) {
  if (!nick) return '匿名';
  const chars = [...nick];
  if (chars.length <= 1) return nick;
  if (chars.length === 2) return chars[0] + '*';
  return chars[0] + '*'.repeat(Math.min(3, chars.length - 2)) + chars[chars.length - 1];
}
