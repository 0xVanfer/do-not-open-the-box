// Worker 入口：页面路由 + API 挂载
import { Hono } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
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
import { makeT, normalizeLocale, fromAcceptLanguage, isLocale, DEFAULT_LOCALE, COOKIE_LANG } from './i18n.js';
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

/* ------------------------------ 语言 ------------------------------ */

function pickLang(c) {
  const q = normalizeLocale(c.req.query('lang'));
  if (q) return q;
  const cookie = normalizeLocale(getCookie(c, COOKIE_LANG));
  if (cookie) return cookie;
  return fromAcceptLanguage(c.req.header('accept-language')) || DEFAULT_LOCALE;
}

function langMiddleware() {
  return async (c, next) => {
    c.set('lang', pickLang(c));
    await next();
  };
}

app.use('*', langMiddleware());
app.route('/api', api);

app.get('/lang/:code', (c) => {
  const code = c.req.param('code');
  const lang = isLocale(code) ? code : DEFAULT_LOCALE;
  setCookie(c, COOKIE_LANG, lang, {
    path: '/',
    sameSite: 'Lax',
    maxAge: 31536000,
    secure: new URL(c.req.url).protocol === 'https:',
  });
  const raw = c.req.query('next') || '/';
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : '/';
  return c.redirect(next, 302);
});

/* ------------------------------ 工具 ------------------------------ */

function origin(c) {
  return new URL(c.req.url).origin;
}

function shareCaption(lang, t, url) {
  const T = makeT(lang);
  const names = t.parties.map((p) => '@' + p.nickname).join(' × ');
  if (['draft', 'recruiting'].includes(t.status)) {
    const need = t.fixedCap ? Math.max(0, t.fixedCap - t.partyCount) : null;
    return need === null
      ? T('share.caption.openAny', { title: t.title, names, url })
      : T('share.caption.open', { title: t.title, names, n: need, url });
  }
  if (t.status === 'disputed') {
    const first = t.parties[0]?.nickname || '';
    return T('share.caption.wanted', {
      title: t.title,
      target: first ? '@' + first : '',
      bounty: T('card.wanted.bounty.default'),
      url,
    });
  }
  return T('share.caption.sealed', { title: t.title, code: t.code, names, url });
}

/* ------------------------------ 页面 ------------------------------ */

app.get('/', async (c) => {
  const lang = c.get('lang');
  const [user, stats, wall] = await Promise.all([
    currentUser(c),
    platformStats(c.env.DB),
    publicWall(c.env.DB, 6),
  ]);
  return c.html(
    layout({
      title: `${makeT(lang)('site.name')} · ${makeT(lang)('home.cta1')}`,
      body: homePage({ user, stats, wall, lang }),
      user,
      lang,
      active: 'home',
      path: '/',
    }),
  );
});

app.get('/login', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  if (user) return c.redirect('/app');
  return c.html(
    layout({
      title: `${makeT(lang)('nav.login')} · ${makeT(lang)('site.name')}`,
      body: authPage({ mode: 'login', lang }),
      user: null,
      lang,
      path: '/login',
      script: '<script type="module" src="/js/auth.js?v=9"></script>',
    }),
  );
});

app.get('/register', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  if (user) return c.redirect('/app');
  return c.html(
    layout({
      title: `${makeT(lang)('nav.register')} · ${makeT(lang)('site.name')}`,
      body: authPage({ mode: 'register', lang }),
      user: null,
      lang,
      path: '/register',
      script: '<script type="module" src="/js/auth.js?v=9"></script>',
    }),
  );
});

app.get('/law', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  return c.html(
    layout({
      title: `${makeT(lang)('law.title')} · ${makeT(lang)('site.name')}`,
      body: lawPage({ lang }),
      user,
      lang,
      active: 'law',
      path: '/law',
    }),
  );
});

app.get('/wall', async (c) => {
  const lang = c.get('lang');
  const [user, rows] = await Promise.all([currentUser(c), publicWall(c.env.DB, 60)]);
  return c.html(
    layout({
      title: `${makeT(lang)('wall.title')} · ${makeT(lang)('site.name')}`,
      body: wallPage({ rows, lang }),
      user,
      lang,
      active: 'wall',
      path: '/wall',
    }),
  );
});

app.get('/app', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/app')}`);
  const [treaties, stats] = await Promise.all([listMyTreaties(c.env.DB, user.id), platformStats(c.env.DB)]);
  const pending = treaties.filter((t) => t.my_status === 'joined' || t.my_status === 'pending');
  const rest = treaties.filter((t) => t.my_status !== 'joined' && t.my_status !== 'pending');
  return c.html(
    layout({
      title: `${makeT(lang)('nav.app')} · ${makeT(lang)('site.name')}`,
      body: appPage({ user, treaties: rest, invited: pending, stats, lang }),
      user,
      lang,
      active: 'app',
      path: '/app',
    }),
  );
});

app.get('/app/new', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/app/new')}`);
  return c.html(
    layout({
      title: `${makeT(lang)('new.title')} · ${makeT(lang)('site.name')}`,
      body: newPage({ user, lang }),
      user,
      lang,
      active: 'app',
      path: '/app/new',
      script: '<script type="module" src="/js/draft.js?v=9"></script>',
    }),
  );
});

app.get('/t/:code', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  const raw = await getTreatyByCode(c.env.DB, c.req.param('code'));
  if (!raw) return c.html(notFoundPage({ user, lang }), 404);
  const t = await decorate(c.env.DB, raw, user ? user.id : null);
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

  const url = `${origin(c)}/t/${t.code}`;

  c.executionCtx.waitUntil(c.env.DB.prepare('UPDATE treaties SET views = views + 1 WHERE id = ?').bind(t.id).run());

  return c.html(
    layout({
      title: `${t.title} · ${t.code}`,
      desc: `${t.parties.map((p) => '@' + p.nickname).join(' / ')} — ${t.title}`,
      body: treatyPage({
        treaty: t,
        events,
        user,
        myParty,
        lang,
        extra: {
          fingerprint: fp,
          url,
          shareText: shareCaption(lang, t, url),
          canCheckin,
          daysAlive,
          charges,
          pending: t.parties.filter((p) => p.status === 'pending'),
        },
      }),
      user,
      lang,
      path: `/t/${t.code}`,
    }),
  );
});

app.get('/t/:code/sign', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/t/' + c.req.param('code') + '/sign')}`);
  const rawT = await getTreatyByCode(c.env.DB, c.req.param('code'));
  if (!rawT) return c.html(notFoundPage({ user, lang }), 404);
  const t = await decorate(c.env.DB, rawT);
  const myParty = await getParty(c.env.DB, t.id, user.id);
  if (!myParty || myParty.status === 'exited' || myParty.status === 'pending') return c.redirect(`/t/${t.code}`);
  if (myParty.status === 'signed') return c.redirect(`/t/${t.code}/card`);
  return c.html(
    layout({
      title: `${t.title} · ${t.code}`,
      body: signPage({ treaty: t, user, lang }),
      user,
      lang,
      path: `/t/${t.code}/sign`,
      script: '<script type="module" src="/js/sign.js?v=9"></script>',
    }),
  );
});

app.get('/t/:code/card', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  if (!user) return c.redirect(`/login?next=${encodeURIComponent('/t/' + c.req.param('code') + '/card')}`);
  const rawT = await getTreatyByCode(c.env.DB, c.req.param('code'));
  if (!rawT) return c.html(notFoundPage({ user, lang }), 404);
  const t = await decorate(c.env.DB, rawT);
  const myParty = await getParty(c.env.DB, t.id, user.id);
  if (!myParty || myParty.status === 'exited' || myParty.status === 'pending') return c.redirect(`/t/${t.code}`);
  t.fp = await fingerprint(`${t.code}|${t.creator_id}|${t.sealed_at || 0}`);
  return c.html(
    layout({
      title: `${makeT(lang)('card.title')} · ${t.code}`,
      body: cardPage({ treaty: t, user, lang }),
      user,
      lang,
      path: `/t/${t.code}/card`,
    }),
  );
});

app.get('/u/:nickname', async (c) => {
  const lang = c.get('lang');
  const user = await currentUser(c);
  const nick = decodeURIComponent(c.req.param('nickname'));
  const profile = await c.env.DB.prepare('SELECT * FROM users WHERE nickname = ?').bind(nick).first();
  if (!profile) return c.html(notFoundPage({ user, lang }), 404);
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
      title: makeT(lang)('profile.title', { nick: profile.nickname }),
      body: profilePage({ profile: publicUser(profile), treaties: results || [], lang }),
      user,
      lang,
      path: `/u/${profile.nickname}`,
    }),
  );
});

app.get('/share/:token', async (c) => {
  const lang = c.get('lang');
  const token = c.req.param('token');
  const user = await currentUser(c);
  const rawT = await c.env.DB.prepare('SELECT * FROM treaties WHERE card_token = ?').bind(token).first();
  if (!rawT) return c.redirect('/');
  const t = await decorate(c.env.DB, rawT);
  c.executionCtx.waitUntil(c.env.DB.prepare('UPDATE treaties SET views = views + 1 WHERE id = ?').bind(t.id).run());
  const img = `${origin(c)}/card/${token}.png`;
  const T = makeT(lang);
  return c.html(
    layout({
      title: `${t.title} · ${t.code}`,
      desc: `${t.parties.map((p) => '@' + p.nickname).join(' / ')} — ${t.title}`,
      body: sharePage({ treaty: t, lang, ogImage: img }),
      user,
      lang,
      path: `/share/${token}`,
      og: {
        title: `《${t.title}》${t.code}`,
        desc: `${t.parties.map((p) => '@' + p.nickname).join(' × ')} | ${T('tc.clauses', { n: (t.clauses.length + t.optional.length + t.extra_clauses.length) })} · ${T('tc.penalties', { n: t.penalties.length })}`,
        image: img,
      },
    }),
  );
});

app.get('/card/:name', async (c) => {
  const token = c.req.param('name').replace(/\.(png|jpg|jpeg)$/i, '');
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
  if (new URL(c.req.url).pathname.startsWith('/api/')) return c.json({ error: 'not found' }, 404);
  const user = await currentUser(c);
  return c.html(notFoundPage({ user, lang: c.get('lang') || DEFAULT_LOCALE }), 404);
});

app.onError((err, c) => {
  const status = err.status || 500;
  if (new URL(c.req.url).pathname.startsWith('/api/')) {
    const lang = c.get('lang') || DEFAULT_LOCALE;
    const msg = err.code ? makeT(lang)(err.code, err.vars) : err.message || 'error';
    return c.json({ error: msg, code: err.code || null }, status);
  }
  return c.text(err.message || 'error', status);
});

export default app;
