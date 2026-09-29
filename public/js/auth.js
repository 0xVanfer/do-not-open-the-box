// 登录 / 注册
import { api, toast } from './core.js';

const isReg = !!document.getElementById('f-nickname');
const $ = (id) => document.getElementById(id);

let selectedAvatar = '🕶️';
document.querySelectorAll('.av').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.av').forEach((x) => x.classList.remove('on'));
    b.classList.add('on');
    selectedAvatar = b.dataset.av;
  });
});

const nickState = $('nick-state');
let nickTimer = null;
const nickInput = $('f-nickname');
if (nickInput) {
  nickInput.addEventListener('input', () => {
    clearTimeout(nickTimer);
    const v = nickInput.value.trim();
    if (!v) {
      nickState.textContent = '';
      nickState.className = 'fieldnote';
      return;
    }
    nickState.textContent = '查询中…';
    nickState.className = 'fieldnote';
    nickTimer = setTimeout(async () => {
      try {
        const r = await api(`/api/check/nickname?value=${encodeURIComponent(v)}`);
        nickState.textContent = r.reason;
        nickState.className = 'fieldnote ' + (r.available ? 'good' : 'bad');
      } catch {
        nickState.textContent = '';
      }
    }, 300);
  });
}

const submit = $('auth-submit');
submit.addEventListener('click', async () => {
  const errBox = $('auth-err');
  errBox.hidden = true;
  submit.disabled = true;
  try {
    const body = {
      username: $('f-username').value.trim(),
      password: $('f-password').value,
    };
    if (isReg) {
      body.nickname = $('f-nickname').value.trim();
      body.avatar = selectedAvatar;
      body.motto = $('f-motto').value.trim();
    }
    await api(isReg ? '/api/register' : '/api/login', { method: 'POST', body });
    toast(isReg ? '档案已建立，欢迎成为缔约方' : '印鉴核对通过', 'ok');
    const next = new URLSearchParams(location.search).get('next') || '/app';
    setTimeout(() => (location.href = next), 500);
  } catch (e) {
    errBox.textContent = e.message;
    errBox.hidden = false;
    submit.disabled = false;
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !submit.disabled) submit.click();
});
