/* Panal Game AI · modo servidor propio
   Dentro de Claude el juego usa la base del artefacto. En el sitio propio (panallabs.com.mx)
   y en las apps, esta pieza ofrece lo mismo (ranking, opiniones e identidad del jugador)
   hablando con la API del servidor del juego. */
(() => {
 const host = location.hostname;
 const own = /(^|\.)panallabs\.com\.mx$/.test(host) || /^panal-game\.[a-z0-9-]+\.workers\.dev$/.test(host);
 const app = !!window.Capacitor && !own;
 const dev = localStorage.getItem('panal-api-dev');
 if (window.claude && !own && !app) return; // dentro de Claude: no hace nada
 if (!own && !app && !dev) return;
 const API = own ? '' : dev || 'https://juego.panallabs.com.mx';
 // identidad del jugador: id público + clave secreta, guardados en este dispositivo
 let me = null; try { me = JSON.parse(localStorage.getItem('panal-player') || 'null'); } catch (e) {}
 if (!me || !me.id || !me.key) {
  const r = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, '0')).join(''); };
  me = {id: 'p' + r(8), key: r(24)}; localStorage.setItem('panal-player', JSON.stringify(me));
 }
 // clave de creador: se guarda una sola vez abriendo el sitio con ?admin=CLAVE
 try { const q = new URLSearchParams(location.search).get('admin'); if (q) { localStorage.setItem('panal-admin', q); history.replaceState(null, '', location.pathname); } } catch (e) {}
 const admin = () => localStorage.getItem('panal-admin') || '';
 const call = async (method, path, body, auth) => {
  const h = {'Content-Type': 'application/json'};
  if (auth === 'admin') h.Authorization = 'Bearer ' + admin(); else h['X-Player'] = me.id + ':' + me.key;
  const r = await fetch(API + '/api/' + path, {method, headers: h, body: body ? JSON.stringify(body) : undefined});
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.status === 204 ? null : r.json();
 };
 const snapOf = (id, data) => ({id, exists: !!data, data: () => data ? Object.freeze({...data}) : undefined, metadata: {fromCache: false}});
 const parse = path => { const [col, id] = path.split('/'); return {col, id}; };
 function collection(col) {
  const st = {order: null, lim: 100};
  const q = {
   orderBy(f, dir) { st.order = [f, dir]; return q; },
   limit(n) { st.lim = n; return q; },
   async get() { if (col === 'feedback' && !admin()) throw new Error('solo el creador'); const rows = await call('GET', `${col}?limit=${st.lim}`, null, col === 'feedback' ? 'admin' : ''); return {docs: rows.map(r => snapOf(r.id, r.data))}; },
   onSnapshot(cb, err) { // sondeo cada 20 s (y al volver a la pestaña)
    let dead = false, t = null;
    const tick = async () => { if (dead) return; try { cb(await q.get()); } catch (e) { if (err) err(e); if (col === 'feedback') { dead = true; return; } } t = setTimeout(tick, 20000); };
    const vis = () => { if (!document.hidden && !dead) { clearTimeout(t); tick(); } };
    document.addEventListener('visibilitychange', vis); tick();
    return () => { dead = true; clearTimeout(t); document.removeEventListener('visibilitychange', vis); };
   }
  };
  return q;
 }
 const db = Object.freeze({
  collection,
  doc(path) {
   const {col, id} = parse(path);
   return {
    async get() { const r = await call('GET', `${col}/${id}`); return snapOf(id, r && r.data); },
    async set(data) { await call('PUT', `${col}/${id}`, data); },
    async delete() { await call('DELETE', `${col}/${id}`); }
   };
  }
 });

 // micrófono para el duelo de voz: Web Speech en Chrome, o el plugin de voz en la app
 function dictation() {
  const H = {p: [], f: [], s: []}, emit = (k, v) => H[k].forEach(fn => { try { fn(v); } catch (e) {} });
  const api = {onPartial: fn => H.p.push(fn), onFinal: fn => H.f.push(fn), onState: fn => H.s.push(fn)};
  const CP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.SpeechRecognition;
  if (CP) {
   let on = false, last = '';
   CP.addListener('partialResults', d => { last = (d.matches && d.matches[0]) || ''; if (last) emit('p', {text: last}); });
   CP.addListener('listeningState', d => { if (d.status === 'stopped') { if (last) emit('f', {text: last}); last = ''; if (on) setTimeout(() => on && CP.start({language: 'es-MX', partialResults: true, popup: false}).catch(() => {}), 250); else emit('s', {state: 'idle'}); } });
   api.start = async () => { const p = await CP.requestPermissions(); if (p.speechRecognition !== 'granted') throw {code: 'not_granted'}; on = true; emit('s', {state: 'listening'}); await CP.start({language: 'es-MX', partialResults: true, popup: false}); };
   api.stop = async () => { on = false; try { await CP.stop(); } catch (e) {} emit('s', {state: 'idle'}); };
   return Object.freeze(api);
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  let rec = null, on = false;
  const make = () => {
   rec = new SR(); rec.lang = 'es-MX'; rec.interimResults = true; rec.continuous = true;
   rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript.trim(); if (t) emit(e.results[i].isFinal ? 'f' : 'p', {text: t}); } };
   rec.onend = () => { if (on) { try { rec.start(); } catch (e) {} } else emit('s', {state: 'idle'}); };
  };
  api.start = () => new Promise((ok, no) => {
   if (!rec) make(); on = true;
   rec.onstart = () => { emit('s', {state: 'listening'}); ok(); };
   rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { on = false; no({code: 'not_granted'}); emit('s', {state: 'idle', reason: 'not_granted'}); } };
   try { rec.start(); } catch (e) { ok(); }
  });
  api.stop = async () => { on = false; try { rec && rec.stop(); } catch (e) {} };
  return Object.freeze(api);
 }

 // ---- cuenta de Google y progreso en la nube ----
 let acct = null; try { acct = JSON.parse(localStorage.getItem('panal-account') || 'null'); } catch (e) {}
 let cfg = null;
 const AUTH = {
  get account() { return acct; },
  async config() { if (!cfg) { try { cfg = await (await fetch(API + '/api/config')).json(); } catch (e) { cfg = {}; } } return cfg; },
  async loginGoogle(credential) {
   const r = await call('POST', 'auth/google', {credential});
   if (r.id !== me.id) { // la cuenta ya existía: este dispositivo pasa a usar ese jugador
    try { await call('DELETE', 'ranking/' + me.id); } catch (e) {}
    me = {id: r.id, key: r.key}; localStorage.setItem('panal-player', JSON.stringify(me));
   }
   acct = {email: r.email, at: Date.now()}; localStorage.setItem('panal-account', JSON.stringify(acct));
   return {isNew: r.isNew, switched: !!r.key};
  },
  logout() { acct = null; localStorage.removeItem('panal-account'); try { window.google && google.accounts.id.disableAutoSelect(); } catch (e) {} },
  async cloudGet() { const r = await call('GET', 'save/' + me.id); return r.data; },
  async cloudPut(state) { const r = await call('PUT', 'save/' + me.id, {state}); acct && (acct.sync = r.at, localStorage.setItem('panal-account', JSON.stringify(acct))); return r.at; },
  cloudBeacon(state) { try { fetch(API + '/api/save/' + me.id, {method: 'PUT', keepalive: true, headers: {'Content-Type': 'application/json', 'X-Player': me.id + ':' + me.key}, body: JSON.stringify({state})}); } catch (e) {} }
 };
 window.PANAL_AUTH = AUTH;
 const DICT = dictation();
 const user = Object.freeze({id: async () => me.id});
 window.claude = Object.freeze({use: name => Promise.resolve(name === 'db' ? db : name === 'user' ? user : name === 'dictation' ? DICT : null)});
 if (app) window.PANAL_MEDIA = API + '/'; // en la app los videos se ven desde el servidor (la app pesa menos)
 window.PANAL_SELFHOST = {api: API || location.origin, player: me.id, app};
})();
