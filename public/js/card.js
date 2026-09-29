// 卡片工坊：Canvas 绘制 + 上传分享图
import { api, toast, copy } from './core.js';

const DATA = JSON.parse(document.getElementById('card-data').textContent);
const canvas = document.getElementById('card-canvas');
const ctx = canvas.getContext('2d');
const W = 1080, H = 1350;

const SERIF = '"Songti SC","STSong","Source Han Serif SC","Noto Serif SC","SimSun",serif';
const SANS = '"PingFang SC","Microsoft YaHei","PingFang TC",system-ui,sans-serif';
const MONO = 'ui-monospace,Menlo,Consolas,"Courier New",monospace';

const GOLD = '#c9a227', GOLD2 = '#e8c868', PAPER = '#f2e8d5', MUTED = '#8f9aae';
const SEAL = '#c0392b';
const KRAFT = '#e6d5ae', KRAFT_D = '#4a3520', WANT_RED = '#8e2b1e';

const URL_FOR_QR = location.origin + '/t/' + DATA.code;

/* ============================ 基础绘制工具 ============================ */

function measureSpaced(ctx, text, sp) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + sp;
  return w - sp;
}

function drawSpaced(ctx, text, x, y, sp, align = 'center') {
  const w = measureSpaced(ctx, text, sp);
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + sp;
  }
}

function fitFont(text, base, maxWidth, family, weight = 700) {
  let size = base;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 16) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function drawRingText(text, cx, cy, r) {
  const chars = [...text];
  const step = (Math.PI * 2) / chars.length;
  const start = -Math.PI / 2 - (step * (chars.length - 1)) / 2;
  const saveAlign = ctx.textAlign, saveBase = ctx.textBaseline;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  chars.forEach((ch, i) => {
    const a = start + i * step;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  });
  ctx.textAlign = saveAlign;
  ctx.textBaseline = saveBase;
}

function diamond(x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r, y);
  ctx.closePath();
  ctx.fill();
}

function divider(y, half = 250, withDiamond = true) {
  ctx.save();
  const g = ctx.createLinearGradient(W / 2 - half, 0, W / 2 + half, 0);
  g.addColorStop(0, 'rgba(201,162,39,0)');
  g.addColorStop(0.5, 'rgba(201,162,39,.75)');
  g.addColorStop(1, 'rgba(201,162,39,0)');
  ctx.fillStyle = g;
  ctx.fillRect(W / 2 - half, y, half * 2, 1);
  if (withDiamond) {
    ctx.fillStyle = GOLD;
    ctx.globalAlpha = 0.85;
    diamond(W / 2, y + 0.5, 6);
  }
  ctx.restore();
}

/** 圆环印章 */
function drawSeal(cx, cy, r, { color = SEAL, ring = '盒不扩散条约·用印', main = '已缔约', sub = '', alpha = 0.86, rotate = -0.2 } = {}) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(3, r * 0.055);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = Math.max(1.4, r * 0.022);
  ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2); ctx.stroke();

  ctx.font = `600 ${Math.round(r * 0.155)}px ${SERIF}`;
  drawRingText(ring, 0, 0, r * 0.79);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(r * 0.34)}px ${SERIF}`;
  drawSpaced(ctx, main, 0, -r * 0.04, r * 0.06);
  if (sub) {
    ctx.font = `500 ${Math.round(r * 0.15)}px ${MONO}`;
    ctx.fillText(sub, 0, r * 0.44);
  }
  // 底部五角星点缀
  ctx.font = `700 ${Math.round(r * 0.2)}px ${SERIF}`;
  ctx.fillText('★', 0, -r * 0.5);
  ctx.restore();
}

/** 封盒徽章：箱子 + 被划掉的眼睛 */
function drawBadge(cx, cy, R) {
  const s = R / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-100, -100);

  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(100, 100, 94, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(100, 100, 86, 0, Math.PI * 2); ctx.stroke();

  ctx.strokeStyle = GOLD2;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = 'round';
  const poly = (pts, close) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    ctx.stroke();
  };
  poly([[58, 122], [100, 101], [142, 122], [100, 143]], true);
  poly([[58, 122], [58, 152], [100, 173], [100, 143]]);
  poly([[142, 122], [142, 152], [100, 173]]);

  ctx.lineWidth = 2.2;
  ctx.globalAlpha = 0.9;
  poly([[58, 122], [40, 106]]);
  poly([[142, 122], [160, 106]]);
  ctx.globalAlpha = 1;

  ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(100, 72, 26, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = GOLD2;
  ctx.beginPath(); ctx.arc(100, 72, 7, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = SEAL;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(66, 50); ctx.lineTo(134, 94); ctx.stroke();
  ctx.restore();
}

/* ============================ 二维码 ============================ */

function drawQR(text, x, y, size, dark, light, pad = 14) {
  const qrcode = window.qrcode;
  if (!qrcode) return;
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  const cell = size / n;
  ctx.save();
  ctx.fillStyle = light;
  ctx.fillRect(x - pad, y - pad, size + pad * 2, size + pad * 2);
  ctx.fillStyle = dark;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (qr.isDark(r, c)) ctx.fillRect(x + c * cell, y + r * cell, cell + 0.6, cell + 0.6);
    }
  }
  ctx.restore();
}

/* ============================ 日期 ============================ */

const CN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
function cnNum(x) {
  if (x <= 10) return x === 10 ? '十' : CN[x];
  if (x < 20) return '十' + CN[x - 10];
  return CN[Math.floor(x / 10)] + '十' + (x % 10 ? CN[x % 10] : '');
}
function cnDate(ts) {
  const d = new Date(ts + 8 * 3600 * 1000);
  return `${String(d.getUTCFullYear()).split('').map((c) => CN[+c]).join('')}年${cnNum(d.getUTCMonth() + 1)}月${cnNum(d.getUTCDate())}日`;
}
function ymd(ts) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
}
function ymdhm(ts) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
}

/* ============================ 正式卡片 ============================ */

let seed = 20260929;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

function drawCert() {
  // 背景
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0e1a2e');
  g.addColorStop(0.45, '#0a1220');
  g.addColorStop(1, '#060a13');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  const rg = ctx.createRadialGradient(W / 2, 40, 0, W / 2, 40, 760);
  rg.addColorStop(0, 'rgba(201,162,39,.18)');
  rg.addColorStop(1, 'rgba(201,162,39,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, 900);

  const vg = ctx.createRadialGradient(W / 2, H / 2, 320, W / 2, H / 2, 920);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(0,0,0,.6)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  // 细密斜纹
  ctx.save();
  ctx.globalAlpha = 0.035;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1;
  for (let i = -H; i < W; i += 26) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + H, H);
    ctx.stroke();
  }
  ctx.restore();

  // 边框
  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(38.5, 38.5, W - 77, H - 77);
  ctx.globalAlpha = 0.26;
  ctx.lineWidth = 1;
  ctx.strokeRect(52.5, 52.5, W - 105, H - 105);
  ctx.globalAlpha = 1;
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.8;
  [[52, 52], [W - 52, 52], [52, H - 52], [W - 52, H - 52]].forEach(([x, y]) => diamond(x, y, 7));
  ctx.globalAlpha = 1;

  // 抬头的英文
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.72;
  ctx.font = `500 21px ${MONO}`;
  drawSpaced(ctx, 'BOX  NON-PROLIFERATION  TREATY', W / 2, 124, 7);
  ctx.globalAlpha = 1;

  // 主标题
  ctx.fillStyle = PAPER;
  ctx.font = `700 78px ${SERIF}`;
  drawSpaced(ctx, '盒不扩散条约', W / 2, 212, 20);

  divider(252, 250);

  // 编号
  ctx.fillStyle = GOLD2;
  ctx.font = `600 25px ${MONO}`;
  drawSpaced(ctx, `NO.  ${DATA.code}`, W / 2, 296, 3);

  // 徽章（紧凑版式时整体上移，给中部的数据和底部二维码留出位置）
  const compact = kind !== 'treaty';
  const badgeY = compact ? 444 : 468;
  const namesY = compact ? 672 : 700;
  drawBadge(W / 2, badgeY, 116);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.68;
  ctx.font = `500 17px ${MONO}`;
  drawRingText('PACTUM NON DIFFUNDENDI · BOXUM SERVARE · ', W / 2, badgeY, 152);
  ctx.globalAlpha = 1;

  // 缔约方
  const names = DATA.parties.map((p) => '@' + p.nickname);
  const nameStr = names.join('   ×   ');
  const ns = fitFont(nameStr, 58, 900, SERIF);
  ctx.fillStyle = GOLD2;
  ctx.font = `700 ${ns}px ${SERIF}`;
  ctx.fillText(nameStr, W / 2, namesY);
  ctx.fillStyle = MUTED;
  ctx.font = `400 17px ${SANS}`;
  ctx.fillText(`共 ${DATA.parties.length} 个缔约方`, W / 2, namesY + 36);

  const sealed = DATA.sealedAt || Date.now();

  let statsY = 920;
  if (kind === 'alive') {
    ctx.fillStyle = PAPER;
    ctx.font = `700 20px ${SANS}`;
    ctx.fillText('本条约现已存续', W / 2, 768);
    ctx.fillStyle = GOLD2;
    ctx.font = `700 88px ${SERIF}`;
    ctx.fillText(String(DATA.daysAlive), W / 2 - 34, 850);
    ctx.font = `700 34px ${SERIF}`;
    ctx.fillText('天', W / 2 + 74, 848);
    ctx.fillStyle = MUTED;
    ctx.font = `400 20px ${SANS}`;
    ctx.fillText('自生效以来，未发生扩散事件', W / 2, 894);
    statsY = 964;
  } else if (kind === 'invite') {
    ctx.fillStyle = MUTED;
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(`兹于 ${cnDate(sealed)} 起草，尚待缔约方加入`, W / 2, 764);
    ctx.fillStyle = GOLD2;
    ctx.font = `700 40px ${SERIF}`;
    ctx.fillText('席位有限，欢迎签字', W / 2, 836);
    statsY = 950;
  } else {
    ctx.fillStyle = MUTED;
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(`兹于 ${cnDate(sealed)} 由全体缔约方完成用印`, W / 2, 792);
    statsY = 920;
  }

  // 数据行
  const stats = [
    [String(DATA.clauseCount), '条约束条款'],
    [String(DATA.penaltyCount), '项惩罚措施'],
    [DATA.secrecy, '密级'],
  ];
  stats.forEach(([v, l], i) => {
    const x = 260 + i * 280;
    ctx.fillStyle = GOLD2;
    ctx.font = `700 46px ${SERIF}`;
    ctx.fillText(v, x, statsY);
    ctx.fillStyle = MUTED;
    ctx.font = `400 19px ${SANS}`;
    ctx.fillText(l, x, statsY + 34);
  });
  // 分隔竖线
  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.25;
  ctx.lineWidth = 1;
  [400, 680].forEach((x) => {
    ctx.beginPath();
    ctx.moveTo(x, statsY - 40);
    ctx.lineTo(x, statsY + 26);
    ctx.stroke();
  });
  ctx.globalAlpha = 1;

  divider(Math.min(statsY + 84, 1044), 300);

  // 底部：二维码
  const qy = 1064;
  drawQR(URL_FOR_QR, 108, qy, 172, '#0a1220', PAPER, 12);
  ctx.fillStyle = MUTED;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText('扫码查阅条约全文', 194, qy + 216);

  // 底部：说明
  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.moveTo(320, qy - 10);
  ctx.lineTo(320, qy + 178);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.textAlign = 'left';
  ctx.fillStyle = GOLD2;
  ctx.font = `600 22px ${MONO}`;
  ctx.fillText(`FINGERPRINT  ${DATA.fingerprint || '--------'}`, 348, qy + 32);
  ctx.fillStyle = MUTED;
  ctx.font = `400 21px ${SANS}`;
  ctx.fillText('本条约仅供娱乐，不具任何法律效力', 348, qy + 82);
  ctx.fillText(`卡片生成于 ${ymdhm(Date.now())}`, 348, qy + 124);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.6;
  ctx.font = `500 16px ${MONO}`;
  ctx.fillText('BNPT · BOX NON-PROLIFERATION TREATY', 348, qy + 166);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';

  // 右上角印章
  drawSeal(920, 208, 100, {
    main: kind === 'invite' ? '待 缔 约' : '已 缔 约',
    sub: ymd(sealed).replace(/-/g, '.'),
    ring: '盒不扩散条约·缔约用印',
    color: kind === 'invite' ? '#c9a227' : SEAL,
    alpha: 0.85,
  });
}

/* ============================ 通缉令 ============================ */

function drawWanted() {
  ctx.fillStyle = KRAFT;
  ctx.fillRect(0, 0, W, H);

  // 做旧噪声
  const vg = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 960);
  vg.addColorStop(0, 'rgba(120,88,44,0)');
  vg.addColorStop(1, 'rgba(90,62,28,.5)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W, y = rnd() * H, s = rnd() * 2 + 0.4;
    ctx.globalAlpha = rnd() * 0.05;
    ctx.fillStyle = '#5a3c1c';
    ctx.fillRect(x, y, s, s);
  }
  ctx.restore();

  // 边框
  ctx.strokeStyle = KRAFT_D;
  ctx.lineWidth = 5;
  ctx.strokeRect(34.5, 34.5, W - 69, H - 69);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(50.5, 50.5, W - 101, H - 101);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = WANT_RED;
  ctx.font = `700 128px ${SERIF}`;
  drawSpaced(ctx, 'WANTED', W / 2, 190, 16);

  ctx.fillStyle = KRAFT_D;
  ctx.font = `700 46px ${SERIF}`;
  drawSpaced(ctx, '通 缉 令', W / 2, 258, 14);

  ctx.strokeStyle = KRAFT_D;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 288);
  ctx.lineTo(W - 180, 288);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 头像
  const cy = 460, r = 128;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,.35)';
  ctx.fill();
  ctx.strokeStyle = KRAFT_D;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `400 150px "Apple Color Emoji","Segoe UI Emoji",${SANS}`;
  ctx.fillText(TARGET.avatar || '🕶️', W / 2, cy + 6);
  ctx.restore();

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  ctx.fillStyle = KRAFT_D;
  ctx.font = `700 76px ${SERIF}`;
  ctx.fillText('@' + TARGET.nickname, W / 2, 668);

  ctx.fillStyle = WANT_RED;
  ctx.font = `700 30px ${SERIF}`;
  ctx.fillText(crime, W / 2, 726);

  ctx.fillStyle = KRAFT_D;
  ctx.font = `400 22px ${SANS}`;
  ctx.fillText(`违反《${DATA.title}》（${DATA.code}）`, W / 2, 766);

  // 悬赏
  ctx.fillStyle = KRAFT_D;
  ctx.font = `700 24px ${SERIF}`;
  drawSpaced(ctx, '悬  赏', W / 2, 846, 8);
  ctx.fillStyle = WANT_RED;
  ctx.font = `700 60px ${SERIF}`;
  ctx.fillText(bounty, W / 2, 916);

  ctx.fillStyle = KRAFT_D;
  ctx.globalAlpha = 0.8;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(`立案于 ${ymd(Date.now())} · 由 ${DATA.parties.length} 位缔约方联合发布`, W / 2, 962);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = KRAFT_D;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(160, 1000);
  ctx.lineTo(W - 160, 1000);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 二维码
  const qy = 1050;
  drawQR(URL_FOR_QR, W / 2 - 86, qy, 172, KRAFT_D, KRAFT, 12);
  ctx.fillStyle = KRAFT_D;
  ctx.font = `400 19px ${SANS}`;
  ctx.fillText('扫码围观这份条约的全文', W / 2, qy + 214);
  ctx.textAlign = 'left';
  ctx.fillStyle = KRAFT_D;
  ctx.globalAlpha = 0.65;
  ctx.font = `500 16px ${MONO}`;
  ctx.fillText(`FINGERPRINT ${DATA.fingerprint || '--------'}`, 108, 1320);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';

  drawSeal(866, 1136, 96, {
    main: '已 立 案',
    sub: ymd(Date.now()).replace(/-/g, '.'),
    ring: '盒不扩散条约·违约调查',
    color: WANT_RED,
    alpha: 0.8,
    rotate: -0.3,
  });
}

/* ============================ 状态 ============================ */

let kind = 'treaty';
let TARGET = DATA.parties[0] || { nickname: '某方', avatar: '🕶️' };
let crime = '涉嫌违反《盒不扩散条约》';
let bounty = '奶茶 × 3';

const KIND_DESC = {
  treaty: '纪念这份字据被签下的那一刻。',
  alive: '展示条约已经撑过了多少天没有出事。',
  invite: '席位还空着，用它把链接甩给下一个人。',
  wanted: '有人违约了。让他在群里社死三秒。',
};

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  seed = 20260929;
  if (kind === 'wanted') drawWanted();
  else drawCert();
  document.getElementById('canvas-hint').textContent = '1080 × 1350';
}

function shareText() {
  if (kind === 'wanted') {
    return `【通缉】@${TARGET.nickname} ${crime}，悬赏 ${bounty}。缔约方 ${DATA.parties.length} 方一致决定：条约还是要执行的。围观全文 → ${URL_FOR_QR}`;
  }
  const who = DATA.parties.map((p) => '@' + p.nickname).join(' 与 ');
  if (kind === 'invite') {
    return `${who} 起草了一份《${DATA.title}》，还差缔约方。协议内容：不向任何第三方扩散对方个人信息。你签吗？→ ${URL_FOR_QR}`;
  }
  if (kind === 'alive') {
    return `《${DATA.title}》已存续 ${DATA.daysAlive} 天，期间未发生扩散事件。${DATA.clauseCount} 条约束 · ${DATA.penaltyCount} 项惩罚措施。→ ${URL_FOR_QR}`;
  }
  return `${who} 刚刚签署了《${DATA.title}》${DATA.code} 号：在已知晓对方个人信息的前提下，彼此承诺不向任何第三方扩散。没有法律效力，但很有效果。→ ${URL_FOR_QR}`;
}

/* ============================ 交互 ============================ */

document.querySelectorAll('#kind-picker .kind').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#kind-picker .kind').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    kind = b.dataset.kind;
    document.getElementById('kind-desc').textContent = KIND_DESC[kind];
    render();
  });
});

function bind(id, fn) {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => { fn(el.value); render(); });
}
bind('wanted-crime', (v) => (crime = v || '涉嫌违反《盒不扩散条约》'));
bind('wanted-bounty', (v) => (bounty = v || '奶茶 × 3'));

const sel = document.getElementById('wanted-target');
if (sel) {
  sel.addEventListener('change', () => {
    TARGET = DATA.parties.find((p) => p.nickname === sel.value) || TARGET;
    render();
  });
}

document.getElementById('btn-download').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = `${DATA.code}-${kind}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
  toast('已下载，去发朋友圈吧', 'ok');
});

document.getElementById('btn-copy-text').addEventListener('click', async () => {
  const ok = await copy(shareText());
  toast(ok ? '文案已复制' : '复制失败，请手动选择', ok ? 'ok' : 'error');
});

const publishBtn = document.getElementById('btn-publish');
publishBtn.addEventListener('click', async () => {
  publishBtn.disabled = true;
  publishBtn.textContent = '正在上传…';
  try {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const r = await api(`/api/treaties/${DATA.code}/card`, { method: 'POST', body: { kind, dataUrl } });
    const url = location.origin + r.url;
    const box = document.getElementById('publish-result');
    document.getElementById('share-url').value = url;
    document.getElementById('share-copy').value = shareText();
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast('分享链接已生成', 'ok');
  } catch (e) {
    toast(e.message || '上传失败', 'error');
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = '上传为分享图';
  }
});

render();
document.fonts?.ready?.then(render);
