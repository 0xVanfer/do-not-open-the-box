// 服务端渲染视图
import { escapeHtml as esc } from './util.js';
import { cnDate, bjDateTime, bjDate, daysBetween, nickMask } from './util.js';
import { CORE_CLAUSES, OPTIONAL_CLAUSES, PENALTIES, SECRECY, DURATION, STATUS, textOfClause, penaltyOf } from './clauses.js';

/* ------------------------------ 模板小工具 ------------------------------ */

export const raw = (s) => ({
  __raw: true,
  value: String(s ?? ''),
  toString() {
    return this.value;
  },
});

export function html(strings, ...values) {
  let out = strings[0];
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === null || v === undefined) out += '';
    else if (v && v.__raw) out += v.value;
    else if (Array.isArray(v)) out += v.map((x) => (x && x.__raw ? x.value : esc(x))).join('');
    else out += esc(v);
    out += strings[i + 1];
  }
  return raw(out);
}

const h = (...args) => {
  const r = html(...args);
  return r.value;
};

/* ------------------------------ 徽章与图标 ------------------------------ */

export function badgeSVG(size = 120, cls = 'badge') {
  return raw(`
<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true">
  <circle cx="100" cy="100" r="94" fill="none" stroke="var(--gold)" stroke-width="1.4" opacity=".55"/>
  <circle cx="100" cy="100" r="86" fill="none" stroke="var(--gold)" stroke-width="2.4"/>
  <g fill="none" stroke="var(--gold-2)" stroke-width="2.6" stroke-linejoin="round">
    <path d="M58 122 L100 101 L142 122 L100 143 Z"/>
    <path d="M58 122 L58 152 L100 173 L100 143"/>
    <path d="M142 122 L142 152 L100 173"/>
  </g>
  <g fill="none" stroke="var(--gold-2)" stroke-width="2.2" stroke-linecap="round" opacity=".9">
    <path d="M58 122 L40 106"/><path d="M142 122 L160 106"/>
  </g>
  <g fill="none" stroke="var(--gold-2)" stroke-width="2.4">
    <ellipse cx="100" cy="72" rx="26" ry="15"/>
  </g>
  <circle cx="100" cy="72" r="7" fill="var(--gold-2)"/>
  <line x1="66" y1="50" x2="134" y2="94" stroke="var(--seal)" stroke-width="5" stroke-linecap="round"/>
</svg>`);
}

/* ------------------------------ 布局 ------------------------------ */

export function layout({ title, desc, body, user, active = '', og = null, full = false, script = '' }) {
  const bodyHTML = body && body.__raw ? body.value : String(body ?? '');
  const siteDesc = desc || '盒不扩散条约 · 一份自愿缔结、彼此承诺不向第三方扩散对方个人信息的娱乐性条约。不具法律效力，但很有效果。';
  const ogTags = og
    ? `<meta property="og:type" content="website">
<meta property="og:title" content="${esc(og.title)}">
<meta property="og:description" content="${esc(og.desc)}">
<meta property="og:image" content="${esc(og.image)}">
<meta property="og:image:width" content="1080">
<meta property="og:image:height" content="1350">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(og.title)}">
<meta name="twitter:description" content="${esc(og.desc)}">
<meta name="twitter:image" content="${esc(og.image)}">`
    : '';

  const nav = [
    ['/', '条约大厅', 'home'],
    ['/law', '条款范本', 'law'],
    ['/wall', '公示墙', 'wall'],
    ['/app', '我的档案', 'app'],
  ]
    .map(([href, label, key]) => `<a href="${href}" class="navlink${active === key ? ' on' : ''}">${label}</a>`)
    .join('');

  const userBox = user
    ? `<a class="userchip" href="/u/${esc(encodeURIComponent(user.nickname))}"><span class="ua">${esc(user.avatar)}</span>${esc(user.nickname)}</a>
       <button class="btn ghost sm" data-logout>退出</button>`
    : `<a class="btn ghost sm" href="/login">登录</a><a class="btn sm" href="/register">缔约</a>`;

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(siteDesc)}">
<meta name="theme-color" content="#05080f">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/css/app.css?v=7">
${ogTags}
</head>
<body class="${full ? 'full' : ''}">
<div class="papergrain" aria-hidden="true"></div>
<header class="topbar">
  <a class="brand" href="/">
    ${badgeSVG(34, 'brand-badge')}
    <span class="brand-txt"><b>盒不扩散条约</b><em>BOX NON-PROLIFERATION TREATY</em></span>
  </a>
  <nav class="nav">${nav}</nav>
  <div class="userzone">${userBox}</div>
</header>
<main class="wrap">
${bodyHTML}
</main>
<footer class="foot">
  <div class="foot-line"></div>
  <p><b>本条约仅供娱乐，不具任何法律效力。</b>它约束不了任何人，但能让你和对方都笑一下。</p>
  <p class="tiny">盒不扩散条约 · 条约文本可自由取用 · 请勿在现实中用它胁迫他人</p>
</footer>
<script type="application/json" id="page-context">${JSON.stringify({
    user: user ? { id: user.id, nickname: user.nickname, avatar: user.avatar } : null,
  }).replace(/</g, '\\u003c')}</script>
<script type="module" src="/js/core.js?v=7"></script>
${script}
</body>
</html>`;
}

/* ------------------------------ 小组件 ------------------------------ */

export function statusChip(status) {
  const s = STATUS[status] || STATUS.draft;
  return raw(`<span class="chip tone-${s.tone}">${s.label}</span>`);
}

export function secrecyChip(secrecy) {
  const s = SECRECY[secrecy] || SECRECY.internal;
  return raw(`<span class="chip tone-${s.color}">${s.label}</span>`);
}

function partyName(p, secrecy) {
  if (secrecy === 'top' && p.status !== 'signed') return '匿名缔约方';
  return `@${p.nickname}`;
}

function treatyCard(t, ctx = {}) {
  const names = (t.parties || []).map((p) => p.nickname);
  const shown = (t.secrecy === 'top' ? names.map(nickMask) : names).slice(0, 5);
  return raw(`
<a class="tcard" href="/t/${esc(t.code)}">
  <div class="tcard-top">
    <span class="code">${esc(t.code)}</span>
    ${statusChip(t.status)}
    ${secrecyChip(t.secrecy)}
  </div>
  <h3>${esc(t.title)}</h3>
  <div class="tcard-meta">
    <span>缔约方 ${t.signedCount ?? t.signed_count ?? 0}${t.capacity ? ' / ' + t.capacity : ''} 方</span>
    <span class="dot"></span>
    <span>${esc((t.clauses?.length || 0) + (t.optional?.length || 0) + (t.extra_clauses?.length || 0))} 条约束</span>
    <span class="dot"></span>
    <span>${esc((t.penalties?.length || 0))} 项惩罚</span>
  </div>
  <div class="tcard-names">${
    shown.length ? shown.map((n) => `<em>@${esc(n)}</em>`).join('<i>·</i>') : '<em class="ghost">等待缔约方加入</em>'
  }</div>
  ${ctx.mine ? `<div class="tcard-foot">我的身份：${ctx.role === 'creator' ? '发起方' : '缔约方'} · ${ctx.signed ? '已签署' : '待签署'}</div>` : ''}
</a>`);
}

/* ------------------------------ 首页 ------------------------------ */

export function homePage({ user, stats, wall }) {
  const picked = [CORE_CLAUSES[1], CORE_CLAUSES[2], OPTIONAL_CLAUSES[3], OPTIONAL_CLAUSES[7]];
  return html`
<section class="hero">
  <div class="hero-left">
    <div class="stamp-line"><span class="tag">非 · 法 · 律 · 文 · 件</span></div>
    <h1>盒不扩散条约</h1>
    <p class="hero-sub">一份由当事人<b>自愿缔结</b>的字据：在已知晓对方个人信息的前提下，彼此承诺不再向第三方扩散。</p>
    <p class="hero-note">它没有法律效力。签完之后该扩散还是会扩散——但你至少可以把条约甩到对方脸上。</p>
    <div class="hero-cta">
      <a class="btn lg" href="${user ? '/app/new' : '/register'}">起草一份条约</a>
      <a class="btn ghost lg" href="/wall">看看别人签了什么</a>
    </div>
    <div class="stats">
      <div><b>${stats.treaties}</b><span>已缔结</span></div>
      <div><b>${stats.signatures}</b><span>累计签署</span></div>
      <div><b>${stats.users}</b><span>缔约方</span></div>
      <div><b>${stats.views}</b><span>被围观</span></div>
    </div>
  </div>
  <div class="hero-right">
    <div class="cert">
      <div class="cert-inner">
        ${badgeSVG(150, 'cert-badge')}
        <div class="cert-en">PACTUM NON DIFFUNDENDI</div>
        <div class="cert-names">@你 <i>×</i> @对方</div>
        <div class="cert-line"></div>
        <div class="cert-meta">共 12 条约束 · 4 项惩罚措施</div>
        <div class="cert-seal">已 缔 约</div>
      </div>
    </div>
  </div>
</section>

<section class="steps">
  <h2 class="sect-h">缔结流程 · 四步</h2>
  <ol class="steplist">
    <li><i>壹</i><b>起草</b><p>选密级、定期限、勾条款。哪条太狠就别勾，条约由你定。</p></li>
    <li><i>贰</i><b>邀请</b><p>把链接甩给对方。一个人签不了字据，至少得两方。</p></li>
    <li><i>叁</i><b>缔约</b><p>各方逐条确认、留下签名。全员签署完毕，条约即刻生效。</p></li>
    <li><i>肆</i><b>公示</b><p>生成一张缔约卡片，贴到群里昭告天下。这才是重点。</p></li>
  </ol>
</section>

<section class="clause-peek">
  <h2 class="sect-h">条款节选 <a class="more" href="/law">查看全部范本 →</a></h2>
  <div class="peek-grid">
    ${picked.map(
      (c) => raw(`
      <div class="peek">
        <div class="peek-no">${esc(c.no || '附加条款')}</div>
        <h4>${esc(c.title)}</h4>
        <p>${esc(c.text)}</p>
      </div>`),
    )}
  </div>
</section>

<section class="wall-peek">
  <h2 class="sect-h">近期公示 <a class="more" href="/wall">进入公示墙 →</a></h2>
  ${wall.length
    ? html`<div class="tgrid">${wall.slice(0, 6).map((t) => treatyCard(t))}</div>`
    : html`<div class="empty">公示墙上还空着。第一份条约的位置，给你留着。</div>`}
</section>`;
}

/* ------------------------------ 登录 / 注册 ------------------------------ */

export function authPage({ mode }) {
  const isReg = mode === 'register';
  const avatars = ['🕶️', '🐧', '🦊', '🐳', '🍊', '🌵', '📎', '🧊', '🎩', '🕵️', '🐙', '🍄'];
  return html`
<section class="auth">
  <div class="auth-aside">
    <span class="tag">缔约方身份核验</span>
    <h2>${isReg ? '登记为缔约方' : '核对您的印鉴'}</h2>
    <ul class="aside-list">
      <li>用户名用于登录，昵称用于在条约上签字——<b>昵称不可重复</b>，先到先得。</li>
      <li>我们只保存密码的散列值。这个站点很小，但它认真地对待这件事。</li>
      <li>你填的昵称会出现在每一张缔约卡片上，请慎重。</li>
    </ul>
    ${badgeSVG(110, 'aside-badge')}
  </div>
  <div class="auth-form">
    <h3>${isReg ? '建立档案' : '欢迎回来'}</h3>
    <label class="field"><span>用户名</span>
      <input id="f-username" autocomplete="username" placeholder="字母 / 数字 / 下划线，3-20 位">
    </label>
    ${isReg
      ? html`<label class="field"><span>昵称 <em class="hint">全局唯一</em></span>
      <input id="f-nickname" maxlength="16" placeholder="将出现在条约与卡片上">
      <small id="nick-state" class="fieldnote"></small></label>`
      : ''}
    <label class="field"><span>密码</span>
      <input id="f-password" type="password" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="至少 6 位">
    </label>
    ${isReg
      ? html`<div class="field"><span>选择一枚印章头像</span>
      <div class="avatars">${avatars.map((a, i) => raw(`<button type="button" class="av${i === 0 ? ' on' : ''}" data-av="${a}">${a}</button>`))}</div></div>
      <label class="field"><span>一句座右铭 <em class="hint">可留空</em></span>
      <input id="f-motto" maxlength="40" placeholder="例如：我这人嘴很严">
      </label>`
      : ''}
    <div class="err" id="auth-err" hidden></div>
    <button class="btn lg wide" id="auth-submit">${isReg ? '登记并进入档案库' : '进入档案库'}</button>
    <p class="switch">
      ${isReg
        ? html`已经是缔约方了？<a href="/login">去核对印鉴</a>`
        : html`还没有档案？<a href="/register">登记为缔约方</a>`}
    </p>
  </div>
</section>`;
}

/* ------------------------------ 我的档案 ------------------------------ */

export function appPage({ user, treaties, stats, invited }) {
  return html`
<section class="pagehead">
  <div class="profile">
    <span class="avatar">${user.avatar}</span>
    <div>
      <h2>${user.nickname}</h2>
      <p class="muted">缔约方编号 <span class="code">U-${String(user.id).padStart(4, '0')}</span> · 档案建立于 ${bjDate(user.created_at)}</p>
      ${user.motto ? html`<p class="motto">「${user.motto}」</p>` : ''}
    </div>
  </div>
  <a class="btn lg" href="/app/new">＋ 起草新条约</a>
</section>

${invited.length
  ? html`<section class="invites">
      <h3 class="sect-h">有人请你签字</h3>
      <div class="tgrid">${invited.map((t) => raw(treatyCard(t).value))}</div>
    </section>`
  : ''}

<section>
  <h3 class="sect-h">我的条约 <span class="count">${treaties.length}</span></h3>
  ${treaties.length
    ? html`<div class="tgrid">${treaties.map((t) =>
        treatyCard(t, { mine: true, role: t.role, signed: t.my_status === 'signed' }),
      )}</div>`
    : html`<div class="empty">
        <p>你还没有签过任何条约。</p>
        <p class="muted">在盒不扩散这件事上，你目前全靠自觉。</p>
        <a class="btn" href="/app/new">起草第一份</a>
      </div>`}
</section>

<section class="mini-stats">
  <div><b>${stats.treaties}</b><span>全站已缔结</span></div>
  <div><b>${stats.signatures}</b><span>全站累计签署</span></div>
</section>`;
}

/* ------------------------------ 起草页 ------------------------------ */

export function newPage({ user }) {
  return html`
<section class="pagehead">
  <div>
    <h2>起草条约</h2>
    <p class="muted">所有条款都可以改。太狠的别勾——条约是拿来遵守的，不是拿来吓人的。</p>
  </div>
</section>

<form id="draft-form" class="draft">
  <div class="draft-main">
    <fieldset class="card">
      <legend>壹 · 条约抬头</legend>
      <label class="field"><span>条约名称</span>
        <input id="d-title" maxlength="40" placeholder="例如：关于互不扩散之条约">
        <small class="fieldnote">留空则自动生成一份听起来很正式的名字。</small>
      </label>
      <div class="row3">
        <label class="field"><span>密级</span>
          <select id="d-secrecy">
            ${Object.entries(SECRECY).map(([k, v]) => raw(`<option value="${k}"${k === 'internal' ? ' selected' : ''}>${v.label} · ${v.desc}</option>`))}
          </select>
        </label>
        <label class="field"><span>存续期限</span>
          <select id="d-duration">
            ${Object.entries(DURATION).map(([k, v]) => raw(`<option value="${k}"${k === 'forever' ? ' selected' : ''}>${v.label}</option>`))}
          </select>
        </label>
        <label class="field"><span>缔约方数量</span>
          <select id="d-capacity">
            <option value="2" selected>2 方（一对一）</option>
            <option value="3">3 方</option>
            <option value="4">4 方</option>
            <option value="5">5 方</option>
            <option value="0">不限（凑满再封存）</option>
          </select>
        </label>
      </div>
      <div class="row2">
        <label class="field"><span>加入方式</span>
          <select id="d-join">
            <option value="link">凭链接即可加入</option>
            <option value="approval">需发起方同意</option>
          </select>
        </label>
        <label class="field"><span>是否公示</span>
          <select id="d-visibility">
            <option value="public">可上公示墙（更容易传播）</option>
            <option value="private">不公示，仅缔约方可见</option>
          </select>
        </label>
      </div>
    </fieldset>

    <fieldset class="card">
      <legend>贰 · 约束条款</legend>
      <p class="sect-note">以下为条约基本盘，不可取消。</p>
      <div class="clause-list locked">
        ${CORE_CLAUSES.map(
          (c) => raw(`
          <div class="clause on fixed">
            <div class="clause-h"><b>${esc(c.no)} · ${esc(c.title)}</b><span class="lock">已锁定</span></div>
            <p>${esc(c.text)}</p>
          </div>`),
        )}
      </div>
      <p class="sect-note">以下条款请逐条决定是否写入。不勾的，就是没这条。</p>
      <div class="clause-list">
        ${OPTIONAL_CLAUSES.map(
          (c, i) => raw(`
          <label class="clause pick${i < 5 ? ' on' : ''}">
            <div class="clause-h">
              <b><input type="checkbox" class="opt-clause" value="${c.id}"${i < 5 ? ' checked' : ''}> 附加 ${ChineseNum(i + 1)} · ${esc(c.title)}</b>
            </div>
            <p>${esc(c.text)}</p>
          </label>`),
        )}
      </div>
      <label class="field"><span>自填附加条款 <em class="hint">一行一条，可留空</em></span>
        <textarea id="d-extra-clauses" rows="3" placeholder="例如：允许在过年时向家里报备一句「跟朋友在一起」"></textarea>
      </label>
    </fieldset>

    <fieldset class="card">
      <legend>叁 · 惩罚措施</legend>
      <p class="sect-note">违约之后怎么办。请选一些做得到的。</p>
      <div class="clause-list">
        ${PENALTIES.map(
          (p, i) => raw(`
          <label class="clause pick${i < 3 ? ' on' : ''}">
            <div class="clause-h">
              <b><input type="checkbox" class="opt-penalty" value="${p.id}"${i < 3 ? ' checked' : ''}> 罚则 ${ChineseNum(i + 1)} · ${esc(p.title)}</b>
            </div>
            <p>${esc(p.text)}</p>
            ${
              p.params
                ? `<div class="params">${p.params
                    .map(
                      (pa) =>
                        `<label><span>${esc(pa.label)}</span><input type="number" data-pid="${p.id}" data-key="${pa.key}" value="${esc(pa.default)}" min="1"></label>`,
                    )
                    .join('')}</div>`
                : ''
            }
          </label>`),
        )}
      </div>
      <label class="field"><span>自填惩罚措施 <em class="hint">一行一条，可留空</em></span>
        <textarea id="d-extra-penalties" rows="3" placeholder="例如：违约方须为对方代购一周的早餐，且不得抱怨"></textarea>
      </label>
    </fieldset>

    <fieldset class="card">
      <legend>肆 · 缔约宣言</legend>
      <label class="field"><span>写在条约末尾的一句话 <em class="hint">可留空</em></span>
        <input id="d-pledge" maxlength="80" placeholder="例如：这玩意儿没有法律效力，但我说话算数。">
      </label>
      <div class="err" id="draft-err" hidden></div>
      <button class="btn lg wide" type="submit" id="draft-submit">生成条约草案</button>
    </fieldset>
  </div>

  <aside class="draft-side">
    <div class="preview">
      <div class="preview-label">实时预览</div>
      <div class="cert small">
        <div class="cert-inner">
          ${badgeSVG(96, 'cert-badge')}
          <div class="cert-en">PACTUM NON DIFFUNDENDI</div>
          <div class="cert-title" id="p-title">关于互不扩散之条约</div>
          <div class="cert-names">@${user.nickname} <i>×</i> <span class="ghost">等待缔约方</span></div>
          <div class="cert-line"></div>
          <div class="cert-meta" id="p-meta">共 12 条约束 · 3 项惩罚措施</div>
          <div class="cert-seal">草 案</div>
        </div>
      </div>
      <ul class="preview-list" id="p-list"></ul>
    </div>
  </aside>
</form>`;
}

function ChineseNum(n) {
  return ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二', '十三', '十四'][n - 1] || String(n);
}

/* ------------------------------ 条约详情 ------------------------------ */

export function treatyPage({ treaty: t, events, user, myParty, extra }) {
  const isParty = !!myParty && myParty.status !== 'exited';
  const canSign = user && isParty && myParty.status !== 'signed' && t.status !== 'ended';
  const canJoin =
    user && !myParty && ['draft', 'recruiting'].includes(t.status) && (!t.capacity || t.parties.length < t.capacity);
  const isCreator = user && t.creator_id === user.id;

  const slots = [];
  for (let i = 0; i < Math.max(t.capacity || t.parties.length, t.parties.length); i++) {
    slots.push(t.parties[i] || null);
  }

  const sec = SECRECY[t.secrecy] || SECRECY.internal;
  const dur = DURATION[t.duration] || DURATION.forever;

  return html`
<section class="treaty-head card">
  <div class="th-left">
    <div class="th-tags">
      <span class="code big">${t.code}</span>
      ${statusChip(t.status)}
      ${secrecyChip(t.secrecy)}
      ${t.visibility === 'private' ? raw('<span class="chip tone-muted">未公示</span>') : ''}
    </div>
    <h1 class="t-title">${t.title}</h1>
    <p class="muted">${sec.desc} · ${dur.label} · 计划 ${t.capacity ? t.capacity + ' 方' : '不限方数'} · 已用印 ${t.signedCount} 次</p>
    <div class="finger">
      <span>条约指纹</span><code>${extra.fingerprint}</code>
      <span class="dot"></span><span>围观 ${t.views}</span>
    </div>
  </div>
  <div class="th-right">
    <div class="seal-big ${t.status}">${sealText(t.status)}</div>
  </div>
</section>

<section class="card">
  <h3 class="sect-h">缔约方席位</h3>
  <div class="seats">
    ${slots.map(
      (p, i) => raw(
        p
          ? `<div class="seat ${p.status}">
              <span class="s-av">${esc(p.avatar)}</span>
              <b>${esc(t.secrecy === 'top' && p.status !== 'signed' ? '匿名缔约方' : '@' + p.nickname)}</b>
              <span class="s-role">${p.role === 'creator' ? '发起方' : '缔约方'}</span>
              <span class="s-state">${
                p.status === 'signed'
                  ? '已用印 ' + bjDate(p.signed_at)
                  : p.status === 'exited'
                    ? '已退约'
                    : p.status === 'pending'
                      ? '等待发起方同意'
                      : '待签署'
              }</span>
            </div>`
          : `<div class="seat empty"><span class="s-av ghost">＋</span><b>空缺席位</b><span class="s-state">等待缔约方</span></div>`,
      ),
    )}
  </div>
  ${t.exited.length
    ? html`<p class="muted tiny">已退约：${t.exited.map((p) => '@' + p.nickname).join('、')}</p>`
    : ''}
</section>

<section class="card">
  <h3 class="sect-h">条约正文</h3>
  <div class="preamble">
    <p>兹有下列缔约方，基于互信与一点点的偏执，就「不向第三方扩散对方个人信息」一事，自愿达成如下约定：</p>
  </div>
  <div class="clause-list locked">
    ${t.clauses
      .map((id) => textOfClause(id))
      .filter(Boolean)
      .map(
        (c) => raw(`
        <div class="clause on fixed">
          <div class="clause-h"><b>${esc(c.no)} · ${esc(c.title)}</b></div>
          <p>${esc(c.text)}</p>
        </div>`),
      )}
  </div>
  ${t.optional.length
    ? html`<h4 class="sub-h">附加条款</h4>
      <div class="clause-list locked">
        ${t.optional
          .map((id) => textOfClause(id))
          .filter(Boolean)
          .map(
            (c) => raw(`
            <div class="clause on fixed">
              <div class="clause-h"><b>${esc(c.title)}</b></div>
              <p>${esc(c.text)}</p>
            </div>`),
          )}
      </div>`
    : ''}
  ${t.extra_clauses.length
    ? html`<h4 class="sub-h">各方自填条款</h4>
      <div class="clause-list locked">
        ${t.extra_clauses.map(
          (c) => raw(`<div class="clause on fixed"><div class="clause-h"><b>${esc(c.title || '自填条款')}</b></div><p>${esc(c.text)}</p></div>`),
        )}
      </div>`
    : ''}
  <h4 class="sub-h">惩罚措施</h4>
  <div class="penalty-list">
    ${t.penalties.length
      ? t.penalties.map((p) => raw(penaltyHTML(p)))
      : raw('<p class="muted tiny">未约定惩罚措施。违约方将获得道德谴责一份。</p>')}
  </div>
  ${t.pledge ? html`<blockquote class="pledge">${t.pledge}</blockquote>` : ''}
  <p class="tiny muted">全体缔约方于 ${cnDate(t.sealed_at)} 完成用印。本条约仅供娱乐，不具法律效力。</p>
</section>

${isParty && myParty.optional.length !== t.optional.length
  ? html`<section class="card">
      <h3 class="sect-h">你作出的保留</h3>
      <p class="muted tiny">你未接受的附加条款如下，对你个人不产生约束力（对方仍然受其约束）。</p>
      <div class="clause-list locked">
        ${t.optional
          .filter((id) => !myParty.optional.includes(id))
          .map((id) => textOfClause(id))
          .filter(Boolean)
          .map((c) => raw(`<div class="clause reserve"><div class="clause-h"><b>${esc(c.title)}</b><span class="chip tone-warn">保留</span></div><p>${esc(c.text)}</p></div>`))}
      </div>
    </section>`
  : ''}

${extra.canCheckin
  ? html`<section class="card checkin-card">
      <div>
        <h3 class="sect-h">今日存续打卡</h3>
        <p class="muted">第 ${extra.daysAlive + 1} 天。打卡一次，代表今天你也没有扩散对方的盒。</p>
      </div>
      <button class="btn lg" data-action="checkin" data-code="${t.code}">今日无扩散 · 打卡</button>
    </section>`
  : ''}

${extra.charges && extra.charges.length
  ? html`<section class="card">
      <h3 class="sect-h">有待你回应的指控</h3>
      ${extra.charges.map(
        (ev) => raw(`
        <div class="penalty" style="margin-bottom:12px">
          <div class="clause-h"><b>@${esc(ev.actor_nick || '某方')} 指控你违约</b><span class="chip tone-danger">待回应</span></div>
          <p>${esc(ev.detail)}</p>
          ${ev.demand ? `<p class="p-params">诉求：${esc(ev.demand)}</p>` : ''}
          <div class="action-row" style="margin-top:14px">
            <button class="btn" data-action="respond" data-code="${t.code}" data-eid="${ev.id}" data-guilty="1">承认违约</button>
            <button class="btn ghost" data-action="respond" data-code="${t.code}" data-eid="${ev.id}" data-guilty="0">作出申辩</button>
          </div>
        </div>`),
      )}
    </section>`
  : ''}

<section class="card">
  <h3 class="sect-h">档案时间轴</h3>
  <ol class="timeline">
    ${events.map((e) => raw(eventHTML(e)))}
  </ol>
</section>

<section class="treaty-actions card">
  <h3 class="sect-h">可用动作</h3>
  <div class="action-row">
    ${canSign ? raw(`<a class="btn lg" href="/t/${t.code}/sign">进入签署仪式</a>`) : ''}
    ${canJoin ? raw(`<button class="btn lg" data-action="join" data-code="${t.code}">加入缔约</button>`) : ''}
    ${isCreator && extra.pending && extra.pending.length
      ? raw(
          extra.pending
            .map(
              (p) =>
                `<button class="btn lg" data-action="approve" data-code="${t.code}" data-uid="${p.user_id}">同意 @${esc(p.nickname)} 加入</button>` +
                `<button class="btn ghost" data-action="reject" data-code="${t.code}" data-uid="${p.user_id}">驳回</button>`,
            )
            .join(''),
        )
      : ''}
    ${isCreator && t.status === 'recruiting' && t.signedCount >= 2 ? raw(`<button class="btn lg" data-action="seal" data-code="${t.code}">封存 · 宣布生效</button>`) : ''}
    ${isParty ? raw(`<a class="btn" href="/t/${t.code}/card">卡片工坊</a>`) : ''}
    ${isParty ? raw(`<button class="btn" data-action="copy-link" data-link="${extra.url}">复制邀请链接</button>`) : ''}
    ${isParty && t.status !== 'ended' && t.parties.length > 1 ? raw(`<button class="btn danger" data-action="charge" data-code="${t.code}">发起违约指控</button>`) : ''}
    ${isParty && t.status !== 'ended' ? raw(`<button class="btn danger ghost" data-action="exit" data-code="${t.code}">退出条约</button>`) : ''}
    ${!user ? raw(`<a class="btn lg" href="/login?next=${encodeURIComponent('/t/' + t.code)}">登录以签署</a>`) : ''}
  </div>
  <p class="tiny muted">分享文案：<span class="sharetext" id="share-text">${extra.shareText}</span>
    <button class="btn ghost sm" data-action="copy-text" data-text="${extra.shareText}">复制</button>
  </p>
</section>`;
}

function sealText(status) {
  return { draft: '草 案', recruiting: '招 募 中', active: '已 生 效', disputed: '争 议 中', ended: '已 终 止' }[status] || '草 案';
}

function penaltyHTML(p) {
  if (p.custom) {
    return `<div class="penalty custom"><div class="clause-h"><b>${esc(p.title || '自填罚则')}</b><span class="chip tone-muted">自填</span></div><p>${esc(p.text)}</p></div>`;
  }
  const def = penaltyOf(p.id);
  if (!def) return '';
  const params = p.params && Object.keys(p.params).length
    ? `<span class="p-params">（${Object.entries(p.params)
        .map(([k, v]) => `${k === 'amount' ? '金额' : k}：${esc(v)}`)
        .join('，')}）</span>`
    : '';
  return `<div class="penalty"><div class="clause-h"><b>${esc(def.title)}</b></div><p>${esc(def.text)}${params}</p></div>`;
}

const EVENT_TEXT = {
  created: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 起草了本条约`,
  joined: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 加入缔约`,
  signed: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 完成用印`,
  sealed: () => '全体缔约方用印完毕，条约正式生效',
  checkin: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 完成一次存续打卡`,
  charge: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 对 @${e.target_nick} 发起违约指控`,
  respond: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 作出回应`,
  exit: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 退出条约`,
  ended: () => '条约终止',
  card: (e) => `${e.actor_nick ? '@' + e.actor_nick : '某方'} 制作了分享卡片`,
};

function eventHTML(e) {
  const fn = EVENT_TEXT[e.type] || (() => e.type);
  const payload = (() => {
    try {
      return JSON.parse(e.payload || '{}');
    } catch {
      return {};
    }
  })();
  const detail = payload.detail || payload.reason || payload.reply || '';
  return `<li class="ev ev-${e.type}">
    <span class="ev-dot"></span>
    <div><div class="ev-txt">${esc(fn(e))}</div>
    ${detail ? `<div class="ev-detail">${esc(detail)}</div>` : ''}
    ${payload.demand ? `<div class="ev-detail">诉求：${esc(payload.demand)}</div>` : ''}
    <div class="ev-time">${bjDateTime(e.created_at)}</div></div>
  </li>`;
}

/* ------------------------------ 签署仪式 ------------------------------ */

export function signPage({ treaty: t, user, myParty }) {
  return html`
<section class="sign-head">
  <div class="stamp-line"><span class="tag">签 署 仪 式</span></div>
  <h1>${t.title}</h1>
  <p class="muted">条约编号 <span class="code">${t.code}</span> · 签署人 <b>@${user.nickname}</b></p>
  <p class="sign-tip">以下每一条都请你亲手确认。确认完了，才是签字。</p>
</section>

<form id="sign-form" data-code="${t.code}">
  <fieldset class="card">
    <legend>第一部分 · 基本约束</legend>
    <p class="sect-note">逐条点击表示你已阅读并接受。</p>
    <div class="clause-list">
      ${CORE_CLAUSES.map(
        (c) => raw(`
        <label class="clause pick sign-clause">
          <div class="clause-h">
            <b><input type="checkbox" class="sign-core" value="${c.id}"> ${esc(c.no)} · ${esc(c.title)}</b>
          </div>
          <p>${esc(c.text)}</p>
        </label>`),
      )}
    </div>
    <button type="button" class="btn ghost sm" id="check-all">一键全部确认</button>
  </fieldset>

  <fieldset class="card">
    <legend>第二部分 · 附加条款</legend>
    <p class="sect-note">取消勾选即为「保留」——这一条不约束你，但仍然约束对方。</p>
    <div class="clause-list">
      ${t.optional.map((id) => textOfClause(id)).filter(Boolean).map(
        (c) => raw(`
        <label class="clause pick on">
          <div class="clause-h"><b><input type="checkbox" class="sign-opt" value="${c.id}" checked> ${esc(c.title)}</b></div>
          <p>${esc(c.text)}</p>
        </label>`),
      )}
    </div>
    ${t.extra_clauses.length
      ? html`<h4 class="sub-h">发起方自填条款</h4>
        <div class="clause-list locked">
          ${t.extra_clauses.map(
            (c) => raw(`<div class="clause on fixed"><div class="clause-h"><b>${esc(c.title || '自填条款')}</b></div><p>${esc(c.text)}</p></div>`),
          )}
        </div>`
      : ''}
    <label class="field"><span>我再加一条 <em class="hint">可留空</em></span>
      <textarea id="s-extra" rows="2" placeholder="一行一条，将作为你的个人附加条款写入条约"></textarea>
    </label>
  </fieldset>

  <fieldset class="card">
    <legend>第三部分 · 我愿承担的罚则</legend>
    <p class="sect-note">违约之后，我愿意按下列方式补偿。</p>
    <div class="clause-list">
      ${t.penalties.map((p) => raw(penaltyPick(p)))}
    </div>
    <label class="field"><span>我也加一个罚则 <em class="hint">可留空</em></span>
      <textarea id="s-penalty" rows="2" placeholder="一行一条"></textarea>
    </label>
  </fieldset>

  <fieldset class="card">
    <legend>第四部分 · 用印</legend>
    <label class="field"><span>我的声明保留 <em class="hint">可留空，将公示在条约上</em></span>
      <input id="s-reservation" maxlength="60" placeholder="例如：对附加条款第三条作出保留">
    </label>
    <label class="field"><span>签名</span>
      <input id="s-signature" maxlength="20" value="${user.nickname}">
    </label>
    <label class="field"><span>签字时说一句话 <em class="hint">可留空</em></span>
      <input id="s-line" maxlength="50" placeholder="例如：我嘴很严，但不保证我记性差">
    </label>
    <div class="err" id="sign-err" hidden></div>
    <button class="btn lg wide" type="submit" id="sign-submit">确 认 缔 结</button>
    <p class="tiny muted center">点击即表示：你自愿加入这份娱乐性条约，且知道它没有法律效力。</p>
  </fieldset>
</form>`;
}

function penaltyPick(p) {
  if (p.custom) {
    return `<label class="clause pick on"><div class="clause-h"><b><input type="checkbox" class="sign-pen" value="${esc(p.id)}" checked> ${esc(p.title || '自填罚则')}</b><span class="chip tone-muted">自填</span></div><p>${esc(p.text)}</p></label>`;
  }
  const def = penaltyOf(p.id);
  if (!def) return '';
  const solved = def.text.replace(/\{金额\}/g, (p.params && p.params.amount) || '约定');
  return `<label class="clause pick on"><div class="clause-h"><b><input type="checkbox" class="sign-pen" value="${esc(p.id)}" checked> ${esc(def.title)}</b></div><p>${esc(solved)}</p></label>`;
}

/* ------------------------------ 卡片工坊 ------------------------------ */

export function cardPage({ treaty: t, user }) {
  return html`
<section class="pagehead">
  <div>
    <h2>卡片工坊</h2>
    <p class="muted">挑一个版式，生成一张图，甩进群里。传播才是这份条约存在的意义。</p>
  </div>
  <a class="btn ghost" href="/t/${t.code}">← 回到条约</a>
</section>

<div class="workshop">
  <aside class="ws-side">
    <div class="card">
      <h4>选择卡片类型</h4>
      <div class="kind-picker" id="kind-picker">
        <button class="kind on" data-kind="treaty">缔约纪念卡</button>
        <button class="kind" data-kind="alive">存续打卡卡</button>
        <button class="kind" data-kind="invite">围观邀请卡</button>
        <button class="kind" data-kind="wanted">违约通缉令</button>
      </div>
      <p class="tiny muted" id="kind-desc">纪念这份字据被签下的那一刻。</p>
    </div>
    <div class="card">
      <h4>卡片上的内容</h4>
      <ul class="kv">
        <li><span>条约编号</span><b>${t.code}</b></li>
        <li><span>缔约方</span><b>${t.parties.map((p) => '@' + p.nickname).join(' × ')}</b></li>
        <li><span>约束条款</span><b>${t.clauses.length + t.optional.length + t.extra_clauses.length} 条</b></li>
        <li><span>惩罚措施</span><b>${t.penalties.length} 项</b></li>
        <li><span>存续天数</span><b>${daysBetween(t.sealed_at, Date.now())} 天</b></li>
      </ul>
    </div>
    <div class="card">
      <h4>通缉令用</h4>
      <label class="field"><span>被通缉方</span>
        <select id="wanted-target">
          ${t.parties.map((p) => raw(`<option value="${esc(p.nickname)}">@${esc(p.nickname)}</option>`))}
        </select>
      </label>
      <label class="field"><span>罪名</span>
        <input id="wanted-crime" maxlength="30" value="涉嫌违反《盒不扩散条约》">
      </label>
      <label class="field"><span>悬赏</span>
        <input id="wanted-bounty" maxlength="20" value="奶茶 × 3">
      </label>
    </div>
  </aside>

  <div class="ws-main">
    <div class="canvas-wrap">
      <canvas id="card-canvas" width="1080" height="1350"></canvas>
      <div class="canvas-hint" id="canvas-hint">正在绘制…</div>
    </div>
    <div class="ws-actions">
      <button class="btn lg" id="btn-publish">上传为分享图</button>
      <button class="btn" id="btn-download">下载 PNG</button>
      <button class="btn ghost" id="btn-copy-text">复制分享文案</button>
    </div>
    <div class="card" id="publish-result" hidden>
      <h4>分享链接已生成</h4>
      <p class="tiny muted">别人点开这个链接，会看到带封面的条约摘要页。贴到微信、QQ、群聊都可以。</p>
      <div class="copyrow"><input id="share-url" readonly><button class="btn sm" data-action="copy-input">复制</button></div>
      <p class="tiny muted">分享文案：</p>
      <div class="copyrow"><input id="share-copy" readonly><button class="btn sm" data-action="copy-input">复制</button></div>
    </div>
  </div>
</div>

<script type="application/json" id="card-data">${raw(JSON.stringify({
    code: t.code,
    secrecy: SECRECY[t.secrecy]?.label || '内部',
    parties: t.parties.map((p) => ({ nickname: p.nickname, avatar: p.avatar, role: p.role })),
    clauseCount: t.clauses.length + t.optional.length + t.extra_clauses.length,
    penaltyCount: t.penalties.length,
    sealedAt: t.sealed_at || t.created_at,
    daysAlive: daysBetween(t.sealed_at || t.created_at, Date.now()),
    status: t.status,
    title: t.title,
    fingerprint: t.fp || '',
  }).replace(/</g, '\\u003c'))}</script>
<script src="/vendor/qrcode.js"></script>
<script type="module" src="/js/card.js?v=7"></script>`;
}

/* ------------------------------ 公示墙 ------------------------------ */

export function wallPage({ rows }) {
  return html`
<section class="pagehead">
  <div>
    <h2>公示墙</h2>
    <p class="muted">这里是自愿公开的条约。点进去可以看全文——以及看谁跟谁互相立了字据。</p>
  </div>
</section>
${rows.length
  ? html`<div class="tgrid">${rows.map((t) => raw(wallItem(t)))}</div>`
  : html`<div class="empty">公示墙上还空着。第一份条约的位置，给你留着。<br><a class="btn" href="/app/new">起草第一份</a></div>`}`;
}

function wallItem(t) {
  const names = String(t.names || '')
    .split('|||')
    .filter(Boolean)
    .map((n) => '@' + n);
  return `<a class="tcard wall" href="/t/${esc(t.code)}">
    <div class="tcard-top"><span class="code">${esc(t.code)}</span>${statusChip(t.status)}${secrecyChip(t.secrecy)}</div>
    <h3>${esc(t.title)}</h3>
    <div class="tcard-names">${names.map((n) => `<em>${esc(n)}</em>`).join('<i>×</i>')}</div>
    <div class="tcard-meta"><span>存续 ${daysBetween(t.sealed_at || t.created_at, Date.now())} 天</span><span class="dot"></span><span>围观 ${t.views}</span></div>
  </a>`;
}

/* ------------------------------ 条款范本 ------------------------------ */

export function lawPage() {
  return html`
<section class="pagehead">
  <div>
    <h2>条款范本</h2>
    <p class="muted">条约库里的全部条款。起草时可以逐条勾选，也可以自己写。</p>
  </div>
</section>

<section class="card">
  <h3 class="sect-h">基本约束 <span class="count">7</span> <em class="hint">不可取消</em></h3>
  <div class="clause-list locked">
    ${CORE_CLAUSES.map(
      (c) => raw(`<div class="clause on fixed"><div class="clause-h"><b>${esc(c.no)} · ${esc(c.title)}</b></div><p>${esc(c.text)}</p></div>`),
    )}
  </div>
</section>

<section class="card">
  <h3 class="sect-h">附加条款 <span class="count">14</span> <em class="hint">起草时逐条勾选</em></h3>
  <div class="clause-list">
    ${OPTIONAL_CLAUSES.map(
      (c, i) =>
        raw(`<div class="clause"><div class="clause-h"><b>附加 ${ChineseNum(i + 1)} · ${esc(c.title)}</b></div><p>${esc(c.text)}</p></div>`),
    )}
  </div>
</section>

<section class="card">
  <h3 class="sect-h">惩罚措施 <span class="count">12</span> <em class="hint">也可自填</em></h3>
  <div class="penalty-list">
    ${PENALTIES.map((p) => raw(`<div class="penalty"><div class="clause-h"><b>${esc(p.title)}</b></div><p>${esc(p.text)}</p></div>`))}
  </div>
</section>

<section class="card notice">
  <h3>写在最后</h3>
  <p>这份条约没有任何法律效力，也不打算有。它的全部价值在于：当你把链接甩给对方、对方真的逐条勾完然后签下名字的那一刻，你们之间多了一点点郑重其事的好笑。</p>
  <p class="muted">如果你真的需要法律保护，请去找律师，而不是来找我们。</p>
</section>`;
}

/* ------------------------------ 分享落地页 ------------------------------ */

export function sharePage({ treaty: t, token, ogImage }) {
  const names = t.parties.map((p) => '@' + p.nickname);
  return html`
<section class="share-land">
  <div class="stamp-line"><span class="tag">你被邀请围观一份条约</span></div>
  <h1>${t.title}</h1>
  <p class="share-names">${namedJoin(names)}</p>
  <p class="muted">已就「不向第三方扩散对方个人信息」达成约定，共 ${t.clauses.length + t.optional.length + t.extra_clauses.length} 条约束、${t.penalties.length} 项惩罚措施。</p>
  <img class="share-img" src="${ogImage}" alt="${esc(t.title)} 的缔约卡片" loading="lazy">
  <div class="hero-cta">
    <a class="btn lg" href="/t/${t.code}">查看条约全文</a>
    <a class="btn ghost lg" href="/register">我也要立个字据</a>
  </div>
</section>`;
}

function namedJoin(names) {
  if (!names.length) return '等待缔约方';
  return names.map((n) => `<b>${esc(n)}</b>`).join('<i class="x">×</i>');
}

/* ------------------------------ 用户主页 ------------------------------ */

export function profilePage({ profile, treaties }) {
  return html`
<section class="pagehead">
  <div class="profile">
    <span class="avatar">${profile.avatar}</span>
    <div>
      <h2>${profile.nickname}</h2>
      <p class="muted">缔约方编号 <span class="code">U-${String(profile.id).padStart(4, '0')}</span> · 档案建立于 ${bjDate(profile.created_at)}</p>
      ${profile.motto ? html`<p class="motto">「${profile.motto}」</p>` : ''}
    </div>
  </div>
  <div class="seal-big small active">已 建 档</div>
</section>
<section>
  <h3 class="sect-h">公开条约 <span class="count">${treaties.length}</span></h3>
  ${treaties.length
    ? html`<div class="tgrid">${treaties.map((t) => raw(wallItem(t)))}</div>`
    : html`<div class="empty">这位缔约方还没有公开任何条约。</div>`}
</section>`;
}

/* ------------------------------ 404 ------------------------------ */

export function notFoundPage({ user }) {
  return layout({
    title: '404 · 盒不扩散条约',
    body: `<section class="empty big"><h1>档案不存在</h1><p class="muted">你要找的条约可能已被销毁、被退回，或者从来没有存在过。</p><a class="btn" href="/">回到条约大厅</a></section>`,
    user,
  });
}

export { treatyCard, html as h };
