// Worker 入口：页面路由 + API 挂载
import { Hono } from 'hono';
import api from './api.js';
import { currentUser, publicUser } from './auth.js';
import {
  getTreatyByCode,
  decorate,
  listEvents,
  getParty,
  listMyTreaties,
  platformStats,
  publicWall,
  safeJson,
} from './data.js';
import { daysBetween, fingerprint } from './util.js';
import {
  layout,
  homePage,
  authPage,
  appPage,
  newPage,
  treatyPage,
  signPage,
  cardPage,
  wallPage,
  lawPage,
  sharePage,
  profilePage,
  notFoundPage,
} from './views.js';

const app = new Hono();

app.route('/api', api);

/* ------------------------------ 工具 ------------------------------ */

function origin(c) {
  return new URL(c.req.url).origin;
}

function shareTextFor(t) {
  const names = t.parties.map((p) => '@' + p.nickname).join(' 与 ');
  return `${names} 刚刚签署了《盒不扩散条约》${t.code} 号：在已知晓对方个人信息的前提下，彼此承诺不向任何第三方扩散。没有法律效力，但很有效果。来立个字据 →`;
}

const EVENT_SEED = (t) => [
  { id: 0, type: 'created', actor_nick: null, created_at: t.created_at, payload: '{}' },
];

/* ------------------------------ 页面 ------------------------------ */

app.get('/', async (c) => {
  const [user, stats, wall] = await Promise.all([
    currentUser(c),
    platformStats(c.env.DB),
    publicWall(c.env.DB, 6),
  ]);
  return c.html(
    layout({
      title: '盒不扩散条约 · 一份自愿缔结的字据',
      body: homePage({ user, stats, wall }),
      user,
      active: 'home',
    }),
  );
});

app.get('/login', async (c) => {
  const user = await currentUser(c);
  if (user) return c.redirect('/app');
  return c.html(layout({ title: '登录 · 盒不扩散条约', body: authPage({ mode: 'login' }), user: null, script: '<script type="module" src="/js/auth.js?v=7"></script>' }));
});

app.get('/register', async (c) => {
  const user = await currentUser(c);
  if (user) return c.redirect('/app');
  return c.html(layout({ title: '登记为缔约方 · 盒不扩散条约', body: authPage({ mode: 'register' }), user: null, script: '<script type="module" src="/js/auth.js?v=7"></script>' }));
});

app.get('/law', async (c) => {
  const user = await currentUser(c);
  return c.html(layout({ title: '条款范本 · 盒不扩散条约', body: lawPage(), user, active: 'law' }));
});

app.get('/wall', async (c) => {
  const [user, rows] = await Promise.all([currentUser(c), publicWall(c.env.DB, 60)]);
  return c.html(layout({ title: '公示墙 · 盒不扩散条约', body: wallPage({ rows }), user, active: 'wall' }));
});

app.get('/app', async (c) => {
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/app')}`);
  const [treaties, stats] = await Promise.all([listMyTreaties(c.env.DB, user.id), platformStats(c.env.DB)]);
  const pending = treaties.filter((t) => t.my_status === 'joined');
  const rest = treaties.filter((t) => t.my_status !== 'joined');
  return c.html(
    layout({
      title: '我的外交档案 · 盒不扩散条约',
      body: appPage({ user, treaties: rest, invited: pending, stats }),
      user,
      active: 'app',
    }),
  );
});

app.get('/app/new', async (c) => {
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/app/new')}`);
  return c.html(
    layout({
      title: '起草条约 · 盒不扩散条约',
      body: newPage({ user }),
      user,
      active: 'app',
      script: '<script type="module" src="/js/draft.js?v=7"></script>',
    }),
  );
});

app.get('/t/:code', async (c) => {
  const user = await currentUser(c);
  const raw = await getTreatyByCode(c.env.DB, c.req.param('code'));
  if (!raw) return c.html(notFoundPage({ user }), 404);
  const t = await decorate(c.env.DB, raw);
  const [events, myPartyRaw] = await Promise.all([
    listEvents(c.env.DB, t.id, 30),
    user ? getParty(c.env.DB, t.id, user.id) : Promise.resolve(null),
  ]);
  const myParty = myPartyRaw ? { ...myPartyRaw, optional: safeJson(myPartyRaw.optional, []) } : null;

  const fp = await fingerprint(`${t.code}|${t.creator_id}|${t.sealed_at || 0}`);
  const daysAlive = daysBetween(t.sealed_at || t.created_at, Date.now());
  const canCheckin = !!myParty && myParty.status === 'signed' && t.status !== 'ended';
  const charges = user
    ? events
        .filter((e) => e.type === 'charge' && e.target_id === user.id && safeJson(e.payload, {}).verdict === 'pending')
        .map((e) => ({
          id: e.id,
          actor_nick: e.actor_nick,
          detail: safeJson(e.payload, {}).detail || '',
          demand: safeJson(e.payload, {}).demand || '',
        }))
    : [];

  c.executionCtx.waitUntil(
    c.env.DB.prepare('UPDATE treaties SET views = views + 1 WHERE id = ?').bind(t.id).run(),
  );

  return c.html(
    layout({
      title: `${t.title} · ${t.code}`,
      desc: `${t.parties.map((p) => '@' + p.nickname).join('、')} 签署的《${t.title}》：不向第三方扩散对方个人信息。`,
      body: treatyPage({
        treaty: t,
        events: events.length ? events : EVENT_SEED(t),
        user,
        myParty,
        extra: {
          fingerprint: fp,
          url: `${origin(c)}/t/${t.code}`,
          shareText: shareTextFor(t),
          canCheckin,
          daysAlive,
          charges,
          pending: t.parties.filter((p) => p.status === 'pending'),
        },
      }),
      user,
    }),
  );
});

app.get('/t/:code/sign', async (c) => {
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/t/' + c.req.param('code') + '/sign')}`);
  const rawT = await getTreatyByCode(c.env.DB, c.req.param('code'));
  if (!rawT) return c.html(notFoundPage({ user }), 404);
  const t = await decorate(c.env.DB, rawT);
  const myParty = await getParty(c.env.DB, t.id, user.id);
  if (!myParty || myParty.status === 'exited') return c.redirect(`/t/${t.code}`);
  if (myParty.status === 'signed') return c.redirect(`/t/${t.code}/card`);
  return c.html(
    layout({
      title: `签署 ${t.title}`,
      body: signPage({ treaty: t, user, myParty }),
      user,
      script: '<script type="module" src="/js/sign.js?v=7"></script>',
    }),
  );
});

app.get('/t/:code/card', async (c) => {
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/t/' + c.req.param('code') + '/card')}`);
  const rawT = await getTreatyByCode(c.env.DB, c.req.param('code'));
  if (!rawT) return c.html(notFoundPage({ user }), 404);
  const t = await decorate(c.env.DB, rawT);
  const myParty = await getParty(c.env.DB, t.id, user.id);
  if (!myParty || myParty.status === 'exited') return c.redirect(`/t/${t.code}`);
  t.fp = await fingerprint(`${t.code}|${t.creator_id}|${t.sealed_at || 0}`);
  return c.html(layout({ title: `卡片工坊 · ${t.code}`, body: cardPage({ treaty: t, user }), user }));
});

app.get('/u/:nickname', async (c) => {
  const user = await currentUser(c);
  const nick = decodeURIComponent(c.req.param('nickname'));
  const profile = await c.env.DB.prepare('SELECT * FROM users WHERE nickname = ?').bind(nick).first();
  if (!profile) return c.html(notFoundPage({ user }), 404);
  const { results } = await c.env.DB
    .prepare(
      `SELECT t.code, t.title, t.secrecy, t.status, t.sealed_at, t.created_at, t.views,
              (SELECT GROUP_CONCAT(u.nickname, '|||') FROM parties p JOIN users u ON u.id = p.user_id
                WHERE p.treaty_id = t.id AND p.status = 'signed') AS names
       FROM treaties t JOIN parties p ON p.treaty_id = t.id
       WHERE p.user_id = ? AND p.status = 'signed' AND t.visibility = 'public'
       ORDER BY t.id DESC LIMIT 30`,
    )
    .bind(profile.id)
    .all();
  return c.html(
    layout({
      title: `${profile.nickname} 的外交档案`,
      body: profilePage({ profile: publicUser(profile), treaties: results || [] }),
      user,
    }),
  );
});

app.get('/share/:token', async (c) => {
  const token = c.req.param('token');
  const user = await currentUser(c);
  const rawT = await c.env.DB.prepare('SELECT * FROM treaties WHERE card_token = ?').bind(token).first();
  if (!rawT) return c.redirect('/');
  const t = await decorate(c.env.DB, rawT);
  c.executionCtx.waitUntil(
    c.env.DB.prepare('UPDATE treaties SET views = views + 1 WHERE id = ?').bind(t.id).run(),
  );
  const img = `${origin(c)}/card/${token}.png`;
  return c.html(
    layout({
      title: `${t.title} · ${t.code}`,
      desc: `${t.parties.map((p) => '@' + p.nickname).join('、')} 签署了《${t.title}》。`,
      body: sharePage({ treaty: t, token, ogImage: img }),
      user,
      og: {
        title: `《${t.title}》${t.code}`,
        desc: `${t.parties.map((p) => '@' + p.nickname).join(' × ')}｜${t.clauses.length + t.optional.length + t.extra_clauses.length} 条约束 · ${t.penalties.length} 项惩罚措施`,
        image: img,
      },
    }),
  );
});

app.get('/card/:name', async (c) => {
  const name = c.req.param('name');
  const token = name.replace(/\.(png|jpg|jpeg)$/i, '');
  const obj = await c.env.CARDS.getWithMetadata(`card:${token}`, { type: 'arrayBuffer' });
  if (!obj || !obj.value) return c.text('not found', 404);
  const ct = (obj.metadata && obj.metadata.ct) || 'image/png';
  return new Response(obj.value, {
    headers: {
      'content-type': ct,
      'cache-control': 'public, max-age=31536000, immutable',
      'access-control-allow-origin': '*',
      'x-card-kind': (obj.metadata && obj.metadata.kind) || 'treaty',
    },
  });
});

/* ------------------------------ 兜底 ------------------------------ */

app.notFound(async (c) => {
  if (new URL(c.req.url).pathname.startsWith('/api/')) return c.json({ error: '接口不存在' }, 404);
  const user = await currentUser(c);
  return c.html(notFoundPage({ user }), 404);
});

app.onError((err, c) => {
  const status = err.status || 500;
  if (new URL(c.req.url).pathname.startsWith('/api/')) {
    return c.json({ error: err.message || '服务器开小差了' }, status);
  }
  return c.text(err.message || '服务器开小差了', status);
});

export default app;
