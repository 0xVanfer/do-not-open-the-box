// 起草条约：实时预览 + 提交
import { api, toast, tr, LANG } from './core.js';

const $ = (id) => document.getElementById(id);
const lines = (s) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

function today() {
  const locale = LANG === 'en' ? 'en-US' : LANG === 'zh-TW' ? 'zh-TW' : 'zh-CN';
  try {
    return new Date().toLocaleDateString(locale, { year: 'numeric', month: 'long', day: 'numeric' });
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

const form = $('draft-form');
const coreCount = Number(form.dataset.core || 7);

function refresh() {
  const title = $('d-title').value.trim() || tr('new.previewDefaultTitle');
  const optCount = document.querySelectorAll('.opt-clause:checked').length;
  const extraCount = lines($('d-extra-clauses').value).length;
  const penCount = document.querySelectorAll('.opt-penalty:checked').length;
  const extraPen = lines($('d-extra-penalties').value).length;

  $('p-title').textContent = title;
  $('p-meta').textContent = `${tr('tc.clauses', { n: coreCount + optCount + extraCount })} · ${tr('tc.penalties', {
    n: penCount + extraPen,
  })}`;
  $('p-list').innerHTML = [
    [tr('new.pf.secrecy'), $('d-secrecy').selectedOptions[0].textContent.split(' · ')[0]],
    [tr('new.pf.duration'), $('d-duration').selectedOptions[0].textContent],
    [tr('new.pf.capacity'), $('d-capacity').selectedOptions[0].textContent],
    [tr('new.pf.sealed'), today()],
    [tr('new.pf.clauses'), String(coreCount + optCount + extraCount)],
    [tr('new.pf.penalties'), String(penCount + extraPen)],
  ]
    .map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`)
    .join('');
}

document.querySelectorAll('input, select, textarea').forEach((el) => {
  el.addEventListener('input', refresh);
  el.addEventListener('change', refresh);
});
refresh();

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errBox = $('draft-err');
  const btn = $('draft-submit');
  errBox.hidden = true;
  btn.disabled = true;

  const penalties = [];
  document.querySelectorAll('.opt-penalty:checked').forEach((cb) => {
    const params = {};
    document.querySelectorAll(`input[data-pid="${cb.value}"]`).forEach((inp) => {
      params[inp.dataset.key] = inp.value;
    });
    penalties.push({ id: cb.value, params });
  });

  try {
    const r = await api('/api/treaties', {
      method: 'POST',
      body: {
        title: $('d-title').value.trim(),
        secrecy: $('d-secrecy').value,
        duration: $('d-duration').value,
        capacity: Number($('d-capacity').value),
        join_mode: $('d-join').value,
        visibility: $('d-visibility').value,
        optional: [...document.querySelectorAll('.opt-clause:checked')].map((x) => x.value),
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
