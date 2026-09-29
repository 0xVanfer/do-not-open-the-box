// 签署仪式
import { api, toast, tr } from './core.js';

const form = document.getElementById('sign-form');
const code = form.dataset.code;
const errBox = document.getElementById('sign-err');
const submit = document.getElementById('sign-submit');
const lines = (s) =>
  s
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean);

const coreTotal = document.querySelectorAll('.sign-core').length;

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
  if (el && e.target.tagName !== 'INPUT' && e.target.tagName !== 'A' && e.target.tagName !== 'TEXTAREA') {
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
  toast(tr('js.toast.allChecked'), 'ok');
});

submit.addEventListener('click', async (e) => {
  e.preventDefault();
  errBox.hidden = true;

  const core = [...document.querySelectorAll('.sign-core:checked')].map((x) => x.value);
  if (core.length < coreTotal) {
    errBox.textContent = tr('js.err.notAllCore', { n: coreTotal - core.length });
    errBox.hidden = false;
    document.querySelector('.sign-head')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  const signature = document.getElementById('s-signature').value.trim();
  if (!signature) {
    errBox.textContent = tr('js.err.needSignature');
    errBox.hidden = false;
    return;
  }

  submit.disabled = true;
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
      toast(tr('js.toast.signedSealed'), 'ok');
      setTimeout(() => (location.href = `/t/${code}/card`), 900);
    } else if (r.need > 0) {
      toast(tr('js.toast.signedNeed', { n: r.need }), 'ok');
      setTimeout(() => (location.href = `/t/${code}`), 900);
    } else {
      toast(tr('js.toast.signedWait'), 'ok');
      setTimeout(() => (location.href = `/t/${code}`), 900);
    }
  } catch (err) {
    errBox.textContent = err.message;
    errBox.hidden = false;
    submit.disabled = false;
  }
});
