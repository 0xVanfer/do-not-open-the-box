// 签署仪式
import { api, toast } from './core.js';

const form = document.getElementById('sign-form');
const code = form.dataset.code;
const errBox = document.getElementById('sign-err');
const submit = document.getElementById('sign-submit');
const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

// 勾选状态驱动样式
function sync() {
  document.querySelectorAll('.clause.pick').forEach((el) => {
    const cb = el.querySelector('input[type=checkbox]');
    if (cb) el.classList.toggle('on', cb.checked);
  });
}
document.addEventListener('change', (e) => {
  if (e.target.type === 'checkbox') sync();
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('.clause.pick');
  if (el && e.target.tagName !== 'INPUT' && e.target.tagName !== 'A') {
    const cb = el.querySelector('input[type=checkbox]');
    if (cb) {
      cb.checked = !cb.checked;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
});
sync();

document.getElementById('check-all').addEventListener('click', () => {
  document.querySelectorAll('.sign-core').forEach((cb) => (cb.checked = true));
  sync();
  toast('全部基本约束已确认，请核对下方内容后签字', 'ok');
});

submit.addEventListener('click', async (e) => {
  e.preventDefault();
  errBox.hidden = true;

  const core = [...document.querySelectorAll('.sign-core:checked')].map((x) => x.value);
  if (core.length < 7) {
    errBox.textContent = `还有 ${7 - core.length} 条基本约束没有逐条确认。请回到第一部分逐条勾选。`;
    errBox.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const signature = document.getElementById('s-signature').value.trim();
  if (!signature) {
    errBox.textContent = '请留下你的签名。';
    errBox.hidden = false;
    return;
  }

  submit.disabled = true;
  submit.textContent = '正在用印…';

  try {
    const r = await api(`/api/treaties/${code}/sign`, {
      method: 'POST',
      body: {
        core,
        optional: [...document.querySelectorAll('.sign-opt:checked')].map((x) => x.value),
        extra: lines(document.getElementById('s-extra').value).join('\n'),
        penalties: [...document.querySelectorAll('.sign-pen:checked')].map((x) => x.value),
        extra_penalties: lines(document.getElementById('s-penalty').value).join('\n'),
        reservation: document.getElementById('s-reservation').value.trim(),
        signature,
        line: document.getElementById('s-line').value.trim(),
      },
    });
    if (r.sealed) {
      toast('全员用印完毕，条约正式生效', 'ok');
      setTimeout(() => (location.href = `/t/${code}/card`), 900);
    } else if (r.need > 0) {
      toast(`已用印。还差 ${r.need} 位缔约方`, 'ok');
      setTimeout(() => (location.href = `/t/${code}`), 900);
    } else {
      toast('已用印。等待发起方宣布生效', 'ok');
      setTimeout(() => (location.href = `/t/${code}`), 900);
    }
  } catch (err) {
    errBox.textContent = err.message;
    errBox.hidden = false;
    submit.disabled = false;
    submit.textContent = '确 认 缔 结';
  }
});
