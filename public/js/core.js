// 全站共享脚本：i18n、昼夜切换、请求封装、提示条、全局动作
const ctxEl = document.getElementById('page-context');
export const CTX = ctxEl ? JSON.parse(ctxEl.textContent) : { user: null, lang: 'zh-CN', path: '/', s: {} };
export const me = CTX.user;
export const LANG = CTX.lang || 'zh-CN';

const S = CTX.s || {};
export function tr(key, vars) {
  let s = S[key] !== undefined ? S[key] : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

/* ---------------------------- 昼夜主题 ---------------------------- */

const THEME_KEY = 'bnpt_theme';

export function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
}

export function setTheme(v) {
  document.documentElement.setAttribute('data-theme', v);
  try {
    localStorage.setItem(THEME_KEY, v);
  } catch {
    /* 忽略隐私模式下的写入失败 */
  }
  syncThemeBtn();
}

function syncThemeBtn() {
  const b = document.getElementById('themeBtn');
  if (b) {
    const dark = currentTheme() === 'dark';
    b.setAttribute('aria-pressed', String(dark));
  }
}

export function toggleTheme() {
  setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#themeBtn')) toggleTheme();
});
syncThemeBtn();

if (window.matchMedia) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onChange = () => {
    let stored = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      /* noop */
    }
    if (!stored) setTheme(mq.matches ? 'dark' : 'light');
  };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);
}

/* ---------------------------- 下拉菜单 ---------------------------- */

function closeMenus(except) {
  document.querySelectorAll('[data-menu]').forEach((m) => {
    if (m === except) return;
    const panel = m.querySelector('.menu-panel');
    const btn = m.querySelector('[data-menu-btn]');
    if (panel) panel.setAttribute('hidden', '');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  });
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-menu-btn]');
  if (btn) {
    const menu = btn.closest('[data-menu]');
    const panel = menu && menu.querySelector('.menu-panel');
    if (!panel) return;
    const willOpen = panel.hasAttribute('hidden');
    closeMenus(menu);
    if (willOpen) {
      panel.removeAttribute('hidden');
      btn.setAttribute('aria-expanded', 'true');
    } else {
      panel.setAttribute('hidden', '');
      btn.setAttribute('aria-expanded', 'false');
    }
    return;
  }
  if (!e.target.closest('.menu-panel')) closeMenus(null);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenus(null);
});

/* ---------------------------- 请求封装 ---------------------------- */

let currentLang = LANG;

export function setRequestLang(lang) {
  currentLang = lang;
}

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json', 'x-bnpt': '1', 'accept-language': currentLang },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(data.error || tr('js.err.failed'));
    e.status = res.status;
    e.code = data.code;
    throw e;
  }
  return data;
}

/* ---------------------------- 提示条 ---------------------------- */

let bar = null;
export function toast(msg, kind = 'info') {
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'toastbar';
    document.body.appendChild(bar);
  }
  bar.textContent = msg;
  bar.dataset.kind = kind;
  bar.style.opacity = '1';
  bar.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(bar._t);
  bar._t = setTimeout(() => {
    bar.style.opacity = '0';
    bar.style.transform = 'translateX(-50%) translateY(10px)';
  }, 2600);
}

/* ---------------------------- 复制 ---------------------------- */

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

/* ---------------------------- 弹层表单 ---------------------------- */

export function modal({ title, desc, fields, submit = 'OK', cancel }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'modalbg';
    const inner = fields
      .map((f) => {
        const label = `<span class="mlabel">${escapeHtml(f.label)}</span>`;
        if (f.type === 'textarea')
          return `<label class="mfield">${label}<textarea data-k="${f.key}" rows="3" placeholder="${escapeHtml(
            f.placeholder || '',
          )}">${escapeHtml(f.value || '')}</textarea></label>`;
        if (f.type === 'select')
          return `<label class="mfield">${label}<select data-k="${f.key}">${f.options
            .map((o) => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`)
            .join('')}</select></label>`;
        return `<label class="mfield">${label}<input data-k="${f.key}" value="${escapeHtml(f.value || '')}" placeholder="${escapeHtml(
          f.placeholder || '',
        )}"></label>`;
      })
      .join('');
    wrap.innerHTML = `<div class="modalbox">
      <h3>${escapeHtml(title)}</h3>
      ${desc ? `<p class="mdesc">${escapeHtml(desc)}</p>` : ''}
      ${inner}
      <div class="mfoot">
        <button type="button" data-cancel class="btn ghost">${escapeHtml(cancel || tr('js.ask.cancel'))}</button>
        <button type="button" data-ok class="btn">${escapeHtml(submit)}</button>
      </div>
    </div>`;
    document.body.appendChild(wrap);
    const close = (val) => {
      wrap.remove();
      resolve(val);
    };
    wrap.querySelector('[data-cancel]').onclick = () => close(null);
    wrap.querySelector('[data-ok]').onclick = () => {
      const out = {};
      wrap.querySelectorAll('[data-k]').forEach((el) => (out[el.dataset.k] = el.value.trim()));
      close(out);
    };
    wrap.onclick = (e) => {
      if (e.target === wrap) close(null);
    };
  });
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* ---------------------------- 全局动作 ---------------------------- */

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const code = el.dataset.code;
  try {
    if (action === 'logout') {
      await api('/api/logout', { method: 'POST' });
      location.href = '/';
    } else if (action === 'copy-link' || action === 'copy-text') {
      const ok = await copy(el.dataset.link || el.dataset.text || '');
      toast(ok ? tr('js.toast.copied') : tr('js.toast.copyFail'), ok ? 'ok' : 'error');
    } else if (action === 'copy-input') {
      const input = el.parentElement.querySelector('input');
      const ok = await copy(input ? input.value : '');
      toast(ok ? tr('js.toast.copiedShort') : tr('js.toast.copyFail'), ok ? 'ok' : 'error');
    } else if (action === 'checkin') {
      const r = await api(`/api/treaties/${code}/checkin`, { method: 'POST', body: {} });
      toast(tr('js.toast.checkin', { n: r.checkins }), 'ok');
      setTimeout(() => location.reload(), 900);
    } else if (action === 'join') {
      const r = await api(`/api/treaties/${code}/join`, { method: 'POST', body: {} });
      if (r.status === 'pending') {
        toast(tr('js.toast.joinRequested'));
        setTimeout(() => location.reload(), 1000);
      } else {
        location.href = `/t/${code}/sign`;
      }
    } else if (action === 'seal') {
      await api(`/api/treaties/${code}/seal`, { method: 'POST', body: {} });
      toast(tr('js.toast.sealed'), 'ok');
      setTimeout(() => location.reload(), 900);
    } else if (action === 'vote') {
      const approve = el.dataset.approve === '1';
      let reason = '';
      if (!approve) {
        const r = await modal({
          title: tr('js.ask.reject.title'),
          desc: tr('js.ask.reject.desc'),
          fields: [{ key: 'reason', label: tr('js.ask.reject.reason') }],
          submit: tr('js.ask.reject.submit'),
        });
        if (!r) return;
        reason = r.reason;
      }
      await api(`/api/treaties/${code}/vote`, {
        method: 'POST',
        body: { user_id: Number(el.dataset.uid), approve, reason },
      });
      toast(tr(approve ? 'js.toast.voted' : 'js.toast.joinRejected'), 'ok');
      setTimeout(() => location.reload(), 900);
    } else if (action === 'exit') {
      const r = await modal({
        title: tr('js.ask.exit.title'),
        desc: tr('js.ask.exit.desc'),
        fields: [{ key: 'reason', label: tr('js.ask.exit.reason'), placeholder: tr('js.ask.exit.reason.ph') }],
        submit: tr('js.ask.exit.submit'),
      });
      if (!r) return;
      await api(`/api/treaties/${code}/exit`, { method: 'POST', body: r });
      toast(tr('js.toast.exited'));
      setTimeout(() => location.reload(), 900);
    } else if (action === 'charge') {
      const { parties } = await api(`/api/treaties/${code}`);
      const others = parties.filter((p) => p.status === 'signed' && (!me || p.user_id !== me.id));
      if (!others.length) {
        toast(tr('js.err.noTarget'), 'error');
        return;
      }
      const r = await modal({
        title: tr('js.ask.charge.title'),
        desc: tr('js.ask.charge.desc'),
        fields: [
          {
            key: 'target_id',
            label: tr('js.ask.charge.target'),
            type: 'select',
            options: others.map((p) => ({ value: String(p.user_id), label: '@' + p.nickname })),
          },
          { key: 'detail', label: tr('js.ask.charge.detail'), type: 'textarea', placeholder: tr('js.ask.charge.detail.ph') },
          { key: 'demand', label: tr('js.ask.charge.demand'), placeholder: tr('js.ask.charge.demand.ph') },
        ],
        submit: tr('js.ask.charge.submit'),
      });
      if (!r) return;
      if (!r.detail) {
        toast(tr('js.err.needDetail'), 'error');
        return;
      }
      await api(`/api/treaties/${code}/charge`, {
        method: 'POST',
        body: { target_id: Number(r.target_id), detail: r.detail, demand: r.demand },
      });
      toast(tr('js.toast.charged'));
      setTimeout(() => location.reload(), 1000);
    } else if (action === 'respond') {
      const guilty = el.dataset.guilty === '1';
      const r = await modal({
        title: tr(guilty ? 'js.ask.admit.title' : 'js.ask.defend.title'),
        desc: tr(guilty ? 'js.ask.admit.desc' : 'js.ask.defend.desc'),
        fields: [
          {
            key: 'reply',
            label: tr('js.ask.respond.label'),
            type: 'textarea',
            placeholder: tr(guilty ? 'js.ask.respond.ph.admit' : 'js.ask.respond.ph.defend'),
          },
        ],
        submit: tr(guilty ? 'js.ask.admit.submit' : 'js.ask.defend.submit'),
      });
      if (!r) return;
      await api(`/api/treaties/${code}/respond`, {
        method: 'POST',
        body: { event_id: Number(el.dataset.eid), guilty, reply: r.reply },
      });
      toast(tr(guilty ? 'js.toast.admitted' : 'js.toast.defended'));
      setTimeout(() => location.reload(), 900);
    }
  } catch (err) {
    toast(err.message || tr('js.err.action'), 'error');
  }
});

/* ---------------------------- 条约设置 ---------------------------- */

const saveSettingsBtn = document.getElementById('save-settings');
if (saveSettingsBtn) {
  saveSettingsBtn.addEventListener('click', async () => {
    const settings = {};
    document.querySelectorAll('.set-toggle').forEach((cb) => {
      settings[cb.dataset.key] = cb.checked;
    });
    saveSettingsBtn.disabled = true;
    try {
      await api(`/api/treaties/${saveSettingsBtn.dataset.code}/settings`, { method: 'POST', body: { settings } });
      toast(tr('js.toast.settingsSaved'), 'ok');
      setTimeout(() => location.reload(), 700);
    } catch (e) {
      toast(e.message || tr('js.err.action'), 'error');
      saveSettingsBtn.disabled = false;
    }
  });
}

window.__bnpt = { api, toast, copy, modal, me, tr, toggleTheme, currentTheme };
