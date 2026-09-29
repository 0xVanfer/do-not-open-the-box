// 起草条约：实时预览 + 提交
import { api, toast } from './core.js';

const $ = (id) => document.getElementById(id);
const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

const fmtDate = () => {
  const d = new Date(Date.now() + 8 * 3600 * 1000);
  const n = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
  const cy = String(d.getUTCFullYear()).split('').map((c) => n[+c]).join('');
  const m = d.getUTCMonth() + 1;
  const dd = d.getUTCDate();
  const cn = (x) => (x <= 10 ? (x === 10 ? '十' : n[x]) : x < 20 ? '十' + n[x - 10] : n[Math.floor(x / 10)] + '十' + (x % 10 ? n[x % 10] : ''));
  return `${cy}年${cn(m)}月${cn(dd)}日`;
};

function refresh() {
  const title = $('d-title').value.trim() || '关于互不扩散对方个人信息之条约';
  const coreCount = 7;
  const optCount = document.querySelectorAll('.opt-clause:checked').length;
  const extraCount = lines($('d-extra-clauses').value).length;
  const penCount = document.querySelectorAll('.opt-penalty:checked').length;
  const extraPen = lines($('d-extra-penalties').value).length;

  $('p-title').textContent = title;
  $('p-meta').textContent = `共 ${coreCount + optCount + extraCount} 条约束 · ${penCount + extraPen} 项惩罚措施`;
  $('p-list').innerHTML = [
    ['密级', $('d-secrecy').selectedOptions[0].textContent.split(' · ')[0]],
    ['期限', $('d-duration').selectedOptions[0].textContent],
    ['缔约方', $('d-capacity').selectedOptions[0].textContent],
    ['生效日', fmtDate()],
    ['条款', `${coreCount + optCount + extraCount} 条`],
    ['罚则', `${penCount + extraPen} 项`],
  ]
    .map(([k, v]) => `<li><span>${k}</span><b>${v}</b></li>`)
    .join('');
}

document.querySelectorAll('input, select, textarea').forEach((el) => {
  el.addEventListener('input', refresh);
  el.addEventListener('change', refresh);
});
refresh();

$('draft-form').addEventListener('submit', async (e) => {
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
    toast('草案已生成，接下来请你亲自用印', 'ok');
    setTimeout(() => (location.href = `/t/${r.code}/sign`), 600);
  } catch (err) {
    errBox.textContent = err.message;
    errBox.hidden = false;
    btn.disabled = false;
  }
});
