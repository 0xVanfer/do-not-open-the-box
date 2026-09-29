// 卡片工坊：Canvas 绘制 + 上传分享图
import { api, toast, copy, tr } from './core.js';

const DATA = JSON.parse(document.getElementById('card-data').textContent);
const L = DATA.labels || {};
const JS = DATA.js || {};
const LANG = DATA.lang || 'zh-CN';
const LABEL = (k, vars) => {
  let s = L[k] !== undefined ? L[k] : k;
  if (vars) for (const x of Object.keys(vars)) s = s.split('{' + x + '}').join(String(vars[x]));
  return s;
};

const canvas = document.getElementById('card-canvas');
const ctx = canvas.getContext('2d');
const W = 1080;
const H = 1350;

const SERIF = '"Songti SC","STSong","Source Han Serif SC","Noto Serif SC","SimSun",Georgia,serif';
const SANS = '"PingFang SC","Microsoft YaHei","PingFang TC",-apple-system,system-ui,sans-serif';
const MONO = 'ui-monospace,Menlo,Consolas,"Courier New",monospace';

const GOLD = '#c9a227';
const GOLD2 = '#e8c868';
const PAPER = '#f2e8d5';
const MUTED = '#8f9aae';
const SEAL = '#c0392b';
const KRAFT = '#e6d5ae';
const KRAFT_D = '#4a3520';
const WANT_RED = '#8e2b1e';

const URL_FOR_QR = location.origin + '/t/' + DATA.code;

/* ============================ 基础绘制工具 ============================ */

function measureSpaced(text, sp) {
  let w = 0;
  for (const ch of text) w += ctx.measureText(ch).width + sp;
  return w - sp;
}

function drawSpaced(text, x, y, sp, align = 'center') {
  const w = measureSpaced(text, sp);
  let cx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  for (const ch of text) {
    ctx.fillText(ch, cx, y);
    cx += ctx.measureText(ch).width + sp;
  }
}

function fitFont(text, base, maxWidth, family, weight = 700) {
  let size = base;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 14) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function fitSpaced(text, base, maxWidth, family, weight, sp) {
  let size = base;
  ctx.font = `${weight} ${size}px ${family}`;
  while (measureSpaced(text, sp) > maxWidth && size > 18) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function drawRingText(text, cx, cy, r) {
  const chars = [...text];
  const step = (Math.PI * 2) / chars.length;
  const start = -Math.PI / 2 - (step * (chars.length - 1)) / 2;
  const sa = ctx.textAlign;
  const sb = ctx.textBaseline;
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
  ctx.textAlign = sa;
  ctx.textBaseline = sb;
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

function divider(y, half = 250) {
  ctx.save();
  const g = ctx.createLinearGradient(W / 2 - half, 0, W / 2 + half, 0);
  g.addColorStop(0, 'rgba(201,162,39,0)');
  g.addColorStop(0.5, 'rgba(201,162,39,.75)');
  g.addColorStop(1, 'rgba(201,162,39,0)');
  ctx.fillStyle = g;
  ctx.fillRect(W / 2 - half, y, half * 2, 1);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.85;
  diamond(W / 2, y + 0.5, 6);
  ctx.restore();
}

function drawSeal(cx, cy, r, opts = {}) {
  const {
    color = SEAL,
    ring = LABEL('card.seal.ring'),
    main = LABEL('card.seal.done'),
    sub = '',
    alpha = 0.86,
    rotate = -0.2,
  } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotate);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(3, r * 0.055);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.4, r * 0.022);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
  ctx.stroke();

  const ringSize = LANG === 'en' ? Math.round(r * 0.11) : Math.round(r * 0.155);
  ctx.font = `600 ${ringSize}px ${LANG === 'en' ? SANS : SERIF}`;
  drawRingText(ring, 0, 0, r * 0.8);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const mainSize = fitFont(main, Math.round(r * (LANG === 'en' ? 0.26 : 0.34)), r * 1.35, LANG === 'en' ? SANS : SERIF);
  ctx.font = `700 ${mainSize}px ${LANG === 'en' ? SANS : SERIF}`;
  drawSpaced(main, 0, -r * 0.04, LANG === 'en' ? r * 0.03 : r * 0.06);
  if (sub) {
    ctx.font = `500 ${Math.round(r * 0.15)}px ${MONO}`;
    ctx.fillText(sub, 0, r * 0.44);
  }
  ctx.font = `700 ${Math.round(r * 0.2)}px ${SERIF}`;
  ctx.fillText('★', 0, -r * 0.5);
  ctx.restore();
}

function drawBadge(cx, cy, R) {
  const s = R / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.translate(-100, -100);

  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(100, 100, 94, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(100, 100, 86, 0, Math.PI * 2);
  ctx.stroke();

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
  ctx.beginPath();
  ctx.ellipse(100, 72, 26, 15, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = GOLD2;
  ctx.beginPath();
  ctx.arc(100, 72, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = SEAL;
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(66, 50);
  ctx.lineTo(134, 94);
  ctx.stroke();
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
  return `${String(d.getUTCFullYear())
    .split('')
    .map((c) => CN[+c])
    .join('')}年${cnNum(d.getUTCMonth() + 1)}月${cnNum(d.getUTCDate())}日`;
}
function ymd(ts) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 10);
}
function ymdhm(ts) {
  return new Date(ts + 8 * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
}
function longDate(ts) {
  if (LANG === 'en') {
    try {
      return new Date(ts + 8 * 3600 * 1000).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
    } catch {
      return ymd(ts);
    }
  }
  return cnDate(ts);
}

/* ============================ 正式卡片 ============================ */

let seed = 20260929;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);

function drawCert() {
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

  ctx.strokeStyle = GOLD;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.strokeRect(38.5, 38.5, W - 77, H - 77);
  ctx.globalAlpha = 0.26;
  ctx.lineWidth = 1;
  ctx.strokeRect(52.5, 52.5, W - 105, H - 105);
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = GOLD;
  [
    [52, 52],
    [W - 52, 52],
    [52, H - 52],
    [W - 52, H - 52],
  ].forEach(([x, y]) => diamond(x, y, 7));
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const siteName = LANG === 'en' ? 'Box Non-Proliferation Treaty' : '盒不扩散条约';
  const titleSp = LANG === 'en' ? 1.5 : 18;
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.72;
  ctx.font = `500 21px ${MONO}`;
  drawSpaced('BOX  NON-PROLIFERATION  TREATY', W / 2, 124, 7);
  ctx.globalAlpha = 1;

  ctx.fillStyle = PAPER;
  if (LANG === 'en') {
    // 拉丁字母整体绘制，保留字偶距
    const size = fitFont(siteName, 58, 620, SERIF, 700);
    ctx.font = `700 ${size}px ${SERIF}`;
    ctx.fillText(siteName, W / 2, 212);
  } else {
    ctx.font = `700 ${fitSpaced(siteName, 74, 700, SERIF, 700, titleSp)}px ${SERIF}`;
    drawSpaced(siteName, W / 2, 212, titleSp);
  }

  divider(252, 250);

  ctx.fillStyle = GOLD2;
  ctx.font = `600 25px ${MONO}`;
  drawSpaced(`NO.  ${DATA.code}`, W / 2, 296, 3);

  const compact = kind !== 'treaty';
  const badgeY = compact ? 444 : 468;
  const namesY = compact ? 672 : 700;
  drawBadge(W / 2, badgeY, 116);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.68;
  ctx.font = `500 17px ${MONO}`;
  drawRingText('PACTUM NON DIFFUNDENDI · BOXUM SERVARE · ', W / 2, badgeY, 152);
  ctx.globalAlpha = 1;

  const names = DATA.parties.map((p) => '@' + p.nickname);
  const nameStr = names.join('   ×   ');
  const ns = fitFont(nameStr, LANG === 'en' ? 46 : 58, 900, SERIF);
  ctx.fillStyle = GOLD2;
  ctx.font = `700 ${ns}px ${SERIF}`;
  ctx.fillText(nameStr, W / 2, namesY);
  ctx.fillStyle = MUTED;
  ctx.font = `400 17px ${SANS}`;
  ctx.fillText(LABEL('card.label.partiesCount', { n: DATA.parties.length }), W / 2, namesY + 36);

  const sealed = DATA.sealedAt || Date.now();
  let statsY = 920;

  if (kind === 'alive') {
    ctx.fillStyle = PAPER;
    ctx.font = `700 20px ${SANS}`;
    ctx.fillText(LABEL('card.label.alivePre'), W / 2, 768);
    ctx.fillStyle = GOLD2;
    ctx.font = `700 88px ${SERIF}`;
    ctx.fillText(String(DATA.daysAlive), W / 2 - 34, 850);
    ctx.font = `700 34px ${SERIF}`;
    ctx.fillText(LABEL('card.label.aliveUnit'), W / 2 + 74, 848);
    ctx.fillStyle = MUTED;
    ctx.font = `400 20px ${SANS}`;
    ctx.fillText(LABEL('card.label.aliveSub'), W / 2, 894);
    statsY = 964;
  } else if (kind === 'invite') {
    ctx.fillStyle = MUTED;
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(LABEL('card.label.inviteDate', { date: longDate(sealed) }), W / 2, 764);
    ctx.fillStyle = GOLD2;
    const big =
      DATA.openSlots === null
        ? LABEL('card.label.inviteBig3')
        : DATA.openSlots > 0
          ? LABEL('card.label.inviteBig2', { n: DATA.openSlots })
          : LABEL('card.label.inviteBig');
    ctx.font = `700 ${fitFont(big, 40, 860, SERIF)}px ${SERIF}`;
    ctx.fillText(big, W / 2, 836);
    statsY = 950;
  } else {
    ctx.fillStyle = MUTED;
    ctx.font = `400 22px ${SANS}`;
    ctx.fillText(LABEL('card.label.sealedDate', { date: longDate(sealed) }), W / 2, 792);
    statsY = 920;
  }

  const stats = [
    [String(DATA.clauseCount), LABEL('card.label.statClauses')],
    [String(DATA.penaltyCount), LABEL('card.label.statPenalties')],
    [DATA.secrecy, LABEL('card.label.statSecrecy')],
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

  const qy = 1064;
  drawQR(URL_FOR_QR, 108, qy, 172, '#0a1220', PAPER, 12);
  ctx.fillStyle = MUTED;
  ctx.font = `400 ${LANG === 'en' ? 17 : 20}px ${SANS}`;
  ctx.fillText(LABEL('card.label.scan'), 194, qy + 216);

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
  ctx.font = `400 ${LANG === 'en' ? 18 : 21}px ${SANS}`;
  ctx.fillText(LABEL('card.label.legal'), 348, qy + 82);
  ctx.fillText(LABEL('card.label.madeAt', { date: ymdhm(Date.now()) }), 348, qy + 124);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.6;
  ctx.font = `500 16px ${MONO}`;
  ctx.fillText('BNPT · BOX NON-PROLIFERATION TREATY', 348, qy + 166);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';

  drawSeal(LANG === 'en' ? 948 : 930, LANG === 'en' ? 190 : 200, LANG === 'en' ? 82 : 94, {
    main: kind === 'invite' ? LABEL('card.seal.wait') : LABEL('card.seal.done'),
    sub: ymd(sealed).replace(/-/g, '.'),
    color: kind === 'invite' ? GOLD : SEAL,
    alpha: 0.85,
  });
}

/* ============================ 通缉令 ============================ */

function drawWanted() {
  ctx.fillStyle = KRAFT;
  ctx.fillRect(0, 0, W, H);

  const vg = ctx.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 960);
  vg.addColorStop(0, 'rgba(120,88,44,0)');
  vg.addColorStop(1, 'rgba(90,62,28,.5)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  for (let i = 0; i < 2600; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    const s = rnd() * 2 + 0.4;
    ctx.globalAlpha = rnd() * 0.05;
    ctx.fillStyle = '#5a3c1c';
    ctx.fillRect(x, y, s, s);
  }
  ctx.restore();

  ctx.strokeStyle = KRAFT_D;
  ctx.lineWidth = 5;
  ctx.strokeRect(34.5, 34.5, W - 69, H - 69);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(50.5, 50.5, W - 101, H - 101);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  const wantedWord = LANG === 'en' ? 'WANTED' : 'WANTED';
  ctx.fillStyle = WANT_RED;
  ctx.font = `700 ${fitFont(wantedWord, 128, 820, SERIF)}px ${SERIF}`;
  drawSpaced(wantedWord, W / 2, 190, 16);

  ctx.fillStyle = KRAFT_D;
  ctx.font = `700 46px ${SERIF}`;
  drawSpaced(LABEL('card.label.wanted'), W / 2, 258, LANG === 'en' ? 4 : 14);

  ctx.strokeStyle = KRAFT_D;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 288);
  ctx.lineTo(W - 180, 288);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const cy = 460;
  const r = 128;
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
  const nick = '@' + TARGET.nickname;
  ctx.font = `700 ${fitFont(nick, 76, 880, SERIF)}px ${SERIF}`;
  ctx.fillText(nick, W / 2, 668);

  ctx.fillStyle = WANT_RED;
  ctx.font = `700 ${fitFont(crime, 30, 860, SERIF)}px ${SERIF}`;
  ctx.fillText(crime, W / 2, 726);

  ctx.fillStyle = KRAFT_D;
  ctx.font = `400 22px ${SANS}`;
  const violate = LABEL('card.label.violate', { title: DATA.title, code: DATA.code });
  ctx.font = `400 ${fitFont(violate, 22, 880, SANS, 400)}px ${SANS}`;
  ctx.fillText(violate, W / 2, 766);

  ctx.fillStyle = KRAFT_D;
  ctx.font = `700 24px ${SERIF}`;
  drawSpaced(LABEL('card.label.bounty'), W / 2, 846, 8);
  ctx.fillStyle = WANT_RED;
  ctx.font = `700 ${fitFont(bounty, 60, 800, SERIF)}px ${SERIF}`;
  ctx.fillText(bounty, W / 2, 916);

  ctx.fillStyle = KRAFT_D;
  ctx.globalAlpha = 0.8;
  ctx.font = `400 20px ${SANS}`;
  ctx.fillText(LABEL('card.label.filedAt', { date: ymd(Date.now()), n: DATA.parties.length }), W / 2, 962);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = KRAFT_D;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(160, 1000);
  ctx.lineTo(W - 160, 1000);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const qy = 1026;
  drawQR(URL_FOR_QR, W / 2 - 86, qy, 168, KRAFT_D, KRAFT, 12);
  ctx.fillStyle = KRAFT_D;
  ctx.font = `400 19px ${SANS}`;
  ctx.fillText(LABEL('card.label.scanWanted'), W / 2, qy + 202);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 0.65;
  ctx.font = `500 15px ${MONO}`;
  ctx.fillText(`FINGERPRINT ${DATA.fingerprint || '--------'}`, 112, 1272);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';

  drawSeal(864, 1112, 92, {
    main: LABEL('card.seal.case'),
    sub: ymd(Date.now()).replace(/-/g, '.'),
    ring: LABEL('card.seal.ring.case'),
    color: WANT_RED,
    alpha: 0.8,
    rotate: -0.3,
  });
}

/* ============================ 状态 ============================ */

let kind = 'treaty';
let TARGET = DATA.parties[0] || { nickname: '?', avatar: '🕶️' };
let crime = L['card.wanted.crime.default'] || 'Breach of treaty';
let bounty = L['card.wanted.bounty.default'] || '3 × bubble tea';

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  seed = 20260929;
  if (kind === 'wanted') drawWanted();
  else drawCert();
  document.getElementById('canvas-hint').textContent = `${W} × ${H}`;
}

function shareText() {
  const T = (k, vars) => {
    let s = L[k] !== undefined ? L[k] : tr(k);
    if (vars) for (const x of Object.keys(vars)) s = s.split('{' + x + '}').join(String(vars[x]));
    return s;
  };
  if (kind === 'wanted') {
    return T('share.caption.wanted', {
      target: '@' + TARGET.nickname,
      title: DATA.title,
      bounty,
      url: URL_FOR_QR,
    });
  }
  const names = DATA.parties.map((p) => '@' + p.nickname).join(' × ');
  if (kind === 'invite') {
    return DATA.openSlots === null
      ? T('share.caption.openAny', { title: DATA.title, names, url: URL_FOR_QR })
      : T('share.caption.open', { title: DATA.title, names, n: DATA.openSlots, url: URL_FOR_QR });
  }
  if (kind === 'alive') {
    return T('share.caption.alive', { title: DATA.title, days: DATA.daysAlive, url: URL_FOR_QR });
  }
  return T('share.caption.sealed', { title: DATA.title, code: DATA.code, names, url: URL_FOR_QR });
}

/* ============================ 交互 ============================ */

const KIND_DESCS = JSON.parse(document.getElementById('kind-descs').textContent);

document.querySelectorAll('#kind-picker .kind').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#kind-picker .kind').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    kind = b.dataset.kind;
    document.getElementById('kind-desc').textContent = KIND_DESCS[kind] || '';
    render();
  });
});

function bind(id, fn) {
  const el = document.getElementById(id);
  if (el)
    el.addEventListener('input', () => {
      fn(el.value);
      render();
    });
}
bind('wanted-crime', (v) => (crime = v || L['card.wanted.crime.default']));
bind('wanted-bounty', (v) => (bounty = v || L['card.wanted.bounty.default']));

const sel = document.getElementById('wanted-target');
if (sel) {
  sel.addEventListener('change', () => {
    TARGET = DATA.parties.find((p) => p.nickname === sel.value) || TARGET;
    render();
  });
}

document.getElementById('btn-download').addEventListener('click', () => {
  const a = document.createElement('a');
  a.download = `${JS.filename || 'bnpt'}-${DATA.code}-${kind}.png`;
  a.href = canvas.toDataURL('image/png');
  a.click();
  toast(JS.downloaded || tr('js.card.downloaded'), 'ok');
});

document.getElementById('btn-copy-text').addEventListener('click', async () => {
  const ok = await copy(shareText());
  toast(ok ? tr('js.toast.copied') : tr('js.toast.copyFail'), ok ? 'ok' : 'error');
});

const publishBtn = document.getElementById('btn-publish');
publishBtn.addEventListener('click', async () => {
  const original = publishBtn.textContent;
  publishBtn.disabled = true;
  publishBtn.textContent = JS.uploading || tr('js.card.uploading');
  try {
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const r = await api(`/api/treaties/${DATA.code}/card`, { method: 'POST', body: { kind, dataUrl } });
    const url = location.origin + r.url;
    const box = document.getElementById('publish-result');
    document.getElementById('share-url').value = url;
    document.getElementById('share-copy').value = shareText();
    box.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    toast(JS.uploaded || tr('js.card.uploaded'), 'ok');
  } catch (e) {
    toast(e.message || JS.upload || tr('js.err.upload'), 'error');
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = original;
  }
});

render();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
