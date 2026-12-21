// Panal Game AI · versión para Cloudflare Workers
// Sirve el juego directamente desde el repositorio de GitHub (carpeta public/, rama main)
// y ofrece la misma API que server/server.js, guardando los datos en Workers KV (binding DB).
// Secretos/variables: ADMIN_KEY (secreto), GOOGLE_CLIENT_ID.
const REPO = 'https://raw.githubusercontent.com/alonsosustaita94-blip/panal-game-ai/main/public';
const ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost', 'ionic://localhost'];
const TYPES = {html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', mp4: 'video/mp4', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', woff2: 'font/woff2', ico: 'image/x-icon', webmanifest: 'application/manifest+json', txt: 'text/plain; charset=utf-8'};

const enc = new TextEncoder();
async function hash(s) { const b = await crypto.subtle.digest('SHA-256', enc.encode(String(s))); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function same(a, b) { a = String(a); b = String(b); if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; }
const rnd = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); };
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, n);
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
const mask = e => { const [u, d] = String(e).split('@'); return d ? u.slice(0, 2) + '•••@' + d : ''; };
function cleanRank(d) { return {name: str(d.name, 16), xp: int(d.xp, 1e7), stars: int(d.stars, 1e4), boss: int(d.boss, 100), nyx: int(d.nyx, 100), rank: str(d.rank, 24), title: str(d.title, 24), frame: str(d.frame, 24), skin: str(d.skin, 24), acc: str(d.acc, 24), ts: Date.now()}; }
function cleanFb(d) {
 const items = (Array.isArray(d.items) ? d.items : []).slice(-40).map(x => ({
  at: int(x.at, 4e12), ctx: str(x.ctx, 10), info: str(x.info, 80), rate: int(x.rate, 5),
  likes: (Array.isArray(x.likes) ? x.likes : []).slice(0, 12).map(t => str(t, 30)),
  fix: (Array.isArray(x.fix) ? x.fix : []).slice(0, 12).map(t => str(t, 30)),
  text: str(x.text, 500), lv: int(x.lv, 99), planet: str(x.planet, 40), ms: int(x.ms, 999), age: str(x.age, 6), plat: str(x.plat, 6)
 }));
 return {items, n: int(d.n, 1e5), last: Date.now(), name: str(d.name, 30)};
}
const J = (code, obj) => new Response(obj == null ? null : JSON.stringify(obj), {status: code, headers: {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}});
async function body(req, max = 64000) { const t = await req.text(); if (t.length > max) throw new Error('big'); return JSON.parse(t || '{}'); }

/* ---------- datos en KV ---------- */
const getJ = async (env, k) => { try { return JSON.parse(await env.DB.get(k) || 'null'); } catch (e) { return null; } };
const putJ = (env, k, v) => env.DB.put(k, JSON.stringify(v));
async function player(req, env) {
 const h = String(req.headers.get('x-player') || ''), i = h.indexOf(':');
 if (i < 2) return null;
 const id = h.slice(0, i), key = h.slice(i + 1);
 if (!/^p[0-9a-f]{16}$/.test(id) || !/^[0-9a-f]{48}$/.test(key)) return null;
 const kh = await hash(key), list = await getJ(env, 'pk:' + id);
 if (!list) { await putJ(env, 'pk:' + id, [kh]); return id; }
 return list.some(x => same(x, kh)) ? id : null;
}
async function newKey(env, id) { const key = rnd(24), list = await getJ(env, 'pk:' + id) || []; await putJ(env, 'pk:' + id, [...list, await hash(key)].slice(-12)); return key; }
const isAdmin = (req, env) => { const a = String(req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''); return !!env.ADMIN_KEY && !!a && same(a, env.ADMIN_KEY); };

async function verifyGoogle(env, cred) {
 const GID = env.GOOGLE_CLIENT_ID || '';
 if (!GID || typeof cred !== 'string' || cred.length > 4096) return null;
 const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
 if (!r.ok) return null;
 const t = await r.json();
 if (t.aud !== GID || !['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)) return null;
 if (+t.exp * 1000 < Date.now() || String(t.email_verified) !== 'true' || !t.sub) return null;
 return {sub: String(t.sub), email: String(t.email || '').slice(0, 120)};
}

async function api(req, env, url) {
 const [, , col, id] = url.pathname.split('/');
 if (!['ranking', 'feedback', 'health', 'config', 'auth', 'save'].includes(col)) return J(404, {error: 'no'});
 if (col === 'health') return J(200, {ok: true, host: 'cloudflare'});
 if (col === 'config') return J(200, {googleClientId: env.GOOGLE_CLIENT_ID || ''});
 if (col === 'auth') return auth(req, env, id);
 if (col === 'save') return cloud(req, env, id);
 const all = (await getJ(env, col)) || {};
 if (!id) {
  if (req.method !== 'GET') return J(405, {error: 'no'});
  const lim = int(url.searchParams.get('limit') || 100, 500);
  if (col === 'ranking') return J(200, Object.entries(all).map(([id, data]) => ({id, data})).sort((a, b) => b.data.xp - a.data.xp).slice(0, lim));
  if (!isAdmin(req, env)) return J(403, {error: 'solo el creador'});
  return J(200, [{id: '_creador', data: {items: []}}, ...Object.entries(all).map(([id, data]) => ({id, data})).sort((a, b) => b.data.last - a.data.last).slice(0, lim)]);
 }
 const who = await player(req, env);
 if (req.method === 'GET') {
  if (col === 'feedback' && who !== id && !isAdmin(req, env)) return J(403, {error: 'no'});
  return J(200, {id, data: all[id] || null});
 }
 if (who !== id) return J(403, {error: 'no'});
 if (req.method === 'DELETE') { delete all[id]; await putJ(env, col, all); return J(204); }
 if (req.method === 'PUT') {
  let d; try { d = await body(req); } catch (e) { return J(400, {error: 'datos'}); }
  all[id] = col === 'ranking' ? cleanRank(d) : cleanFb(d); await putJ(env, col, all);
  return J(200, {ok: true});
 }
 return J(405, {error: 'no'});
}
async function auth(req, env, what) {
 if (req.method !== 'POST') return J(405, {error: 'no'});
 const who = await player(req, env);
 if (what === 'logout') return J(200, {ok: true});
 if (what !== 'google') return J(404, {error: 'no'});
 let d; try { d = await body(req); } catch (e) { return J(400, {error: 'datos'}); }
 let g = null; try { g = await verifyGoogle(env, d.credential); } catch (e) {}
 if (!g) return J(401, {error: 'Google no confirmó la cuenta'});
 const acc = await getJ(env, 'acc:' + g.sub);
 if (acc) {
  acc.email = g.email; acc.at = Date.now(); await putJ(env, 'acc:' + g.sub, acc);
  const key = who === acc.id ? null : await newKey(env, acc.id);
  return J(200, {id: acc.id, key, email: mask(g.email), isNew: false});
 }
 if (!who) return J(403, {error: 'no'});
 await putJ(env, 'acc:' + g.sub, {id: who, email: g.email, at: Date.now(), created: Date.now()});
 await env.DB.put('lnk:' + who, g.sub);
 return J(200, {id: who, key: null, email: mask(g.email), isNew: true});
}
async function cloud(req, env, id) {
 const who = await player(req, env);
 if (!id || who !== id) return J(403, {error: 'no'});
 if (!(await env.DB.get('lnk:' + id))) return J(403, {error: 'Inicia sesión con Google para guardar en la nube'});
 if (req.method === 'GET') return J(200, {data: await getJ(env, 'save:' + id)});
 if (req.method === 'PUT') {
  let d; try { d = await body(req, 600000); } catch (e) { return J(400, {error: 'datos'}); }
  if (!d || typeof d.state !== 'object' || typeof d.state.ms !== 'object') return J(400, {error: 'datos'});
  await putJ(env, 'save:' + id, {state: d.state, at: Date.now()});
  return J(200, {ok: true, at: Date.now()});
 }
 return J(405, {error: 'no'});
}

/* ---------- archivos del juego (desde GitHub) ---------- */
async function file(req, url) {
 let p = decodeURIComponent(url.pathname); if (p.endsWith('/')) p += 'index.html';
 if (p.includes('..') || p.includes('\\')) return new Response('No', {status: 403});
 const ext = (p.split('/').pop().split('.')[1] ? p.split('.').pop() : '').toLowerCase();
 if (!ext) return Response.redirect(url.origin + p + '/', 301);
 const html = ext === 'html', code = ext === 'js' || ext === 'css' || ext === 'webmanifest';
 const ttl = html || code ? 120 : 86400;
 const h = {}; const range = req.headers.get('range'); if (range) h.Range = range;
 const r = await fetch(REPO + p.split('/').map(encodeURIComponent).join('/'), {headers: h, cf: {cacheEverything: true, cacheTtl: ttl}});
 if (r.status === 404) return new Response('No encontrado', {status: 404, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
 const out = new Headers();
 for (const k of ['content-length', 'content-range', 'etag', 'accept-ranges']) { const v = r.headers.get(k); if (v) out.set(k, v); }
 out.set('Content-Type', TYPES[ext] || 'application/octet-stream');
 out.set('Cache-Control', html ? 'no-cache' : code ? 'public, max-age=300' : 'public, max-age=604800');
 out.set('Accept-Ranges', 'bytes');
 return new Response(req.method === 'HEAD' ? null : r.body, {status: r.status, headers: out});
}

export default {
 async fetch(req, env) {
  const url = new URL(req.url);
  let res;
  if (url.pathname.startsWith('/api/')) {
   if (req.method === 'OPTIONS') res = new Response(null, {status: 204});
   else { try { res = await api(req, env, url); } catch (e) { res = J(500, {error: 'error'}); } }
   const o = req.headers.get('origin');
   if (o && ORIGINS.includes(o)) { res = new Response(res.body, res); res.headers.set('Access-Control-Allow-Origin', o); res.headers.set('Vary', 'Origin'); res.headers.set('Access-Control-Allow-Headers', 'Content-Type, X-Player, Authorization'); res.headers.set('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS'); }
  } else if (req.method !== 'GET' && req.method !== 'HEAD') res = new Response(null, {status: 405});
  else res = await file(req, url);
  res = new Response(res.body, res);
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return res;
 }
};
