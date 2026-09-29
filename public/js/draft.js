// 起草条约：人数上限（双人 / 多人，多人可选是否固定人数）、条款按双人/多人过滤、实时预览与提交
import { api, toast, tr, LANG } from './core.js';

const $ = (id) => document.getElementById(id);
const lines = (s) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

const form = $('draft-form');
const NUMS = JSON.parse(form.dataset.nums || '[]');
const ADD_LABEL = form.dataset.addLabel || '';
const PEN_LABEL = form.dataset.penLabel || '';

let capMode = 'pair'; // 'pair' | 'multi'
let capFixed = false; // 多人模式下是否设置固定人数上限

/* ------------------------------ 人数 ------------------------------ */

/** 与服务端一致的人数口径：2=双人；3–99=多人且设了固定人数；0=多人且没设固定人数 */
function capacity() {
  if (capMode === 'pair') return 2;
  if (!capFixed) return 0;
  const raw = Math.floor(Number($('d-capacity-n').value));
  const n = Number.isFinite(raw) ? raw : 5;
  return Math.min(99, Math.max(3, n));
}

/** 实际生效的人数上限（没设固定人数时就是 99 硬上限） */
function memberCap() {
  const c = capacity();
  return c > 0 ? c : 99;
}

function isPairNow() {
  return capacity() === 2;
}

/* ------------------------------ 适用范围过滤 ------------------------------ */

function scopeVisible(scope, pair) {
  if (scope === 'both' || !scope) return true;
  return pair ? scope === 'pair' : scope === 'multi';
}

function applyScope() {
  const pair = isPairNow();

  // 核心条款：多人条约多一条「多边效力」
  let coreCount = 0;
  document.querySelectorAll('#core-list .clause').forEach((el) => {
    const show = scopeVisible(el.dataset.scope, pair);
    el.classList.toggle('scope-hidden', !show);
    if (show) coreCount++;
  });
  form.dataset.core = String(coreCount || 8);

  renumber('#opt-list .clause', ADD_LABEL, pair);
  renumber('#pen-list .clause', PEN_LABEL, pair);

  // 双人条约不显示「允许新成员申请加入」
  document.querySelectorAll('.switchline[data-scope]').forEach((el) => {
    el.classList.toggle('scope-hidden', !scopeVisible(el.dataset.scope, pair));
  });

  $('cap-note').textContent = pair
    ? tr('new.cap.note.pair')
    : capFixed
      ? tr('new.cap.note.fixed', { n: capacity() })
      : tr('new.cap.note.multi');
}

function renumber(sel, label, pair) {
  let i = 0;
  document.querySelectorAll(sel).forEach((el) => {
    const show = scopeVisible(el.dataset.scope, pair);
    el.classList.toggle('scope-hidden', !show);
    const cb = el.querySelector('input[type=checkbox]');
    if (cb && el.dataset.def === undefined) el.dataset.def = cb.checked ? '1' : '0';
    if (cb) cb.checked = show ? el.dataset.def === '1' : false;
    if (!show) return;
    i++;
    const cno = el.querySelector('.cno');
    if (cno) cno.textContent = `${label} ${NUMS[i - 1] || i}`;
  });
}

/* ------------------------------ 实时预览 ------------------------------ */

function today() {
  const locale = LANG === 'en' ? 'en-US' : LANG === 'zh-TW' ? 'zh-TW' : 'zh-CN';
  try {
    return new Date().toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

const visibleChecked = (cls, listSel) =>
  [...document.querySelectorAll(`${listSel} .${cls}:checked`)].filter(
    (cb) => !cb.closest('.clause').classList.contains('scope-hidden'),
  ).length;

function refresh() {
  const title = $('d-title').value.trim() || tr('new.previewDefaultTitle');
  const coreCount = Number(form.dataset.core || 8);
  const optCount = visibleChecked('opt-clause', '#opt-list');
  const extraCount = lines($('d-extra-clauses').value).length;
  const penCount = visibleChecked('opt-penalty', '#pen-list');
  const extraPen = lines($('d-extra-penalties').value).length;

  $('p-title').textContent = title;
  $('p-meta').textContent = `${tr('tc.clauses', { n: coreCount + optCount + extraCount })} · ${tr('tc.penalties', {
    n: penCount + extraPen,
  })}`;
  $('p-list').innerHTML = [
    [tr('new.pf.secrecy'), $('d-secrecy').selectedOptions[0].textContent.split(' · ')[0]],
    [tr('new.pf.duration'), $('d-duration').selectedOptions[0].textContent],
    [tr('new.pf.capacity'), tr('tp.capacityN', { n: memberCap() })],
    [tr('new.pf.sealed'), today()],
    [tr('new.pf.clauses'), String(coreCount + optCount + extraCount)],
    [tr('new.pf.penalties'), String(penCount + extraPen)],
  ]
    .map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`)
    .join('');
}

/* ------------------------------ 交互绑定 ------------------------------ */

function syncCap() {
  const multi = capMode === 'multi';
  $('cap-n').hidden = !multi;
  $('cap-num').hidden = !multi || !capFixed;
  $('d-capacity').value = String(capacity());
  applyScope();
  refresh();
}

document.querySelectorAll('#cap-segs .seg').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('#cap-segs .seg').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    capMode = b.dataset.mode;
    syncCap();
  });
});

$('d-cap-fixed').addEventListener('change', () => {
  capFixed = $('d-cap-fixed').checked;
  syncCap();
});

$('d-capacity-n').addEventListener('input', syncCap);

document.querySelectorAll('input, select, textarea').forEach((el) => {
  el.addEventListener('input', refresh);
  el.addEventListener('change', refresh);
});

syncCap();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errBox = $('draft-err');
  const btn = $('draft-submit');
  errBox.hidden = true;
  btn.disabled = true;

  const penalties = [];
  document.querySelectorAll('#pen-list .opt-penalty:checked').forEach((cb) => {
    const params = {};
    document.querySelectorAll(`input[data-pid="${cb.value}"]`).forEach((inp) => {
      params[inp.dataset.key] = inp.value;
    });
    penalties.push({ id: cb.value, params });
  });

  const settings = {};
  document.querySelectorAll('.set-toggle').forEach((cb) => {
    const wrap = cb.closest('.switchline');
    if (wrap && wrap.classList.contains('scope-hidden')) return;
    settings[cb.dataset.key] = cb.checked;
  });

  try {
    const r = await api('/api/treaties', {
      method: 'POST',
      body: {
        title: $('d-title').value.trim(),
        secrecy: $('d-secrecy').value,
        duration: $('d-duration').value,
        capacity: capacity(),
        visibility: $('d-visibility').value,
        settings,
        optional: [...document.querySelectorAll('#opt-list .opt-clause:checked')]
          .filter((cb) => !cb.closest('.clause').classList.contains('scope-hidden'))
          .map((x) => x.value),
        extra_clauses: lines($('d-extra-clauses').value).join('\n'),
        penalties,
        extra_penalties: lines($('d-extra-penalties').value).join('\n'),
        pledge: $('d-pledge').value.trim(),
      },
    });
    toast(tr('js.toast.draftCreated'), 'ok');
    setTimeout(() => (location.href = `/t/${r.code}/sign`), 600);
  } catch (err) {
    errBox.textContent = err.message;
    errBox.hidden = false;
    btn.disabled = false;
  }
});
