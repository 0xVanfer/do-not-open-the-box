// 服务端渲染视图（多语言 + 昼夜双主题）
import { escapeHtml as esc, cnDate, bjDateTime, bjDate, daysBetween, nickMask } from './util.js';
import { makeT, LOCALES, clientStrings } from './i18n.js';
import { settingsFor } from './settings.js';
import * as K from './clauses.js';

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

/** 用印日期：中文用「二〇二六年九月二十九日」，英文用 2026-09-29 */
export function sealDate(lang, ts) {
  if (!ts) return '—';
  return lang === 'en' ? bjDate(ts) : cnDate(ts);
}

/* ------------------------------ 徽章 ------------------------------ */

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

const NO_FLASH =
  "(function(){try{var s=localStorage.getItem('bnpt_theme');var d=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.setAttribute('data-theme',s||(d?'dark':'light'));}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();";

export function layout({ title, desc, body, user, lang = 'zh-CN', active = '', path = '/', og = null, script = '' }) {
  const t = makeT(lang);
  const bodyHTML = body && body.__raw ? body.value : String(body ?? '');
  const siteDesc = desc || t('site.desc');

  const moon =
    '<svg class="ico-moon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const sun =
    '<svg class="ico-sun" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  const globe =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>';
  const chev =
    '<svg class="chev" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

  const themebtn = `<button class="iconbtn" id="themeBtn" type="button" aria-label="${esc(t('nav.theme'))}" title="${esc(
    t('nav.theme'),
  )}">${moon}${sun}</button>`;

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
    ['/', 'nav.home', 'home'],
    ['/law', 'nav.law', 'law'],
    ['/wall', 'nav.wall', 'wall'],
    ['/app', 'nav.app', 'app'],
  ]
    .map(([href, key, id]) => `<a href="${href}" class="navlink${active === id ? ' on' : ''}">${esc(t(key))}</a>`)
    .join('');

  const next = encodeURIComponent(path);

  const langMenu = `<div class="menu" data-menu>
      <button class="iconbtn" type="button" data-menu-btn aria-haspopup="true" aria-expanded="false" aria-label="${esc(
        t('nav.language'),
      )}" title="${esc(t('nav.language'))}">${globe}</button>
      <div class="menu-panel menu-right" hidden>
        <div class="menu-title">${esc(t('nav.language'))}</div>
        ${LOCALES.map(
          (l) =>
            `<a class="menu-item${l.code === lang ? ' on' : ''}" href="/lang/${l.code}?next=${next}" hreflang="${l.code}">${esc(
              l.label,
            )}${l.code === lang ? '<span class="tick">✓</span>' : ''}</a>`,
        ).join('')}
      </div>
    </div>`;

  const userBox = user
    ? `<div class="menu" data-menu>
      <button class="usermenu-btn" type="button" data-menu-btn aria-haspopup="true" aria-expanded="false" aria-label="${esc(
        t('nav.account'),
      )}">
        <span class="avatar-sm">${esc(user.avatar)}</span>
        <span class="un">${esc(user.nickname)}</span>
        ${chev}
      </button>
      <div class="menu-panel menu-right" hidden>
        <div class="menu-title">${esc(t('nav.profile'))}</div>
        <div class="user-card">
          <span class="avatar-md">${esc(user.avatar)}</span>
          <div class="user-card-body">
            <b>${esc(user.nickname)}</b>
            <span>${esc(t('app.uid'))} U-${String(user.id).padStart(4, '0')}</span>
            <span>${esc(t('user.since'))} ${bjDate(user.created_at)}</span>
            <span>${esc(t('user.treaties'))} ${Number(user.treatyCount || 0)}</span>
            ${user.motto ? `<span class="uc-motto">「${esc(user.motto)}」</span>` : ''}
          </div>
        </div>
        <a class="menu-item" href="/app">${esc(t('nav.app'))}</a>
        <button class="menu-item danger" type="button" data-action="logout">${esc(t('nav.logout'))}</button>
      </div>
    </div>`
    : `<a class="btn ghost sm" href="/login">${esc(t('nav.login'))}</a><a class="btn sm" href="/register">${esc(
        t('nav.register'),
      )}</a>`;

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(siteDesc)}">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/css/app.css?v=9">
<script>${NO_FLASH}</script>
${ogTags}
</head>
<body>
<div class="papergrain" aria-hidden="true"></div>
<header class="topbar">
  <a class="brand" href="/">
    ${badgeSVG(34, 'brand-badge')}
    <span class="brand-txt"><b>${esc(t('site.name'))}</b><em>${esc(t('site.latin'))}</em></span>
  </a>
  <nav class="nav">${nav}</nav>
  <div class="tools">
    ${langMenu}
    ${themebtn}
    <div class="userzone">${userBox}</div>
  </div>
</header>
<main class="wrap">
${bodyHTML}
</main>
<footer class="foot">
  <div class="foot-line"></div>
  <p><b>${esc(t('foot.legal'))}</b>${esc(t('foot.note'))}</p>
  <p class="tiny">${esc(t('foot.tiny'))}</p>
</footer>
<script type="application/json" id="page-context">${JSON.stringify({
    user: user ? { id: user.id, nickname: user.nickname, avatar: user.avatar } : null,
    lang,
    path,
    s: clientStrings(lang),
  }).replace(/</g, '\\u003c')}</script>
<script type="module" src="/js/core.js?v=9"></script>
${script}
</body>
</html>`;
}
export function statusChip(lang, status) {
  const map = K.statusMap(lang);
  const s = map[status] || map.draft;
  return raw(`<span class="chip tone-${s.tone}">${esc(s.label)}</span>`);
}

export function secrecyChip(lang, secrecy) {
  const map = K.secrecyMap(lang);
  const s = map[secrecy] || map.internal;
  const tone = secrecy === 'public' ? 'ok' : secrecy === 'top' ? 'warn' : 'info';
  return raw(`<span class="chip tone-${tone}">${esc(s.label)}</span>`);
}

function clauseCount(t) {
  return (t.clauses?.length || 0) + (t.optional?.length || 0) + (t.extra_clauses?.length || 0);
}

function partyNames(t) {
  return (t.parties || []).map((p) => (t.secrecy === 'top' && p.status !== 'signed' ? nickMask(p.nickname) : p.nickname));
}

function treatyCard(t, lang, ctx = {}) {
  const T = makeT(lang);
  const names = partyNames(t).slice(0, 6);
  const n = t.signedCount ?? t.signed_count ?? 0;
  // 有的调用点传的是未装饰的原始行，这里兼容一下
  const fixCap = t.fixedCap !== undefined ? t.fixedCap : Number(t.capacity) > 0 ? Number(t.capacity) : 0;
  return raw(`
<a class="tcard" href="/t/${esc(t.code)}">
  <div class="tcard-top">
    <span class="code">${esc(t.code)}</span>
    ${statusChip(lang, t.status)}
    ${secrecyChip(lang, t.secrecy)}
  </div>
  <h3>${esc(t.title)}</h3>
  <div class="tcard-meta">
    <span>${esc(T('tc.parties', { n, cap: fixCap ? ' / ' + fixCap : '' }))}</span>
    <span class="dot"></span>
    <span>${esc(T('tc.clauses', { n: clauseCount(t) }))}</span>
    <span class="dot"></span>
    <span>${esc(T('tc.penalties', { n: t.penalties?.length || 0 }))}</span>
  </div>
  <div class="tcard-names">${
    names.length
      ? names.map((x) => `<em>@${esc(x)}</em>`).join('<i>·</i>')
      : `<em class="ghost">${esc(T('tc.waiting'))}</em>`
  }</div>
  ${
    ctx.mine
      ? `<div class="tcard-foot">${esc(T('tc.role', { role: T(ctx.role === 'creator' ? 'tc.role.creator' : 'tc.role.party') }))} · ${esc(
          T(ctx.signed ? 'tc.signed' : 'tc.unsigned'),
        )}</div>`
      : ''
  }
</a>`);
}

/* ------------------------------ 首页 ------------------------------ */

export function homePage({ user, stats, wall, lang }) {
  const T = makeT(lang);
  const core = K.coreClauses(lang);
  const opt = K.optionalClauses(lang);
  const picked = [core[1], core[2], opt[2], opt[7]].filter(Boolean);
  return html`
<section class="hero">
  <div class="hero-left">
    <div class="stamp-line"><span class="tag">${T('home.tag')}</span></div>
    <h1>${T('site.name')}</h1>
    <p class="hero-sub">${raw(T('home.sub'))}</p>
    <p class="hero-note">${T('home.note')}</p>
    <div class="hero-cta">
      <a class="btn lg" href="${user ? '/app/new' : '/register'}">${T('home.cta1')}</a>
      <a class="btn ghost lg" href="/wall">${T('home.cta2')}</a>
    </div>
    <div class="stats">
      <div><b>${stats.treaties}</b><span>${T('home.stat.treaties')}</span></div>
      <div><b>${stats.signatures}</b><span>${T('home.stat.signatures')}</span></div>
      <div><b>${stats.users}</b><span>${T('home.stat.users')}</span></div>
      <div><b>${stats.views}</b><span>${T('home.stat.views')}</span></div>
    </div>
  </div>
  <div class="hero-right">
    <div class="cert">
      <div class="cert-inner">
        ${badgeSVG(150, 'cert-badge')}
        <div class="cert-en">PACTUM NON DIFFUNDENDI</div>
        <div class="cert-names">${T('home.cert.you')} <i>×</i> ${T('home.cert.other')}</div>
        <div class="cert-line"></div>
        <div class="cert-meta">${T('tc.clauses', { n: core.length + 6 })} · ${T('tc.penalties', { n: 3 })}</div>
        <div class="cert-seal">${T('card.seal.done')}</div>
      </div>
    </div>
  </div>
</section>

<section class="steps">
  <h2 class="sect-h">${T('home.steps.title')}</h2>
  <ol class="steplist">
    <li><i>1</i><b>${T('home.step1.t')}</b><p>${T('home.step1.d')}</p></li>
    <li><i>2</i><b>${T('home.step2.t')}</b><p>${T('home.step2.d')}</p></li>
    <li><i>3</i><b>${T('home.step3.t')}</b><p>${T('home.step3.d')}</p></li>
    <li><i>4</i><b>${T('home.step4.t')}</b><p>${T('home.step4.d')}</p></li>
  </ol>
</section>

<section class="clause-peek">
  <h2 class="sect-h">${T('home.peek.title')} <a class="more" href="/law">${T('home.peek.more')}</a></h2>
  <div class="peek-grid">
    ${picked.map(
      (c) => raw(`
      <div class="peek">
        <div class="peek-no">${esc(c.no || K.addLabel(lang))}</div>
        <h4>${esc(c.title)}</h4>
        <p>${esc(c.text)}</p>
      </div>`),
    )}
  </div>
</section>

<section class="wall-peek">
  <h2 class="sect-h">${T('home.wall.title')} <a class="more" href="/wall">${T('home.wall.more')}</a></h2>
  ${
    wall.length
      ? html`<div class="tgrid">${wall.slice(0, 6).map((x) => treatyCard(x, lang))}</div>`
      : html`<div class="empty">${T('home.wall.empty')}</div>`
  }
</section>

<p class="home-contact">${T('home.contact')} ${raw(`<a href="mailto:vanfer@vanfer.tech">vanfer@vanfer.tech</a>`)}</p>`;
}

/* ------------------------------ 登录 / 注册 ------------------------------ */

export function authPage({ mode, lang }) {
  const T = makeT(lang);
  const isReg = mode === 'register';
  const avatars = ['🕶️', '🐧', '🦊', '🐳', '🍊', '🌵', '📎', '🧊', '🎩', '🕵️', '🐙', '🍄'];
  return html`
<section class="auth">
  <div class="auth-aside">
    <span class="tag">${T('auth.tag')}</span>
    <h2>${isReg ? T('auth.titleReg') : T('auth.titleLogin')}</h2>
    <ul class="aside-list">
      ${[T('auth.li1'), T('auth.li2'), T('auth.li3')].map((li) => raw(`<li>${li}</li>`))}
    </ul>
    ${badgeSVG(110, 'aside-badge')}
  </div>
  <div class="auth-form">
    <h3>${isReg ? T('auth.formReg') : T('auth.formLogin')}</h3>
    <label class="field"><span>${T('auth.username')}</span>
      <input id="f-username" autocomplete="username" placeholder="${T('auth.username.ph')}">
    </label>
    ${isReg
      ? html`<label class="field"><span>${T('auth.nickname')} <em class="hint">${T('auth.nickname.hint')}</em></span>
      <input id="f-nickname" maxlength="16" placeholder="${T('auth.nickname.ph')}">
      <small id="nick-state" class="fieldnote"></small></label>`
      : ''}
    <label class="field"><span>${T('auth.password')}</span>
      <input id="f-password" type="password" autocomplete="${
        isReg ? 'new-password' : 'current-password'
      }" placeholder="${T('auth.password.ph')}">
    </label>
    ${isReg
      ? html`<div class="field"><span>${T('auth.avatar')}</span>
      <div class="avatars">${avatars.map((a, i) =>
        raw(`<button type="button" class="av${i === 0 ? ' on' : ''}" data-av="${a}" aria-label="${a}">${a}</button>`),
      )}</div></div>
      <label class="field"><span>${T('auth.motto')} <em class="hint">${T('auth.motto.hint')}</em></span>
      <input id="f-motto" maxlength="40" placeholder="${T('auth.motto.ph')}">
      </label>`
      : ''}
    <div class="err" id="auth-err" hidden></div>
    <button class="btn lg wide" id="auth-submit">${isReg ? T('auth.submitReg') : T('auth.submitLogin')}</button>
    <p class="switch">${isReg ? raw(T('auth.toLogin')) : raw(T('auth.toReg'))}</p>
  </div>
</section>`;
}

/* ------------------------------ 我的档案 ------------------------------ */

export function appPage({ user, treaties, stats, invited, lang }) {
  const T = makeT(lang);
  return html`
<section class="pagehead">
  <div class="profile">
    <span class="avatar">${user.avatar}</span>
    <div>
      <h2>${user.nickname}</h2>
      <p class="muted">${T('app.uid')} <span class="code">U-${String(user.id).padStart(4, '0')}</span> · ${T('app.since')} ${bjDate(
        user.created_at,
      )}</p>
      ${user.motto ? html`<p class="motto">「${user.motto}」</p>` : ''}
    </div>
  </div>
  <a class="btn lg" href="/app/new">${T('app.new')}</a>
</section>

${invited.length
  ? html`<section class="invites">
      <h3 class="sect-h">${T('app.invites')}</h3>
      <div class="tgrid">${invited.map((x) => treatyCard(x, lang))}</div>
    </section>`
  : ''}

<section>
  <h3 class="sect-h">${T('app.mine')} <span class="count">${treaties.length}</span></h3>
  ${
    treaties.length
      ? html`<div class="tgrid">${treaties.map((x) =>
          treatyCard(x, lang, { mine: true, role: x.role, signed: x.my_status === 'signed' }),
        )}</div>`
      : html`<div class="empty">
        <p>${T('app.empty1')}</p>
        <p class="muted">${T('app.empty2')}</p>
        <a class="btn" href="/app/new">${T('app.emptyCta')}</a>
      </div>`
  }
</section>

<section class="mini-stats">
  <div><b>${stats.treaties}</b><span>${T('app.statTotal')}</span></div>
  <div><b>${stats.signatures}</b><span>${T('app.statSign')}</span></div>
</section>`;
}

/* ------------------------------ 起草页 ------------------------------ */

export function newPage({ user, lang }) {
  const T = makeT(lang);
  const core = K.coreClauses(lang);
  const opt = K.optionalClauses(lang);
  const pens = K.penalties(lang);
  const addLabel = K.addLabel(lang);
  const penLabel = K.penLabel(lang);
  const secr = K.secrecyMap(lang);
  const dur = K.durationMap(lang);
  const settingList = settingsFor(99); // 多人条约可见的设置项
  const nw = (n) => K.numWord(lang, n);

  return html`
<section class="pagehead">
  <div>
    <h2>${T('new.title')}</h2>
    <p class="muted">${T('new.sub')}</p>
  </div>
</section>

<form id="draft-form" class="draft" data-core="8" data-nums="${JSON.stringify(K.numWords(lang))}" data-add-label="${addLabel}" data-pen-label="${penLabel}">
  <div class="draft-main">
    <fieldset class="card">
      <legend>${T('new.legend1')}</legend>
      <label class="field"><span>${T('new.fieldTitle')}</span>
        <input id="d-title" maxlength="60" placeholder="${T('new.fieldTitle.ph')}">
        <small class="fieldnote">${T('new.fieldTitle.note')}</small>
      </label>
      <div class="row2">
        <label class="field"><span>${T('new.secrecy')}</span>
          <select id="d-secrecy">
            ${Object.entries(secr).map(
              ([k, v]) =>
                raw(`<option value="${k}"${k === 'internal' ? ' selected' : ''}>${esc(v.label)} · ${esc(v.desc)}</option>`),
            )}
          </select>
        </label>
        <label class="field"><span>${T('new.duration')}</span>
          <select id="d-duration">
            ${Object.entries(dur).map(
              ([k, v]) => raw(`<option value="${k}"${k === 'forever' ? ' selected' : ''}>${esc(v.label)}</option>`),
            )}
          </select>
        </label>
      </div>
      <div class="row2">
        <div class="field"><span>${T('new.capacity')}</span>
          <div class="segs" id="cap-segs" role="group" aria-label="${T('new.capacity')}">
            <button type="button" class="seg on" data-mode="pair">${T('new.cap.pair')}</button>
            <button type="button" class="seg" data-mode="multi">${T('new.cap.multi')}</button>
          </div>
          <div class="cap-n" id="cap-n" hidden>
            <label class="inline-check">
              <input type="checkbox" id="d-cap-fixed">
              <span>${T('new.cap.fixed')}</span>
            </label>
            <span class="cap-num" id="cap-num" hidden>
              <input id="d-capacity-n" type="number" min="3" max="99" step="1" value="5" inputmode="numeric" aria-label="${T('new.cap.n')}">
              <span class="hint">${T('new.cap.range')}</span>
            </span>
          </div>
          <input type="hidden" id="d-capacity" value="2">
        </div>
        <label class="field"><span>${T('new.visibility')}</span>
          <select id="d-visibility">
            <option value="public">${T('new.vis.public')}</option>
            <option value="private">${T('new.vis.private')}</option>
          </select>
        </label>
      </div>
      <p class="sect-note cap-note" id="cap-note"></p>
      <div class="setblock">
        <div class="setblock-h">${T('new.set.title')}</div>
        ${settingList.map(
          (s) =>
            raw(`<label class="switchline" data-scope="${s.scope}">
          <input type="checkbox" class="set-toggle" data-key="${s.key}" checked>
          <span><b>${esc(T(s.key === 'openJoin' ? 'new.set.alwaysJoin' : 'new.set.autoApprove'))}</b>
          <em>${esc(T(s.key === 'openJoin' ? 'new.set.alwaysJoin.desc' : 'new.set.autoApprove.desc'))}</em></span>
        </label>`),
        )}
      </div>
    </fieldset>

    <fieldset class="card">
      <legend>${T('new.legend2')}</legend>
      <p class="sect-note">${T('new.core.note')}</p>
      <div class="clause-list locked" id="core-list">
        ${core.map(
          (c) => raw(`
          <div class="clause on fixed" data-scope="${K.scopeOf(c.id)}">
            <div class="clause-h"><b>${esc(c.no)} · ${esc(c.title)}</b><span class="lock">${esc(T('new.locked'))}</span></div>
            <p>${esc(c.text)}</p>
            ${c.text2 ? `<p class="clause-p2">${esc(c.text2)}</p>` : ''}
          </div>`),
        )}
      </div>
      <p class="sect-note">${T('new.opt.note')}</p>
      <div class="clause-list" id="opt-list">
        ${opt.map(
          (c, i) => raw(`
          <label class="clause pick${i < 6 ? ' on' : ''}" data-scope="${K.scopeOf(c.id)}">
            <div class="clause-h">
              <b><input type="checkbox" class="opt-clause" value="${c.id}"${i < 6 ? ' checked' : ''}> <span class="cno">${esc(
                addLabel,
              )} ${esc(nw(i + 1))}</span> · ${esc(c.title)}</b>
            </div>
            <p>${esc(c.text)}</p>
          </label>`),
        )}
      </div>
      <label class="field"><span>${T('new.extraClauses')} <em class="hint">${T('new.extraClauses.hint')}</em></span>
        <textarea id="d-extra-clauses" rows="3" placeholder="${T('new.extraClauses.ph')}"></textarea>
      </label>
    </fieldset>

    <fieldset class="card">
      <legend>${T('new.legend3')}</legend>
      <p class="sect-note">${T('new.pen.note')}</p>
      <div class="clause-list" id="pen-list">
        ${pens.map(
          (p, i) => raw(`
          <label class="clause pick${i < 3 ? ' on' : ''}" data-scope="${K.scopeOf(p.id)}">
            <div class="clause-h">
              <b><input type="checkbox" class="opt-penalty" value="${p.id}"${i < 3 ? ' checked' : ''}> <span class="cno">${esc(
                penLabel,
              )} ${esc(nw(i + 1))}</span> · ${esc(p.title)}</b>
            </div>
            <p>${esc(p.text)}</p>
            ${
              p.params
                ? `<div class="params">${p.params
                    .map(
                      (pa) =>
                        `<label><span>${esc(pa.label)}</span><input type="number" data-pid="${p.id}" data-key="${
                          pa.key
                        }" value="${esc(pa.default)}" min="1"></label>`,
                    )
                    .join('')}</div>`
                : ''
            }
          </label>`),
        )}
      </div>
      <label class="field"><span>${T('new.extraPenalties')} <em class="hint">${T('new.extraClauses.hint')}</em></span>
        <textarea id="d-extra-penalties" rows="3" placeholder="${T('new.extraPenalties.ph')}"></textarea>
      </label>
    </fieldset>

    <fieldset class="card">
      <legend>${T('new.legend4')}</legend>
      <label class="field"><span>${T('new.pledge')} <em class="hint">${T('new.pledge.hint')}</em></span>
        <input id="d-pledge" maxlength="80" placeholder="${T('new.pledge.ph')}">
      </label>
      <div class="err" id="draft-err" hidden></div>
      <button class="btn lg wide" type="submit" id="draft-submit">${T('new.submit')}</button>
    </fieldset>
  </div>

  <aside class="draft-side">
    <div class="preview">
      <div class="preview-label">${T('new.preview')}</div>
      <div class="cert small">
        <div class="cert-inner">
          ${badgeSVG(96, 'cert-badge')}
          <div class="cert-en">PACTUM NON DIFFUNDENDI</div>
          <div class="cert-title" id="p-title">${T('new.previewDefaultTitle')}</div>
          <div class="cert-names">@${user.nickname} <i>×</i> <span class="ghost">${T('new.previewWaiting')}</span></div>
          <div class="cert-line"></div>
          <div class="cert-meta" id="p-meta"></div>
          <div class="cert-seal">${T('new.previewDraft')}</div>
        </div>
      </div>
      <ul class="preview-list" id="p-list"></ul>
    </div>
  </aside>
</form>`;
}
export function treatyPage({ treaty: t, events, user, myParty, extra, lang }) {
  const T = makeT(lang);
  const my = myParty;
  const isMember = !!my && (my.status === 'joined' || my.status === 'signed');
  const isSigned = !!my && my.status === 'signed';
  const isPending = !!my && my.status === 'pending';
  const isCreator = !!user && t.creator_id === user.id;
  const canSign = isMember && my.status === 'joined' && t.status !== 'ended';

  const sealedNow = !['draft', 'recruiting'].includes(t.status);
  // 只要还没到人数上限就还能申请（atCap 已把排队中的申请算进去）
  const roomForMore = !t.atCap;
  const joinBlockedBySettings = sealedNow && (!t.settings.openJoin || t.pair);
  const canJoin =
    !!user && !isMember && !isPending && t.status !== 'ended' && roomForMore && !joinBlockedBySettings;
  const joinNeedVote = !t.settings.autoApprove;

  const joinReason = (() => {
    if (t.status === 'ended') return T('tp.join.closed');
    if (!roomForMore) return t.pair ? T('tp.setting.pairLocked') : T('tp.join.full');
    if (t.pair && sealedNow) return T('tp.setting.pairLocked');
    if (sealedNow && !t.settings.openJoin) return T('tp.join.closed');
    return '';
  })();

  const sec = K.secrecyMap(lang)[t.secrecy] || K.secrecyMap(lang).internal;
  const dur = K.durationMap(lang)[t.duration] || K.durationMap(lang).forever;
  const sealKey = ['draft', 'recruiting', 'active', 'disputed', 'ended'].includes(t.status) ? t.status : 'draft';
  const voters = t.voters || [];

  return html`
<section class="treaty-head card">
  <div class="th-left">
    <div class="th-tags">
      <span class="code big">${t.code}</span>
      ${statusChip(lang, t.status)}
      ${secrecyChip(lang, t.secrecy)}
      ${raw(
        `<span class="chip ${t.pair ? 'tone-info' : 'tone-warn'}">${esc(T(t.pair ? 'new.cap.pair' : 'new.cap.multi'))}</span>`,
      )}
      ${t.visibility === 'private' ? raw(`<span class="chip tone-muted">${esc(T('tp.private'))}</span>`) : ''}
    </div>
    <h1 class="t-title">${t.title}</h1>
    <p class="muted">${T('tp.meta', {
      secrecy: sec.label,
      duration: dur.label,
      capacity: T('tp.capacityN', { n: t.memberCap }),
      n: t.signedCount,
    })}</p>
    <div class="finger">
      <span>${T('tp.finger')}</span><code>${extra.fingerprint}</code>
      <span class="dot"></span><span>${T('tp.views', { n: t.views })}</span>
      ${
        !t.pair && roomForMore
          ? raw(
              `<span class="dot"></span><span class="chip tone-info">${esc(
                t.openSlots === null ? T('tp.cap.open') : T('card.label.inviteBig2', { n: t.openSlots }),
              )}</span>`,
            )
          : ''
      }
    </div>
  </div>
  <div class="th-right">
    <div class="seal-big ${t.status}">${T('tp.seal.' + sealKey)}</div>
  </div>
</section>

${
  isPending
    ? html`<section class="card notice-card">
      <div class="notice-row">
        <span class="chip tone-warn">${T('tp.join.pending')}</span>
      </div>
      <p class="muted tiny">${T('tp.join.waiting', {
        a: (t.voteMap[user.id] || []).length,
        b: voters.length,
      })}</p>
    </section>`
    : ''
}

<section class="card">
  <h3 class="sect-h">${T('tp.parties')}</h3>
  <p class="muted tiny">${T('tp.count', { n: t.partyCount, cap: t.memberCap })}</p>
  <div class="party-grid">
    ${t.parties.map((p) =>
      raw(`<div class="party ${p.status}">
        <span class="s-av">${esc(p.avatar)}</span>
        <b>${esc(t.secrecy === 'top' && p.status !== 'signed' ? T('ev.anonymous') : '@' + p.nickname)}</b>
        <span class="s-role">${esc(p.role === 'creator' ? T('tp.role.creator') : T('tp.role.party'))}</span>
        <span class="s-state">${
          p.status === 'signed' ? esc(T('tp.state.signed', { date: bjDate(p.signed_at) })) : esc(T('tp.state.unsigned'))
        }</span>
      </div>`),
    )}
    ${(t.pending || []).map(
      (p) => raw(`<div class="party pending">
        <span class="s-av">${esc(p.avatar)}</span>
        <b>@${esc(p.nickname)}</b>
        <span class="s-role">${esc(T('tp.role.party'))}</span>
        <span class="s-state">${esc(T('tp.join.pending'))}</span>
      </div>`),
    )}
  </div>
  ${t.exited.length
    ? html`<p class="muted tiny">${T('tp.exitedList', { list: t.exited.map((p) => '@' + p.nickname).join(' / ') })}</p>`
    : ''}
</section>

${
  isSigned && (t.pending || []).length
    ? html`<section class="card">
      <h3 class="sect-h">${T('tp.pendingTitle')}</h3>
      ${t.pending.map((p) => {
        const approved = (t.voteMap[p.user_id] || []).length;
        const voted = (t.myVotes || []).includes(p.user_id);
        return raw(`
        <div class="penalty apply-item">
          <div class="clause-h">
            <b>@${esc(p.nickname)}</b>
            <span class="chip tone-warn">${esc(T('tp.join.waiting', { a: approved, b: voters.length }))}</span>
          </div>
          <p class="tiny muted">${esc(T('tp.join.needAll', { n: voters.length }))}</p>
          ${
            voted
              ? `<p class="tiny voted-note">${esc(T('tp.join.voted'))}</p>`
              : `<div class="action-row">
                  <button class="btn" data-action="vote" data-code="${t.code}" data-uid="${p.user_id}" data-approve="1">${T(
                    'tp.approveJoin',
                  )}</button>
                  <button class="btn ghost" data-action="vote" data-code="${t.code}" data-uid="${p.user_id}" data-approve="0">${esc(
                    T('tp.rejectJoin'),
                  )}</button>
                </div>`
          }
        </div>`);
      })}
    </section>`
    : ''
}

${
  !isMember && !isPending
    ? html`<section class="card join-card">
      ${
        canJoin
          ? html`<div class="join-row">
              <div>
                <h3 class="sect-h">${T('tp.act.join')}</h3>
                <p class="muted tiny">${joinNeedVote ? T('tp.join.needAll', { n: voters.length }) : T('tp.join.auto')}</p>
              </div>
              <button class="btn lg" data-action="join" data-code="${t.code}">${T('tp.join.request')}</button>
            </div>`
          : html`<p class="muted tiny">${joinReason}</p>`
      }
    </section>`
    : ''
}

<section class="card">
  <h3 class="sect-h">${T('tp.body')}</h3>
  <div class="preamble"><p>${T('tp.preamble')}</p></div>
  <div class="clause-list locked">
    ${t.clauses
      .map((id) => K.findClause(lang, id))
      .filter(Boolean)
      .map(
        (c) => raw(`
        <div class="clause on fixed">
          <div class="clause-h"><b>${esc(c.no)} · ${esc(c.title)}</b></div>
          <p>${esc(c.text)}</p>
          ${c.text2 ? `<p class="clause-p2">${esc(c.text2)}</p>` : ''}
        </div>`),
      )}
  </div>
  ${
    t.optional.length
      ? html`<h4 class="sub-h">${T('tp.optional')}</h4>
      <div class="clause-list locked">
        ${t.optional
          .map((id) => K.findClause(lang, id))
          .filter(Boolean)
          .map(
            (c) => raw(`
            <div class="clause on fixed">
              <div class="clause-h"><b>${esc(c.title)}</b></div>
              <p>${esc(c.text)}</p>
            </div>`),
          )}
      </div>`
      : ''
  }
  ${
    t.extra_clauses.length
      ? html`<h4 class="sub-h">${T('tp.extra')}</h4>
      <div class="clause-list locked">
        ${t.extra_clauses.map(
          (c, i) =>
            raw(`<div class="clause on fixed"><div class="clause-h"><b>${esc(T('sign.custom'))} ${i + 1}</b></div><p>${esc(
              c.text,
            )}</p></div>`),
        )}
      </div>`
      : ''
  }
  <h4 class="sub-h">${T('tp.penalties')}</h4>
  <div class="penalty-list">
    ${
      t.penalties.length
        ? t.penalties.map((p, i) => raw(penaltyHTML(lang, p, i)))
        : raw(`<p class="muted tiny">${esc(T('tp.noPenalties'))}</p>`)
    }
  </div>
  ${t.pledge ? html`<blockquote class="pledge">${t.pledge}</blockquote>` : ''}
  <p class="tiny muted">${t.sealed_at ? T('tp.sealed', { date: sealDate(lang, t.sealed_at) }) : T('tp.unsealed')}</p>
</section>

${
  isMember && isSigned && my.optional.length !== t.optional.length
    ? html`<section class="card">
      <h3 class="sect-h">${T('tp.reserve.title')}</h3>
      <p class="muted tiny">${T('tp.reserve.note')}</p>
      <div class="clause-list locked">
        ${t.optional
          .filter((id) => !my.optional.includes(id))
          .map((id) => K.findClause(lang, id))
          .filter(Boolean)
          .map(
            (c) =>
              raw(`<div class="clause reserve"><div class="clause-h"><b>${esc(c.title)}</b><span class="chip tone-warn">${esc(
                T('tp.reserve.chip'),
              )}</span></div><p>${esc(c.text)}</p></div>`),
          )}
      </div>
    </section>`
    : ''
}

${
  extra.canCheckin
    ? html`<section class="card checkin-card">
      <div>
        <h3 class="sect-h">${T('tp.checkin.title')}</h3>
        <p class="muted">${T('tp.checkin.note', { n: extra.daysAlive + 1 })}</p>
      </div>
      <button class="btn lg" data-action="checkin" data-code="${t.code}">${T('tp.checkin.btn')}</button>
    </section>`
    : ''
}

${
  extra.charges && extra.charges.length
    ? html`<section class="card">
      <h3 class="sect-h">${T('tp.charges.title')}</h3>
      ${extra.charges.map(
        (ev) => raw(`
        <div class="penalty charge-item">
          <div class="clause-h"><b>${esc(
            T('tp.charges.by', { nick: '@' + (ev.actor_nick || T('ev.someone')) }),
          )}</b><span class="chip tone-danger">${esc(T('tp.charges.chip'))}</span></div>
          <p>${esc(ev.detail)}</p>
          ${ev.demand ? `<p class="p-params">${esc(T('tp.charges.demand', { text: ev.demand }))}</p>` : ''}
          <div class="action-row">
            <button class="btn" data-action="respond" data-code="${t.code}" data-eid="${ev.id}" data-guilty="1">${T(
              'tp.charges.admit',
            )}</button>
            <button class="btn ghost" data-action="respond" data-code="${t.code}" data-eid="${ev.id}" data-guilty="0">${T(
              'tp.charges.defend',
            )}</button>
          </div>
        </div>`),
      )}
    </section>`
    : ''
}

${
  isCreator && t.status !== 'ended'
    ? html`<section class="card">
      <h3 class="sect-h">${T('tp.setting.title')}</h3>
      <p class="muted tiny">${T('tp.setting.note')}</p>
      ${
        t.pair
          ? html`<p class="muted tiny">${T('tp.setting.pairLocked')}</p>`
          : html`<div class="setblock">
              ${settingsFor(t.capacity).map(
                (s) =>
                  raw(`<label class="switchline">
                <input type="checkbox" class="set-toggle" data-key="${s.key}"${
                    t.settings[s.key] ? ' checked' : ''
                  }>
                <span><b>${esc(T(s.key === 'openJoin' ? 'tp.setting.openJoin' : 'tp.setting.autoApprove'))}</b>
                <em>${esc(T(s.key === 'openJoin' ? 'tp.setting.openJoin.desc' : 'tp.setting.autoApprove.desc'))}</em></span>
              </label>`),
              )}
            </div>
            <button class="btn" id="save-settings" data-code="${t.code}">${T('tp.setting.save')}</button>`
      }
    </section>`
    : ''
}

<section class="card">
  <h3 class="sect-h">${T('tp.timeline')}</h3>
  <ol class="timeline">${events.map((e) => raw(eventHTML(lang, e)))}</ol>
</section>

<section class="treaty-actions card">
  <h3 class="sect-h">${T('tp.actions')}</h3>
  <div class="action-row">
    ${canSign ? raw(`<a class="btn lg" href="/t/${t.code}/sign">${esc(T('tp.act.sign'))}</a>`) : ''}
    ${
      isCreator && t.status === 'recruiting' && t.signedCount >= 2
        ? raw(`<button class="btn lg" data-action="seal" data-code="${t.code}">${esc(T('tp.act.seal'))}</button>`)
        : ''
    }
    ${isMember ? raw(`<a class="btn" href="/t/${t.code}/card">${esc(T('tp.act.card'))}</a>`) : ''}
    ${isMember ? raw(`<button class="btn" data-action="copy-link" data-link="${extra.url}">${esc(T('tp.act.copyLink'))}</button>`) : ''}
    ${
      isSigned && t.status !== 'ended' && t.parties.length > 1
        ? raw(`<button class="btn danger" data-action="charge" data-code="${t.code}">${esc(T('tp.act.charge'))}</button>`)
        : ''
    }
    ${
      isMember && t.status !== 'ended'
        ? raw(`<button class="btn danger ghost" data-action="exit" data-code="${t.code}">${esc(T('tp.act.exit'))}</button>`)
        : ''
    }
    ${!user ? raw(`<a class="btn lg" href="/login?next=${encodeURIComponent('/t/' + t.code)}">${esc(T('tp.act.login'))}</a>`) : ''}
  </div>
  <div class="sharebox">
    <span class="tiny muted">${T('tp.share')}</span>
    <span class="sharetext" id="share-text">${extra.shareText}</span>
    <button class="btn ghost sm" data-action="copy-text" data-text="${extra.shareText}">${T('tp.copy')}</button>
    <div class="copyrow"><input id="invite-url" readonly value="${extra.url}"><button class="btn ghost sm" data-action="copy-input">${T(
      'tp.copy',
    )}</button></div>
  </div>
</section>`;
}
function penaltyHTML(lang, p, i = 0) {
  const T = makeT(lang);
  if (p.custom) {
    return `<div class="penalty custom"><div class="clause-h"><b>${esc(T('sign.custom'))} ${i + 1}</b><span class="chip tone-muted">${esc(
      T('sign.custom'),
    )}</span></div><p>${esc(p.text)}</p></div>`;
  }
  const def = K.findPenalty(lang, p.id);
  if (!def) return '';
  const params =
    p.params && Object.keys(p.params).length
      ? `<span class="p-params">（${Object.values(p.params)
          .map((v) => esc(v))
          .join(' / ')}）</span>`
      : '';
  return `<div class="penalty"><div class="clause-h"><b>${esc(def.title)}</b></div><p>${esc(def.text)}${params}</p></div>`;
}

const EVENT_KEY = {
  created: 'ev.created',
  joined: 'ev.joined',
  requested: 'ev.requested',
  voted: 'ev.voted',
  settings: 'ev.settings',
  signed: 'ev.signed',
  sealed: 'ev.sealed',
  checkin: 'ev.checkin',
  charge: 'ev.charge',
  respond: 'ev.respond',
  exit: 'ev.exit',
  ended: 'ev.ended',
  card: 'ev.card',
};
function eventHTML(lang, e) {
  const T = makeT(lang);
  let payload = {};
  try {
    payload = JSON.parse(e.payload || '{}');
  } catch {
    payload = {};
  }
  const who = e.actor_nick ? '@' + e.actor_nick : T('ev.someone');
  const key = EVENT_KEY[e.type];
  const text = key ? T(key, { nick: who, target: '@' + (e.target_nick || T('ev.someone')) }) : e.type;
  const detail = payload.detail || payload.reason || payload.reply || '';
  return `<li class="ev ev-${e.type}">
    <span class="ev-dot"></span>
    <div class="ev-body">
      <div class="ev-txt">${esc(text)}</div>
      ${detail ? `<div class="ev-detail">${esc(detail)}</div>` : ''}
      ${payload.demand ? `<div class="ev-detail">${esc(T('tp.charges.demand', { text: payload.demand }))}</div>` : ''}
      <div class="ev-time">${bjDateTime(e.created_at)}</div>
    </div>
  </li>`;
}

/* ------------------------------ 签署仪式 ------------------------------ */

export function signPage({ treaty: t, user, lang }) {
  const T = makeT(lang);
  const core = K.coreClauses(lang);
  const pens = t.penalties.map((p) => (p.custom ? p : { ...p, def: K.findPenalty(lang, p.id) })).filter((p) => p.custom || p.def);
  return html`
<section class="sign-head">
  <div class="stamp-line"><span class="tag">${T('sign.tag')}</span></div>
  <h1>${t.title}</h1>
  <p class="muted">${T('sign.code')} <span class="code">${t.code}</span> · ${T('sign.signer')} <b>@${user.nickname}</b></p>
  <p class="sign-tip">${T('sign.tip')}</p>
</section>

<form id="sign-form" data-code="${t.code}">
  <fieldset class="card">
    <legend>${T('sign.legend1')}</legend>
    <p class="sect-note">${T('sign.legend1.note')}</p>
    <div class="clause-list">
      ${core.map(
        (c) => raw(`
        <label class="clause pick sign-clause">
          <div class="clause-h">
            <b><input type="checkbox" class="sign-core" value="${c.id}"> ${esc(c.no)} · ${esc(c.title)}</b>
          </div>
          <p>${esc(c.text)}</p>
          ${c.text2 ? `<p class="clause-p2">${esc(c.text2)}</p>` : ''}
        </label>`),
      )}
    </div>
    <button type="button" class="btn ghost sm" id="check-all">${T('sign.checkAll')}</button>
  </fieldset>

  <fieldset class="card">
    <legend>${T('sign.legend2')}</legend>
    <p class="sect-note">${T('sign.legend2.note')}</p>
    <div class="clause-list">
      ${t.optional
        .map((id) => K.findClause(lang, id))
        .filter(Boolean)
        .map(
          (c) => raw(`
        <label class="clause pick on">
          <div class="clause-h"><b><input type="checkbox" class="sign-opt" value="${c.id}" checked> ${esc(c.title)}</b></div>
          <p>${esc(c.text)}</p>
        </label>`),
        )}
    </div>
    ${
      t.extra_clauses.length
        ? html`<h4 class="sub-h">${T('sign.extra')}</h4>
        <div class="clause-list locked">
          ${t.extra_clauses.map(
            (c, i) =>
              raw(`<div class="clause on fixed"><div class="clause-h"><b>${esc(T('sign.custom'))} ${i + 1}</b></div><p>${esc(
                c.text,
              )}</p></div>`),
          )}
        </div>`
        : ''
    }
    <label class="field"><span>${T('sign.myExtra')} <em class="hint">${T('sign.myExtra.hint')}</em></span>
      <textarea id="s-extra" rows="2" placeholder="${T('sign.myExtra.ph')}"></textarea>
    </label>
  </fieldset>

  <fieldset class="card">
    <legend>${T('sign.legend3')}</legend>
    <p class="sect-note">${T('sign.legend3.note')}</p>
    <div class="clause-list">
      ${pens.map((p, i) => raw(penaltyPick(lang, p, i)))}
    </div>
    <label class="field"><span>${T('sign.myPenalty')} <em class="hint">${T('sign.myExtra.hint')}</em></span>
      <textarea id="s-penalty" rows="2" placeholder="${T('sign.myPenalty.ph')}"></textarea>
    </label>
  </fieldset>

  <fieldset class="card">
    <legend>${T('sign.legend4')}</legend>
    <label class="field"><span>${T('sign.reservation')} <em class="hint">${T('sign.reservation.hint')}</em></span>
      <input id="s-reservation" maxlength="60" placeholder="${T('sign.reservation.ph')}">
    </label>
    <label class="field"><span>${T('sign.signature')}</span>
      <input id="s-signature" maxlength="20" value="${user.nickname}">
    </label>
    <label class="field"><span>${T('sign.line')} <em class="hint">${T('sign.line.hint')}</em></span>
      <input id="s-line" maxlength="50" placeholder="${T('sign.line.ph')}">
    </label>
    <div class="err" id="sign-err" hidden></div>
    <button class="btn lg wide" type="submit" id="sign-submit">${T('sign.submit')}</button>
    <p class="tiny muted center">${T('sign.footnote')}</p>
  </fieldset>
</form>`;
}

function penaltyPick(lang, p, i = 0) {
  const T = makeT(lang);
  if (p.custom) {
    return `<label class="clause pick on"><div class="clause-h"><b><input type="checkbox" class="sign-pen" value="${esc(
      p.id,
    )}" checked> ${esc(T('sign.custom'))} ${i + 1}</b><span class="chip tone-muted">${esc(
      T('sign.custom'),
    )}</span></div><p>${esc(p.text)}</p></label>`;
  }
  if (!p.def) return '';
  const amount = p.params && p.params.amount ? `（${esc(p.params.amount)}）` : '';
  return `<label class="clause pick on"><div class="clause-h"><b><input type="checkbox" class="sign-pen" value="${esc(
    p.id,
  )}" checked> ${esc(p.def.title)}</b></div><p>${esc(p.def.text)}${amount}</p></label>`;
}

/* ------------------------------ 卡片工坊 ------------------------------ */

const CARD_LABEL_KEYS = [
  'card.seal.done',
  'card.seal.wait',
  'card.seal.case',
  'card.seal.ring',
  'card.seal.ring.case',
  'card.label.alivePre',
  'card.label.aliveUnit',
  'card.label.aliveSub',
  'card.label.inviteDate',
  'card.label.inviteBig',
  'card.label.inviteBig2',
  'card.label.inviteBig3',
  'card.label.sealedDate',
  'card.label.partiesCount',
  'card.label.statClauses',
  'card.label.statPenalties',
  'card.label.statSecrecy',
  'card.label.scan',
  'card.label.legal',
  'card.label.madeAt',
  'card.label.wanted',
  'card.label.violate',
  'card.label.bounty',
  'card.label.filedAt',
  'card.label.scanWanted',
  'card.wanted.crime.default',
  'card.wanted.bounty.default',
  'new.previewWaiting',
  'share.caption.sealed',
  'share.caption.open',
  'share.caption.openAny',
  'share.caption.alive',
  'share.caption.wanted',
];

const CARD_JS_KEYS = [
  'js.card.filename',
  'js.card.uploaded',
  'js.card.uploading',
  'js.card.downloaded',
  'js.err.upload',
  'js.toast.copied',
  'js.toast.copyFail',
  'js.err.failed',
];

export function cardPage({ treaty: t, user, lang }) {
  const T = makeT(lang);
  const kinds = ['treaty', 'alive', 'invite', 'wanted'];
  // openSlots 为 null 表示没设固定人数（卡片上就不显示「还差 N 位」）
  const openSlots = t.fixedCap ? Math.max(0, t.fixedCap - t.partyCount) : null;
  const labels = {};
  for (const k of CARD_LABEL_KEYS) labels[k] = T(k);

  const cardData = {
    code: t.code,
    lang,
    title: t.title,
    secrecy: (K.secrecyMap(lang)[t.secrecy] || K.secrecyMap(lang).internal).label,
    parties: t.parties.map((p) => ({ nickname: p.nickname, avatar: p.avatar, role: p.role })),
    clauseCount: clauseCount(t),
    penaltyCount: t.penalties.length,
    sealedAt: t.sealed_at || t.created_at,
    daysAlive: daysBetween(t.sealed_at || t.created_at, Date.now()),
    status: t.status,
    capacity: t.memberCap,
    fixedCap: t.fixedCap,
    signedCount: t.signedCount,
    partyCount: t.partyCount,
    openSlots,
    fingerprint: t.fp || '',
    labels,
    js: Object.fromEntries(CARD_JS_KEYS.map((k) => [k.slice(3), T(k)])),
  };

  return html`
<section class="pagehead">
  <div>
    <h2>${T('card.title')}</h2>
    <p class="muted">${T('card.sub')}</p>
  </div>
  <a class="btn ghost" href="/t/${t.code}">${T('card.back')}</a>
</section>

<div class="workshop">
  <aside class="ws-side">
    <div class="card">
      <h4>${T('card.pick')}</h4>
      <div class="kind-picker" id="kind-picker">
        ${kinds.map(
          (k, i) => raw(`<button type="button" class="kind${i === 0 ? ' on' : ''}" data-kind="${k}">${esc(T('card.kind.' + k))}</button>`),
        )}
      </div>
      <p class="tiny muted" id="kind-desc">${T('card.kindDesc.treaty')}</p>
      <script type="application/json" id="kind-descs">${raw(
        JSON.stringify(Object.fromEntries(kinds.map((k) => [k, T('card.kindDesc.' + k)]))).replace(/</g, '\\u003c'),
      )}</script>
    </div>
    <div class="card">
      <h4>${T('card.content')}</h4>
      <ul class="kv">
        <li><span>${T('card.kv.code')}</span><b>${t.code}</b></li>
        <li><span>${T('card.kv.parties')}</span><b>${t.parties.map((p) => '@' + p.nickname).join(' × ')}</b></li>
        <li><span>${T('card.kv.clauses')}</span><b>${clauseCount(t)}</b></li>
        <li><span>${T('card.kv.penalties')}</span><b>${t.penalties.length}</b></li>
        <li><span>${T('card.kv.signatures')}</span><b>${t.signedCount}${t.fixedCap ? ' / ' + t.fixedCap : ''}</b></li>
        <li><span>${T('card.kv.days')}</span><b>${daysBetween(t.sealed_at, Date.now())}</b></li>
      </ul>
    </div>
    <div class="card" id="wanted-box">
      <h4>${T('card.wanted')}</h4>
      <label class="field"><span>${T('card.wanted.target')}</span>
        <select id="wanted-target">
          ${t.parties.map((p) => raw(`<option value="${esc(p.nickname)}">@${esc(p.nickname)}</option>`))}
        </select>
      </label>
      <label class="field"><span>${T('card.wanted.crime')}</span>
        <input id="wanted-crime" maxlength="30" value="${T('card.wanted.crime.default')}">
      </label>
      <label class="field"><span>${T('card.wanted.bounty')}</span>
        <input id="wanted-bounty" maxlength="20" value="${T('card.wanted.bounty.default')}">
      </label>
    </div>
  </aside>

  <div class="ws-main">
    <div class="canvas-wrap">
      <canvas id="card-canvas" width="1080" height="1350"></canvas>
      <div class="canvas-hint" id="canvas-hint">${T('card.drawing')}</div>
    </div>
    <div class="ws-actions">
      <button class="btn lg" id="btn-publish">${T('card.publish')}</button>
      <button class="btn" id="btn-download">${T('card.download')}</button>
      <button class="btn ghost" id="btn-copy-text">${T('card.copyText')}</button>
    </div>
    <div class="card" id="publish-result" hidden>
      <h4>${T('card.result.title')}</h4>
      <p class="tiny muted">${T('card.result.note')}</p>
      <div class="copyrow"><input id="share-url" readonly><button class="btn sm" data-action="copy-input">${T('tp.copy')}</button></div>
      <p class="tiny muted">${T('card.result.copy')}</p>
      <div class="copyrow"><input id="share-copy" readonly><button class="btn sm" data-action="copy-input">${T('tp.copy')}</button></div>
    </div>
  </div>
</div>

<script type="application/json" id="card-data">${raw(JSON.stringify(cardData).replace(/</g, '\\u003c'))}</script>
<script src="/vendor/qrcode.js"></script>
<script type="module" src="/js/card.js?v=9"></script>`;
}

/* ------------------------------ 公示墙 ------------------------------ */

export function wallPage({ rows, lang }) {
  const T = makeT(lang);
  return html`
<section class="pagehead">
  <div>
    <h2>${T('wall.title')}</h2>
    <p class="muted">${T('wall.sub')}</p>
  </div>
</section>
${
  rows.length
    ? html`<div class="tgrid">${rows.map((x) => raw(wallItem(lang, x)))}</div>`
    : html`<div class="empty">${T('wall.empty')}<br><a class="btn" href="/app/new">${T('wall.emptyCta')}</a></div>`
}`;
}

function wallItem(lang, t) {
  const T = makeT(lang);
  const names = String(t.names || '')
    .split('|||')
    .filter(Boolean)
    .map((n) => '@' + n);
  return `<a class="tcard wall" href="/t/${esc(t.code)}">
    <div class="tcard-top"><span class="code">${esc(t.code)}</span>${statusChip(lang, t.status).value}${secrecyChip(
      lang,
      t.secrecy,
    ).value}</div>
    <h3>${esc(t.title)}</h3>
    <div class="tcard-names">${
      names.length
        ? names.map((n) => `<em>${esc(n)}</em>`).join('<i>×</i>')
        : `<em class="ghost">${esc(T('tc.waiting'))}</em>`
    }</div>
    <div class="tcard-meta"><span>${esc(T('tc.alive', { n: daysBetween(t.sealed_at || t.created_at, Date.now()) }))}</span><span class="dot"></span><span>${esc(
      T('tc.views', { n: t.views }),
    )}</span></div>
  </a>`;
}

/* ------------------------------ 条款范本 ------------------------------ */

export function lawPage({ lang }) {
  const T = makeT(lang);
  const core = K.coreClauses(lang);
  const opt = K.optionalClauses(lang);
  const pens = K.penalties(lang);
  const addLabel = K.addLabel(lang);
  const penLabel = K.penLabel(lang);
  const scopeChip = (id) => {
    const s = K.scopeOf(id);
    if (s === 'pair') return raw(`<span class="chip tone-info">${esc(T('law.scope.pair'))}</span>`);
    if (s === 'multi') return raw(`<span class="chip tone-warn">${esc(T('law.scope.multi'))}</span>`);
    return raw(`<span class="chip tone-muted">${esc(T('law.scope.both'))}</span>`);
  };
  return html`
<section class="pagehead">
  <div>
    <h2>${T('law.title')}</h2>
    <p class="muted">${T('law.sub')}</p>
  </div>
</section>

<section class="card">
  <h3 class="sect-h">${T('law.core')} <span class="count">${core.length}</span> <em class="hint">${T('law.core.note')}</em></h3>
  <div class="clause-list locked">
    ${core.map(
      (c) =>
        raw(`<div class="clause on fixed"><div class="clause-h"><b>${esc(c.no)} · ${esc(c.title)}</b>${scopeChip(c.id).value}</div><p>${esc(
          c.text,
        )}</p>${c.text2 ? `<p class="clause-p2">${esc(c.text2)}</p>` : ''}</div>`),
    )}
  </div>
</section>

<section class="card">
  <h3 class="sect-h">${T('law.optional')} <span class="count">${opt.length}</span> <em class="hint">${T('law.optional.note')}</em></h3>
  <div class="clause-list">
    ${opt.map(
      (c, i) =>
        raw(`<div class="clause"><div class="clause-h"><b>${esc(addLabel)} ${esc(K.numWord(lang, i + 1))} · ${esc(
          c.title,
        )}</b>${scopeChip(c.id).value}</div><p>${esc(c.text)}</p></div>`),
    )}
  </div>
</section>

<section class="card">
  <h3 class="sect-h">${T('law.penalties')} <span class="count">${pens.length}</span> <em class="hint">${T('law.penalties.note')}</em></h3>
  <div class="penalty-list">
    ${pens.map(
      (p, i) =>
        raw(`<div class="penalty"><div class="clause-h"><b>${esc(penLabel)} ${esc(K.numWord(lang, i + 1))} · ${esc(
          p.title,
        )}</b>${scopeChip(p.id).value}</div><p>${esc(p.text)}</p></div>`),
    )}
  </div>
  <p class="tiny muted scope-legend">${T('law.scope')}：${esc(T('law.scope.both'))} · ${esc(T('law.scope.pair'))} · ${esc(
    T('law.scope.multi'),
  )}</p>
</section>

<section class="card notice">
  <h3>${T('law.last')}</h3>
  <p>${T('law.lastP1')}</p>
  <p class="muted">${T('law.lastP2')}</p>
</section>`;
}
export function sharePage({ treaty: t, lang, ogImage }) {
  const T = makeT(lang);
  const names = t.parties.map((p) => '@' + p.nickname);
  return html`
<section class="share-land">
  <div class="stamp-line"><span class="tag">${T('share.tag')}</span></div>
  <h1>${t.title}</h1>
  <p class="share-names">${
    names.length ? names.map((n) => `<b>${esc(n)}</b>`).join('<i class="x">×</i>') : esc(T('tc.waiting'))
  }</p>
  <p class="muted">${T('share.note', { clauses: clauseCount(t), penalties: t.penalties.length })}</p>
  <img class="share-img" src="${ogImage}" alt="${esc(t.title)}" loading="lazy">
  <div class="hero-cta">
    <a class="btn lg" href="/t/${t.code}">${T('share.cta1')}</a>
    <a class="btn ghost lg" href="/register">${T('share.cta2')}</a>
  </div>
</section>`;
}

/* ------------------------------ 用户主页 ------------------------------ */

export function profilePage({ profile, treaties, lang }) {
  const T = makeT(lang);
  return html`
<section class="pagehead">
  <div class="profile">
    <span class="avatar">${profile.avatar}</span>
    <div>
      <h2>${profile.nickname}</h2>
      <p class="muted">${T('app.uid')} <span class="code">U-${String(profile.id).padStart(4, '0')}</span> · ${T('app.since')} ${bjDate(
        profile.created_at,
      )}</p>
      ${profile.motto ? html`<p class="motto">「${profile.motto}」</p>` : ''}
    </div>
  </div>
  <div class="seal-big small active">${T('profile.stamp')}</div>
</section>
<section>
  <h3 class="sect-h">${T('profile.public')} <span class="count">${treaties.length}</span></h3>
  ${
    treaties.length
      ? html`<div class="tgrid">${treaties.map((x) => raw(wallItem(lang, x)))}</div>`
      : html`<div class="empty">${T('profile.empty')}</div>`
  }
</section>`;
}

/* ------------------------------ 404 ------------------------------ */

export function notFoundPage({ user, lang }) {
  const T = makeT(lang);
  return layout({
    title: `${T('nf.title')} · ${T('site.name')}`,
    lang,
    body: `<section class="empty big"><h1>${esc(T('nf.title'))}</h1><p class="muted">${esc(T('nf.note'))}</p><a class="btn" href="/">${esc(
      T('nf.cta'),
    )}</a></section>`,
    user,
  });
}

export { treatyCard };
