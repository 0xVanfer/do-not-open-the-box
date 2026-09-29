// 全站共享脚本
const ctxEl = document.getElementById('page-context');
export const me = ctxEl ? JSON.parse(ctxEl.textContent).user : null;

/* ---------------------------- 请求封装 ---------------------------- */

export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json', 'x-bnpt': '1' },
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const e = new Error(data.error || '请求失败');
    e.status = res.status;
    throw e;
  }
  return data;
}

/* ---------------------------- 提示条 ---------------------------- */

let bar = null;
export function toast(msg, kind = 'info') {
  if (!bar) {
    bar = document.createElement('div');
    bar.style.cssText =
      'position:fixed;left:50%;bottom:36px;transform:translateX(-50%);z-index:999;padding:11px 22px;' +
      'border-radius:4px;font-size:14px;font-family:inherit;transition:.25s;opacity:0;pointer-events:none;' +
      'backdrop-filter:blur(8px);max-width:88vw;text-align:center;line-height:1.5';
    document.body.appendChild(bar);
  }
  bar.textContent = msg;
  bar.style.background = kind === 'error' ? 'rgba(192,57,43,.94)' : kind === 'ok' ? 'rgba(31,122,94,.94)' : 'rgba(12,20,36,.95)';
  bar.style.color = kind === 'error' ? '#ffe9e4' : '#ece3d0';
  bar.style.border = '1px solid ' + (kind === 'error' ? 'rgba(255,180,170,.5)' : 'rgba(201,162,39,.5)');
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

export function modal({ title, desc, fields, submit = '确认' }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(3,5,10,.78);backdrop-filter:blur(6px);padding:20px';
    const inner = fields
      .map(
        (f) =>
          `<label style="display:block;margin-bottom:15px"><span style="display:block;font-size:13px;color:#8c97ab;margin-bottom:6px">${f.label}</span>` +
          (f.type === 'textarea'
            ? `<textarea data-k="${f.key}" rows="3" placeholder="${f.placeholder || ''}" style="width:100%;padding:10px 13px;background:#060b15;color:#e6e2d8;border:1px solid rgba(201,162,39,.25);border-radius:4px;font-family:inherit;font-size:14.5px;resize:vertical">${f.value || ''}</textarea>`
            : f.type === 'select'
              ? `<select data-k="${f.key}" style="width:100%;padding:10px 13px;background:#060b15;color:#e6e2d8;border:1px solid rgba(201,162,39,.25);border-radius:4px;font-family:inherit;font-size:14.5px">${f.options
                  .map((o) => `<option value="${o.value}">${o.label}</option>`)
                  .join('')}</select>`
              : `<input data-k="${f.key}" value="${f.value || ''}" placeholder="${f.placeholder || ''}" style="width:100%;padding:10px 13px;background:#060b15;color:#e6e2d8;border:1px solid rgba(201,162,39,.25);border-radius:4px;font-family:inherit;font-size:14.5px">`) +
          '</label>',
      )
      .join('');
    wrap.innerHTML = `<div style="background:linear-gradient(180deg,#111b2e,#0b1220);border:1px solid rgba(201,162,39,.42);border-radius:5px;padding:26px;max-width:460px;width:100%;max-height:88vh;overflow:auto">
      <h3 style="font-family:'Songti SC',serif;color:#ece3d0;margin:0 0 6px;font-size:19px">${title}</h3>
      ${desc ? `<p style="color:#8c97ab;font-size:13px;margin:0 0 18px">${desc}</p>` : '<div style="height:12px"></div>'}
      ${inner}
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:8px">
        <button data-cancel style="padding:9px 18px;border-radius:4px;border:1px solid rgba(201,162,39,.42);background:transparent;color:#ece3d0;cursor:pointer;font-family:inherit;font-size:14px">算了</button>
        <button data-ok style="padding:9px 18px;border-radius:4px;border:1px solid #e8c868;background:linear-gradient(180deg,#e8c868,#c9a227);color:#1b1405;cursor:pointer;font-family:inherit;font-size:14px;font-weight:600">${submit}</button>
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
      toast(ok ? '已复制，去贴给对方吧' : '复制失败，请手动选择', ok ? 'ok' : 'error');
    } else if (action === 'copy-input') {
      const input = el.parentElement.querySelector('input');
      const ok = await copy(input.value);
      toast(ok ? '已复制' : '复制失败', ok ? 'ok' : 'error');
    } else if (action === 'checkin') {
      const r = await api(`/api/treaties/${code}/checkin`, { method: 'POST', body: {} });
      toast(`打卡成功，这是第 ${r.checkins} 次无扩散宣言`, 'ok');
      setTimeout(() => location.reload(), 900);
    } else if (action === 'join') {
      const r = await api(`/api/treaties/${code}/join`, { method: 'POST', body: {} });
      if (r.status === 'pending') {
        toast('申请已送达，等待发起方同意');
        setTimeout(() => location.reload(), 1000);
      } else {
        location.href = `/t/${code}/sign`;
      }
    } else if (action === 'seal') {
      await api(`/api/treaties/${code}/seal`, { method: 'POST', body: {} });
      toast('条约已封存生效', 'ok');
      setTimeout(() => location.reload(), 900);
    } else if (action === 'approve' || action === 'reject') {
      await api(`/api/treaties/${code}/approve`, {
        method: 'POST',
        body: { user_id: Number(el.dataset.uid), reject: action === 'reject' },
      });
      toast(action === 'approve' ? '已同意加入' : '已驳回', 'ok');
      setTimeout(() => location.reload(), 800);
    } else if (action === 'exit') {
      const r = await modal({
        title: '退出条约',
        desc: '退约不等于翻脸。但条约上会留下记录。',
        fields: [{ key: 'reason', label: '退约理由（可留空）', placeholder: '例如：我要去远行了' }],
        submit: '确认退约',
      });
      if (!r) return;
      await api(`/api/treaties/${code}/exit`, { method: 'POST', body: r });
      toast('已退出条约');
      setTimeout(() => location.reload(), 900);
    } else if (action === 'charge') {
      const { parties } = await api(`/api/treaties/${code}`);
      const others = parties.filter((p) => p.status === 'signed' && (!me || p.user_id !== me.id));
      if (!others.length) {
        toast('暂时没有可指控的缔约方', 'error');
        return;
      }
      const r = await modal({
        title: '发起违约指控',
        desc: '请冷静描述事实。这不会产生任何法律后果，但会在档案里留下记录。',
        fields: [
          {
            key: 'target_id',
            label: '指控对象',
            type: 'select',
            options: others.map((p) => ({ value: String(p.user_id), label: '@' + p.nickname })),
          },
          { key: 'detail', label: '发生了什么', type: 'textarea', placeholder: '例如：他在饭桌上说出了我的真名，且在场有第五个人' },
          { key: 'demand', label: '你的诉求', placeholder: '例如：按条约罚则，请一杯奶茶' },
        ],
        submit: '正式提交',
      });
      if (!r) return;
      if (!r.detail) {
        toast('请描述一下发生了什么', 'error');
        return;
      }
      await api(`/api/treaties/${code}/charge`, {
        method: 'POST',
        body: { target_id: Number(r.target_id), detail: r.detail, demand: r.demand },
      });
      toast('已提交指控，条约进入争议状态');
      setTimeout(() => location.reload(), 1000);
    } else if (action === 'respond') {
      const guilty = el.dataset.guilty === '1';
      const r = await modal({
        title: guilty ? '承认违约' : '作出申辩',
        desc: guilty ? '承认之后，条约档案会记下这一笔。愿赌服输。' : '说说当时的情况。对方会看到你的申辩。',
        fields: [
          {
            key: 'reply',
            label: '你的回应',
            type: 'textarea',
            placeholder: guilty ? '例如：是我说的，我认，奶茶明天到。' : '例如：当时在场只有我们两个人。',
          },
        ],
        submit: guilty ? '承认违约' : '提交申辩',
      });
      if (!r) return;
      await api(`/api/treaties/${code}/respond`, {
        method: 'POST',
        body: { event_id: Number(el.dataset.eid), guilty, reply: r.reply },
      });
      toast(guilty ? '已记录：承认违约' : '申辩已提交');
      setTimeout(() => location.reload(), 900);
    }
  } catch (err) {
    toast(err.message || '操作失败', 'error');
  }
});

window.__bnpt = { api, toast, copy, modal, me };
