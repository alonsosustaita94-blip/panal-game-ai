// Panal Game AI · servidor del juego (sin dependencias, Node 18+)
// Sirve el juego (carpeta public/) y una API pequeña para el ranking y las opiniones.
// Datos en archivos JSON dentro de DATA_DIR. Variables: PORT, DATA_DIR, ADMIN_KEY, PUBLIC_DIR.
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const PORT = +process.env.PORT || 8080;
const ROOT = path.resolve(process.env.PUBLIC_DIR || path.join(__dirname, '..', 'public'));
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, 'data'));
const ADMIN = process.env.ADMIN_KEY || '';
const ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost', 'ionic://localhost'];
fs.mkdirSync(DATA, {recursive: true});

/* ---------- almacenamiento ---------- */
const stores = {};
function store(name) {
 if (stores[name]) return stores[name];
 const file = path.join(DATA, name + '.json'); let data = {};
 try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {}
 let t = null;
 const s = {data, save() { clearTimeout(t); t = setTimeout(() => { const tmp = file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(data)); fs.renameSync(tmp, file); }, 300); }};
 return (stores[name] = s);
}
const keys = store('players'); // id -> hash de la clave del jugador
const hash = k => crypto.createHash('sha256').update(String(k)).digest('hex');
function player(req) { // "X-Player: id:clave". El primer uso registra la clave.
 const h = String(req.headers['x-player'] || ''), i = h.indexOf(':');
 if (i < 2) return null;
 const id = h.slice(0, i), key = h.slice(i + 1);
 if (!/^p[0-9a-f]{16}$/.test(id) || !/^[0-9a-f]{48}$/.test(key)) return null;
 const kh = hash(key), cur = keys.data[id];
 if (!cur) { keys.data[id] = [kh]; keys.save(); return id; }
 const list = Array.isArray(cur) ? cur : [cur];
 return list.some(h => crypto.timingSafeEqual(Buffer.from(h), Buffer.from(kh))) ? id : null;
}
function newKey(id) { // otra llave para el mismo jugador (un dispositivo nuevo)
 const key = crypto.randomBytes(24).toString('hex'), cur = keys.data[id];
 const list = Array.isArray(cur) ? cur : cur ? [cur] : [];
 keys.data[id] = [...list, hash(key)].slice(-12); keys.save(); return key;
}
/* ---------- cuentas de Google ---------- */
let CONFIG = {}; try { CONFIG = JSON.parse(fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8')); } catch (e) {}
const GID = process.env.GOOGLE_CLIENT_ID || CONFIG.googleClientId || '';
const accounts = store('accounts'); // sub de Google -> {id, email, at}
async function verifyGoogle(cred) {
 if (!GID || typeof cred !== 'string' || cred.length > 4096) return null;
 const r = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(cred));
 if (!r.ok) return null;
 const t = await r.json();
 if (t.aud !== GID || !['accounts.google.com', 'https://accounts.google.com'].includes(t.iss)) return null;
 if (+t.exp * 1000 < Date.now() || String(t.email_verified) !== 'true' || !t.sub) return null;
 return {sub: String(t.sub), email: String(t.email || '').slice(0, 120)};
}
const mask = e => { const [u, d] = String(e).split('@'); return d ? u.slice(0, 2) + '•••@' + d : ''; };
/* ---------- progreso en la nube ---------- */
const SAVES = path.join(DATA, 'saves'); fs.mkdirSync(SAVES, {recursive: true});
const saveFile = id => path.join(SAVES, id + '.json');
function isAdmin(req) {
 const a = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
 if (!ADMIN || !a || a.length !== ADMIN.length) return false;
 return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(ADMIN));
}

/* ---------- validación ---------- */
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, n);
const int = (v, max) => Math.max(0, Math.min(max, Math.floor(+v || 0)));
function cleanRank(d) {
 return {name: str(d.name, 16), xp: int(d.xp, 1e7), stars: int(d.stars, 1e4), boss: int(d.boss, 100), nyx: int(d.nyx, 100), rank: str(d.rank, 24), title: str(d.title, 24), frame: str(d.frame, 24), skin: str(d.skin, 24), acc: str(d.acc, 24), ts: Date.now()};
}
function cleanFb(d) {
 const items = (Array.isArray(d.items) ? d.items : []).slice(-40).map(x => ({
  at: int(x.at, 4e12), ctx: str(x.ctx, 10), info: str(x.info, 80), rate: int(x.rate, 5),
  likes: (Array.isArray(x.likes) ? x.likes : []).slice(0, 12).map(t => str(t, 30)),
  fix: (Array.isArray(x.fix) ? x.fix : []).slice(0, 12).map(t => str(t, 30)),
  text: str(x.text, 500), lv: int(x.lv, 99), planet: str(x.planet, 40), ms: int(x.ms, 999), age: str(x.age, 6), plat: str(x.plat, 6)
 }));
 return {items, n: int(d.n, 1e5), last: Date.now(), name: str(d.name, 30)};
}

/* ---------- límites de uso ---------- */
const hits = new Map();
function limited(req, max) {
 const ip = String(req.headers['x-real-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress), now = Date.now();
 const h = hits.get(ip) || {n: 0, t: now}; if (now - h.t > 60000) { h.n = 0; h.t = now; }
 h.n++; hits.set(ip, h); return h.n > max;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (now - v.t > 120000) hits.delete(k); }, 60000).unref();

/* ---------- API ---------- */
function send(res, code, obj, extra) { const b = obj == null ? '' : JSON.stringify(obj); res.writeHead(code, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra}); res.end(b); }
function body(req, max = 64000) {
 return new Promise((ok, no) => { let s = ''; req.on('data', c => { s += c; if (s.length > max) { no(new Error('big')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { no(e); } }); });
}
async function api(req, res, url) {
 const [, , col, id] = url.pathname.split('/'); // /api/col/id
 if (!['ranking', 'feedback', 'health', 'config', 'auth', 'save'].includes(col)) return send(res, 404, {error: 'no'});
 if (col === 'health') return send(res, 200, {ok: true});
 if (col === 'config') return send(res, 200, {googleClientId: GID});
 if (col === 'auth') return auth(req, res, id);
 if (col === 'save') return cloud(req, res, id);
 if (limited(req, req.method === 'GET' ? 240 : 40)) return send(res, 429, {error: 'despacio'});
 const st = store(col);
 if (!id) { // listas
  if (req.method !== 'GET') return send(res, 405, {error: 'no'});
  const lim = int(url.searchParams.get('limit') || 100, 500);
  if (col === 'ranking') return send(res, 200, Object.entries(st.data).map(([id, data]) => ({id, data})).sort((a, b) => b.data.xp - a.data.xp).slice(0, lim));
  if (!isAdmin(req)) return send(res, 403, {error: 'solo el creador'});
  return send(res, 200, [{id: '_creador', data: {items: []}}, ...Object.entries(st.data).map(([id, data]) => ({id, data})).sort((a, b) => b.data.last - a.data.last).slice(0, lim)]);
 }
 const who = player(req);
 if (req.method === 'GET') {
  if (col === 'feedback' && who !== id && !isAdmin(req)) return send(res, 403, {error: 'no'});
  return send(res, 200, {id, data: st.data[id] || null});
 }
 if (who !== id) return send(res, 403, {error: 'no'});
 if (req.method === 'DELETE') { delete st.data[id]; st.save(); return send(res, 204); }
 if (req.method === 'PUT') {
  let d; try { d = await body(req); } catch (e) { return send(res, 400, {error: 'datos'}); }
  st.data[id] = col === 'ranking' ? cleanRank(d) : cleanFb(d); st.save();
  return send(res, 200, {ok: true});
 }
 send(res, 405, {error: 'no'});
}

async function auth(req, res, what) {
 if (req.method !== 'POST') return send(res, 405, {error: 'no'});
 if (limited(req, 20)) return send(res, 429, {error: 'despacio'});
 const who = player(req);
 if (what === 'logout') return send(res, 200, {ok: true});
 if (what !== 'google') return send(res, 404, {error: 'no'});
 let d; try { d = await body(req); } catch (e) { return send(res, 400, {error: 'datos'}); }
 let g = null; try { g = await verifyGoogle(d.credential); } catch (e) {}
 if (!g) return send(res, 401, {error: 'Google no confirmó la cuenta'});
 const acc = accounts.data[g.sub];
 if (acc) { // cuenta existente: este dispositivo recibe su propia llave
  acc.email = g.email; acc.at = Date.now(); accounts.save();
  const key = who === acc.id ? null : newKey(acc.id);
  return send(res, 200, {id: acc.id, key, email: mask(g.email), isNew: false});
 }
 if (!who) return send(res, 403, {error: 'no'});
 accounts.data[g.sub] = {id: who, email: g.email, at: Date.now(), created: Date.now()}; accounts.save();
 return send(res, 200, {id: who, key: null, email: mask(g.email), isNew: true});
}
async function cloud(req, res, id) {
 const who = player(req);
 if (!id || who !== id) return send(res, 403, {error: 'no'});
 const linked = Object.values(accounts.data).some(a => a.id === id);
 if (!linked) return send(res, 403, {error: 'Inicia sesión con Google para guardar en la nube'});
 if (req.method === 'GET') { fs.readFile(saveFile(id), 'utf8', (e, t) => { let v = null; try { v = e ? null : JSON.parse(t); } catch (x) {} send(res, 200, {data: v}); }); return; }
 if (req.method === 'PUT') {
  let d; try { d = await body(req, 600000); } catch (e) { return send(res, 400, {error: 'datos'}); }
  if (!d || typeof d.state !== 'object' || typeof d.state.ms !== 'object') return send(res, 400, {error: 'datos'});
  fs.mkdirSync(SAVES, {recursive: true}); const tmp = saveFile(id) + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({state: d.state, at: Date.now()})); fs.renameSync(tmp, saveFile(id));
  return send(res, 200, {ok: true, at: Date.now()});
 }
 send(res, 405, {error: 'no'});
}

/* ---------- archivos del juego ---------- */
const TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8'};
function file(req, res, url) {
 let p = decodeURIComponent(url.pathname); if (p.endsWith('/')) p += 'index.html';
 const f = path.join(ROOT, path.normalize(p));
 if (!f.startsWith(ROOT + path.sep) && f !== ROOT) { res.writeHead(403); return res.end(); }
 fs.stat(f, (e, s) => {
  if (e || !s.isFile()) { res.writeHead(404, {'Content-Type': 'text/plain; charset=utf-8'}); return res.end('No encontrado'); }
  const ext = path.extname(f).toLowerCase(), type = TYPES[ext] || 'application/octet-stream';
  const cache = ext === '.html' || f.endsWith('sw.js') ? 'no-cache' : /\.(js|css)$/.test(ext) ? 'public, max-age=3600' : 'public, max-age=604800';
  const etag = `"${s.size.toString(16)}-${s.mtimeMs.toString(16)}"`;
  const head = {'Content-Type': type, 'Cache-Control': cache, ETag: etag, 'Accept-Ranges': 'bytes'};
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, head); return res.end(); }
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range) { // los videos necesitan pedir partes del archivo
   let a = range[1] === '' ? s.size - +range[2] : +range[1], b = range[1] !== '' && range[2] !== '' ? +range[2] : s.size - 1;
   if (a < 0 || a >= s.size || b < a) { res.writeHead(416, {'Content-Range': `bytes */${s.size}`}); return res.end(); }
   b = Math.min(b, s.size - 1);
   res.writeHead(206, {...head, 'Content-Range': `bytes ${a}-${b}/${s.size}`, 'Content-Length': b - a + 1});
   if (req.method === 'HEAD') return res.end();
   return fs.createReadStream(f, {start: a, end: b}).pipe(res);
  }
  res.writeHead(200, {...head, 'Content-Length': s.size});
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(f).pipe(res);
 });
}

http.createServer((req, res) => {
 const url = new URL(req.url, 'http://x');
 res.setHeader('X-Content-Type-Options', 'nosniff');
 res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
 if (url.pathname.startsWith('/api/')) {
  const o = req.headers.origin;
  if (o && ORIGINS.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Player, Authorization'); res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS'); }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  return api(req, res, url).catch(() => send(res, 500, {error: 'error'}));
 }
 if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
 file(req, res, url);
}).listen(PORT, '127.0.0.1', () => console.log(`Panal Game AI en http://127.0.0.1:${PORT} (juego: ${ROOT})`));
