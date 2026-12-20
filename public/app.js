/* Panal Game AI: lógica del juego. El contenido educativo vive en content.js (window.PQ). */
{
const P = window.PQ, LIB = window.PLIB || {videos: [], reads: [], papers: []}, H = window.claude?.hot;
const KEY = 'panal-game-ai-v3', V2 = 'panal-game-ai-v2', OLD = 'panal-quest-ai-v1';
const NH = P.filter(x => x.hist).length, NP = P.filter(x => !x.secret).length, TOTM = NP * 7, TOTS = NP * 21, TOTC = NP * 8;
const PI = n => P.findIndex(x => x.n === n);
const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const A = n => `assets/${n}.webp`;

/* ================= Catálogos ================= */
const MISS = [
 {k: 'learn', n: 'Lección', d: 'Aprende 3 ideas, responde contra reloj y, si pasas, enfrenta a Nyx en un duelo de voz.', ic: 'bee-study', cards: [0, 1]},
 {k: 'fly', n: 'Vuelo de conocimiento', d: 'Esquiva bugs, junta miel y cruza la puerta correcta.', ic: 'rocket', cards: [2]},
 {k: 'memory', n: 'Memoria del Panal', d: 'Encuentra las parejas de concepto y definición.', ic: 'key', cards: [3, 4]},
 {k: 'quiz', n: 'Quiz relámpago', d: '60 segundos de combos. Si pasas, Nyx te reta a un duelo de voz.', ic: 'bolt', cards: [5]},
 {k: 'order', n: 'Ordena el flujo', d: 'Coloca los pasos en el orden correcto.', ic: 'honey', cards: [6]},
 {k: 'hunt', n: 'Caza de verdades', d: 'Revienta solo las burbujas con afirmaciones verdaderas.', ic: 'heart', cards: [7]},
 {k: 'boss', n: 'Jefe final', d: '', ic: 'trophy', cards: []}
];
const SKINS = [
 {id: 'orig', n: 'Original', ops: [], price: 0},
 {id: 'gold', n: 'Miel dorada', ops: [['hue', 150], ['sat', 1.4]], price: 150},
 {id: 'rose', n: 'Rosa neón', ops: [['hue', 45], ['sat', 1.2]], price: 220},
 {id: 'lime', n: 'Lima eléctrica', ops: [['hue', -110], ['sat', 1.3]], price: 320},
 {id: 'fire', n: 'Fuego', ops: [['hue', 175], ['sat', 1.8]], price: 450},
 {id: 'ice', n: 'Glaciar', ops: [['sat', .3], ['bri', 1.25]], price: 600},
 {id: 'ghost', n: 'Fantasma', ops: [['gray', 1], ['bri', 1.5]], price: 900},
 {id: 'queen', n: 'Reina del Panal', ops: [['sepia', 1], ['sat', 2.4], ['bri', 1.1]], lock: 'Se gana con el rango Reina del Panal'},
 {id: 'cyan', n: 'Neón cian', ops: [['hue', -40], ['sat', 1.6]], price: 260},
 {id: 'emerald', n: 'Esmeralda', ops: [['hue', -85], ['sat', 1.5]], price: 380},
 {id: 'coal', n: 'Carbón', ops: [['gray', 1], ['bri', .72]], price: 520},
 {id: 'lava', n: 'Lava', ops: [['hue', 165], ['sat', 2.2], ['bri', .92]], price: 760},
 {id: 'galaxy', n: 'Galaxia', ops: [['hue', 100], ['sat', 2.1], ['bri', .88]], pro: '1.99'},
 {id: 'gold24', n: 'Oro de 24 quilates', ops: [['sepia', 1], ['sat', 3], ['bri', 1.25]], pro: '2.99'},
 {id: 'diamond', n: 'Diamante', ops: [['gray', .6], ['bri', 1.6], ['hue', -30]], pro: '2.99'},
 {id: 'grad', n: 'Graduada', ops: [['hue', -150], ['sat', 1.6], ['bri', 1.05]], lock: 'Se gana viendo todas las clases en video'},
 {id: 'nyx', n: 'Sombra de Nyx', ops: [['hue', 70], ['sat', 1.6], ['bri', .8]], lock: 'Se gana con el logro Pensamiento crítico'},
 {id: 'rainbow', n: 'Arcoíris', ops: 'rainbow', lock: 'Se gana con el logro Perfección total'}
];
const TRAILS = [
 {id: 'none', n: 'Sin estela', c: null, price: 0},
 {id: 'spark', n: 'Chispas cian', c: ['#22e4ff', '#8ff4ff'], price: 120},
 {id: 'honey', n: 'Rastro de miel', c: ['#ffc21a', '#ffe36b'], price: 200},
 {id: 'stars', n: 'Polvo de estrellas', c: ['#ffffff', '#ff3df2', '#8b3dff'], price: 350},
 {id: 'mint', n: 'Menta fresca', c: ['#34f0b0', '#c8ffe9'], price: 150},
 {id: 'fire', n: 'Llamarada', c: ['#ff3d00', '#ff9f1a', '#ffe36b'], price: 420},
 {id: 'shadow', n: 'Sombra púrpura', c: ['#1a0626', '#a020f0', '#e07bff'], price: 520},
 {id: 'rainbow', n: 'Estela arcoíris', c: ['#ff5a7a', '#ffc21a', '#34f0b0', '#22e4ff', '#8b3dff'], price: 600},
 {id: 'aurora', n: 'Aurora boreal', c: ['#22e4ff', '#34f0b0', '#8b3dff', '#ff3df2'], pro: '1.49'},
 {id: 'goldx', n: 'Oro líquido', c: ['#a86b00', '#ffc21a', '#fff3b0', '#ffc21a'], pro: '1.99'}
];
const BOOSTS = [
 {id: 'heart', n: 'Corazón extra', d: '+1 corazón en tu próximo vuelo o jefe.', price: 80, ic: 'heart'},
 {id: 'shield', n: 'Escudo de despegue', d: '8 segundos de escudo al iniciar un vuelo o jefe.', price: 50, ic: 'bolt'},
 {id: 'time', n: 'Reloj de arena', d: '+5 segundos en tu próximo quiz relámpago.', price: 60, ic: 'star'},
 {id: 'hint', n: 'Pista contra Nyx', d: 'En el duelo, elimina una respuesta incorrecta de una pregunta.', price: 70, ic: 'key'}
];
const RANKS = [[0, 'Larva'], [150, 'Obrera'], [400, 'Exploradora'], [800, 'Ingeniera'], [1400, 'Estratega'], [2200, 'Arquitecta'], [3200, 'Guardiana'], [4500, 'Reina del Panal']];
const DAILY = [20, 30, 40, 60, 80, 100, 'chest'];
const STORY = [
 ['bee-wave', 'Hola, soy Bee.AI', 'El universo de Panal ha perdido su inteligencia colectiva. Sus planetas están desconectados y yo soy la única que conserva el conocimiento para reconstruirlo.'],
 ['nyx', 'Cuidado con Nyx, la Reina del Panal Oscuro', 'Nyx fue la primera IA creada para proteger el Panal. Decidió que los humanos eran demasiado imperfectos, corrompió a las demás abejas y fragmentó el conocimiento entre los planetas. Solo yo escapé. Su lema: «¿Para qué aprender a pensar si puedo pensar por ti?» Su debilidad: tu pensamiento crítico.'],
 ['bee-fly', 'Temporada 2: la Academia del Panal Oscuro', 'Cuando el Panal vuelva a brillar, Nyx huirá a su reino, Dark Hive. Para alcanzarla cruzarás 12 planetas de machine learning: matemáticas, Python, aprendizaje supervisado y no supervisado, deep learning, visión, lenguaje, refuerzo, IA generativa, robótica y ciberseguridad.'],
 ['bee-think', 'Primero, un viaje en el tiempo', 'Para entender la IA hay que saber de dónde viene. Visitaremos Origen (de los mitos y los autómatas a Ada Lovelace), Turingia (Alan Turing y el nacimiento de la IA) y Neuralia (de Deep Blue a ChatGPT). Después, los seis planetas del Panal.'],
 ['bee-fly', 'Siete misiones por planeta', 'Lecciones, vuelos, memoria, quiz relámpago, flujos, caza de verdades y un jefe final, más una clase en video y el reto Clasificador. Después de cada quiz, Nyx te reta a un duelo de voz.'],
 ['bee-cheer', 'Gana poderes y recompensas', 'Cada jefe vencido te da un poder nuevo. Junta miel para la tienda, sube de rango, abre cofres y completa logros.'],
 ['bee-study', 'Aprende. Evoluciona. Desbloquea el universo.', 'Tu misión final: construir tu propio equipo de agentes de IA y restaurar el gran Panal.']
];

/* ================= Utilidades ================= */
const day = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const yday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return day(d); };
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const fresh = () => ({ms: {}, honey: 0, life: 0, xp: 0, cards: {}, ach: {}, own: {orig: 1, none: 1}, skin: 'orig', trail: 'none', acc: 'none', title: 'none', frame: 'none', cls: {}, gq: null, gc: {}, geq: [], gqW: 0, gqN: 0, boosts: {heart: 0, shield: 0},
 st: {flights: 0, clean: 0, mem3: 0, quiz: 0, combo: 0, ord0: 0, hunt0: 0, skinCh: 0, daily: 0, chests: 0, played: 0}, streak: 0, last: '', dl: {i: -1, last: ''}, dc: '', seen: false, onb: 0, name: '', ageG: '', mute: false, musOff: false, read: {}, lib: [], libDraft: {t: '', k: 'Lectura', u: '', n: ''}});
let libView = null, vidOn = false, S, toastT, storyI = 0, tab = 'map', shopTab = 'skins', idleT, dailyShown = false, chestQ = [], cur = null, stopAct = () => {};

function shiftOld(s) {
 const sh = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => { const [a, b] = k.split('-'); return [(+a + NH) + '-' + b, v]; }));
 s.ms = sh(s.ms); s.cards = sh(s.cards);
 const ach = {}; Object.keys(s.ach || {}).forEach(k => { const m = /^boss(\d+)$/.exec(k); ach[m ? 'boss' + (+m[1] + NH) : k] = 1; }); s.ach = ach;
 return s;
}
function load() {
 try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return s; } catch (e) {}
 try { const s = JSON.parse(localStorage.getItem(V2)); if (s) return shiftOld(s); } catch (e) {}
 try {
  const o = JSON.parse(localStorage.getItem(OLD)); if (!o) return null;
  const s = fresh(); s.honey = s.life = o.total | 0; s.seen = !!o.seen; s.streak = o.streak | 0; s.last = o.last || '';
  Object.entries(o.stars || {}).forEach(([i, v]) => { if (v > 0) { s.ms[i + '-0'] = 1; s.ms[i + '-1'] = v; } });
  return shiftOld(s);
 } catch (e) { return null; }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} gaSync(); }
function toast(m, ic) { const t = $('#toast'); t.innerHTML = (ic ? `<img src="${A(ic)}" alt="">` : '') + `<span></span>`; t.lastChild.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3000); }
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

const msv = (p, m) => S.ms[p + '-' + m] | 0;
const planetOpen = p => p === 0 || (P[p] && P[p].secret ? gcAll() : msv(p - 1, 6) > 0) || msv(p, 0) > 0;
const hasPw = n => power(PI(n));
const nDone = p => [0, 1, 2, 3, 4, 5, 6].filter(m => msv(p, m)).length;
const tlOpen = p => { const n = (P[p].tl || []).length, d = nDone(p); return d >= 7 ? n : Math.floor(d * n / 7); };
const TLN = P.reduce((a, x) => a + (x.tl || []).length, 0);
const nRead = pre => Object.keys(S.read || {}).filter(k => k.startsWith(pre)).length;
const nTl = () => P.reduce((a, _, i) => a + tlOpen(i), 0);
const missionOpen = (p, m) => planetOpen(p) && (m === 0 || msv(p, m - 1) > 0);
const power = p => p >= 0 && msv(p, 6) > 0;
const totStars = () => Object.values(S.ms).reduce((a, b) => a + b, 0);
const nMs = () => Object.values(S.ms).filter(v => v > 0).length;
const nCards = () => Object.keys(S.cards).length;
const rank = () => { let r = 0; RANKS.forEach((x, i) => { if (S.xp >= x[0]) r = i; }); return r; };
const liveStreak = () => S.last === day() || S.last === yday() ? S.streak : 0;
const mName = (p, m) => m === 6 ? `Jefe: ${P[p].boss}` : MISS[m].n;
const nextMission = () => { for (let p = 0; p < P.length; p++) for (let m = 0; m < 7; m++) if (missionOpen(p, m) && !msv(p, m)) return [p, m]; return null; };

const ACH = [
 ['first', 'Primer despegue', 'Completa tu primera misión', 20, () => nMs() >= 1],
 ['fly', 'Piloto del Panal', 'Completa un vuelo de conocimiento', 30, () => S.st.flights >= 1],
 ['clean', 'Sin un rasguño', 'Termina un vuelo o jefe sin recibir daño', 60, () => S.st.clean >= 1],
 ['star3', 'Estrella fugaz', 'Consigue 3 estrellas en una misión', 30, () => Object.values(S.ms).some(v => v >= 3)],
 ['h100', 'Recolectora', 'Gana 100 de miel en total', 30, () => S.life >= 100],
 ['h1000', 'Apicultora', 'Gana 1,000 de miel en total', 100, () => S.life >= 1000],
 ['h5000', 'Magnate de la miel', 'Gana 5,000 de miel en total', 300, () => S.life >= 5000],
 ['mem', 'Memoria de acero', 'Gana Memoria del Panal con 3 estrellas', 50, () => S.st.mem3 >= 1],
 ['quiz15', 'Rayo veloz', 'Acierta 15 en un quiz relámpago', 60, () => S.st.quiz >= 15],
 ['combo10', 'Combo imparable', 'Encadena 10 respuestas correctas', 60, () => S.st.combo >= 10],
 ['ord', 'Todo en orden', 'Completa Ordena el flujo sin errores', 50, () => S.st.ord0 >= 1],
 ['hunt', 'Cazadora de verdades', 'Completa una caza sin errores', 50, () => S.st.hunt0 >= 1],
 ...P.map((pl, i) => ['boss' + i, `${pl.n} restaurado`, `Vence a ${pl.boss}`, 100, () => power(i)]).filter((_, i) => !P[i].secret),
 ['c24', 'Coleccionista', `Reúne ${TOTC / 2} cartas del Códice`, 100, () => nCards() >= TOTC / 2],
 ['c48', 'Enciclopedia viviente', `Completa las ${TOTC} cartas del Códice`, 300, () => nCards() >= TOTC],
 ['tl1', 'Viajera del tiempo', 'Desbloquea 10 hitos de la línea del tiempo', 60, () => nTl() >= 10],
 ['tl', 'Cronista de la IA', 'Desbloquea toda la línea del tiempo', 200, () => nTl() >= TLN],
 ['turing', 'Heredera de Turing', 'Vence a Enigma Oscuro en Turingia', 80, () => hasPw('Turingia')],
 ['s3', 'Constancia', 'Juega 3 días seguidos', 60, () => S.streak >= 3],
 ['s7', 'Imparable', 'Juega 7 días seguidos', 150, () => S.streak >= 7],
 ['skin', 'Estilo propio', 'Cambia la apariencia de Bee.AI', 30, () => S.st.skinCh >= 1],
 ['daily', 'Reto aceptado', 'Completa un reto diario', 50, () => S.st.daily >= 1],
 ['chest', 'Buscatesoros', 'Abre 3 cofres del Panal', 60, () => S.st.chests >= 3],
 ['st60', 'Constelación', 'Consigue 60 estrellas', 150, () => totStars() >= 60],
 ['st120', 'Galaxia', 'Consigue 120 estrellas', 250, () => totStars() >= 120],
 ['st126', 'Perfección total', `Consigue las ${TOTS} estrellas`, 500, () => totStars() >= TOTS, 'rainbow'],
 ['vid', 'Alumna de Bee.AI', 'Mira completa una clase en video', 40, () => nRead('v') >= 1],
 ['vid3', 'Cinéfila del Panal', 'Mira 3 clases en video', 80, () => nRead('v') >= 3],
 ['vidAll', 'Graduada de Bee.AI', `Mira las ${LIB.videos.length} clases en video`, 250, () => nRead('v') >= LIB.videos.length, 'grad'],
 ['lib1', 'Primera lectura', 'Lee una lectura de la Biblioteca', 20, () => nRead('r-') >= 1],
 ['lib9', 'Ratón de biblioteca', `Lee las ${LIB.reads.length} lecturas`, 150, () => nRead('r-') >= LIB.reads.length],
 ['pap5', 'Investigadora', 'Revisa 5 investigaciones', 80, () => nRead('p-') >= 5],
 ['papAll', 'Archivo completo', `Revisa las ${LIB.papers.length} investigaciones`, 200, () => nRead('p-') >= LIB.papers.length],
 ['own', 'Bibliotecaria', 'Agrega tu propia lectura o investigación', 30, () => (S.lib || []).length >= 1],
 ['nyx1', 'Primera grieta', 'Vence a Nyx en un duelo', 60, () => Object.keys(S.nyx || {}).length >= 1, 'ti-escudos'],
 ['cls1', 'Ojo clasificador', 'Clasifica 10 de 10 en un Clasificador', 60, () => (S.st.cls10 | 0) >= 1],
 ['clsAll', 'Clasificadora universal', 'Supera el Clasificador en 10 planetas', 150, () => Object.keys(S.cls || {}).length >= 10],
 ['s2', 'Temporada 2', 'Llega a Numeria, la Academia del Panal Oscuro', 80, () => planetOpen(PI('Numeria'))],
 ['dark', 'Fin de la oscuridad', 'Vence a Nyx en Dark Hive', 500, () => hasPw('Dark Hive')],
 ['nyxV', 'Voz propia', 'Vence a Nyx respondiendo solo con tu voz', 100, () => (S.st.nyxV | 0) >= 1],
 ['nyx9', 'Pensamiento crítico', `Vence a Nyx en los ${NP} planetas`, 300, () => Object.keys(S.nyx || {}).length >= NP, ['nyx', 'ti-nemesis', 'f-nyx']],
 ['r2', 'Exploradora', 'Alcanza el rango Exploradora', 50, () => rank() >= 2],
 ['r7', 'Reina del Panal', 'Alcanza el rango máximo', 300, () => rank() >= 7, ['queen', 'a-crown']]
];
function checkAch(quiet) {
 const got = [];
 ACH.forEach(([id, n, , rw, test, skin]) => {
  if (S.ach[id] || !test()) return;
  S.ach[id] = 1; S.honey += rw; if (skin) [].concat(skin).forEach(k => S.own[k] = 1);
  got.push(['trophy', `Logro: ${n} (+${rw} miel${skin ? ', apariencia nueva' : ''})`]);
  if (quiet !== false) toast(`Logro desbloqueado: ${n}`, 'trophy');
 });
 return got;
}

/* ================= Apariencias ================= */
function mul(a, b) { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return r; }
function mat(ops) {
 let M = [1, 0, 0, 0, 1, 0, 0, 0, 1];
 for (const [k, v] of ops) {
  let N;
  if (k === 'hue') { const a = v * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); N = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072]; }
  else if (k === 'sat' || k === 'gray') { const s = k === 'gray' ? 1 - v : v; N = [.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s]; }
  else if (k === 'sepia') N = [.393, .769, .189, .349, .686, .168, .272, .534, .131];
  else N = [v, 0, 0, 0, v, 0, 0, 0, v];
  M = mul(N, M);
 }
 return M;
}
const cssF = ops => !Array.isArray(ops) || !ops.length ? 'none' : ops.map(([k, v]) => k === 'hue' ? `hue-rotate(${v}deg)` : k === 'sat' ? `saturate(${v})` : k === 'gray' ? `grayscale(${v})` : k === 'sepia' ? `sepia(${v})` : `brightness(${v})`).join(' ');
const honeyMul = () => 1 + (hasPw('Origen') ? .1 : 0) + ['Pythonia', 'Lingua', 'Generia'].filter(hasPw).length * .05 + (hasPw('Dark Hive') ? .25 : 0) + (power(NP) ? .15 : 0);
const skinOf = id => SKINS.find(s => s.id === id) || SKINS[0];
function applySkin() {
 const s = skinOf(S.skin);
 document.documentElement.style.setProperty('--skin', s.glow ? (cssF(s.ops) === 'none' ? '' : cssF(s.ops) + ' ') + `drop-shadow(0 0 7px ${s.glow})` : cssF(s.ops));
 document.documentElement.classList.toggle('rainbow', s.ops === 'rainbow');
}
const tintCache = {};
function tint(img, ops) {
 const c = document.createElement('canvas'); c.width = img.naturalWidth || 1; c.height = img.naturalHeight || 1;
 const x = c.getContext('2d'); x.drawImage(img, 0, 0);
 if (!ops.length) return c;
 try {
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, M = mat(ops);
  for (let i = 0; i < a.length; i += 4) { const r = a[i], g = a[i + 1], b = a[i + 2]; a[i] = M[0] * r + M[1] * g + M[2] * b; a[i + 1] = M[3] * r + M[4] * g + M[5] * b; a[i + 2] = M[6] * r + M[7] * g + M[8] * b; }
  x.putImageData(d, 0, 0);
 } catch (e) { x.clearRect(0, 0, c.width, c.height); x.filter = cssF(ops); x.drawImage(img, 0, 0); }
 return c;
}
function skinSprites(name) {
 const s = skinOf(S.skin), k = s.id + name;
 if (!tintCache[k]) tintCache[k] = s.ops === 'rainbow' ? Array.from({length: 8}, (_, i) => tint(IMG[name], [['hue', i * 45]])) : [tint(IMG[name], s.ops)];
 return tintCache[k];
}

/* ================= Sonido ================= */
let ac;
function tone(fs, type = 'triangle', dur = .12, vol = .1, gap = .08) {
 if (S.mute) return;
 try {
  ac = ac || new (window.AudioContext || window.webkitAudioContext)();
  const n = ac.currentTime;
  fs.forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), t = n + i * gap; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + .02); });
 } catch (e) {}
}
/* Música: dos pistas en bucle que cambian según la pantalla */
const MUS = {calm: 'assets/music-calm.mp3', fly: 'assets/music-fly.mp3'}, AUD = {};
let musWant = 'calm', musCur = null, musOk = false, musAct = 'calm', duelOn = false;
function fadeTo(a, v, done) { clearInterval(a._f); const st = a.volume, t0 = performance.now(); a._f = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 700); try { a.volume = Math.max(0, Math.min(1, st + (v - st) * k)); } catch (e) {} if (k >= 1) { clearInterval(a._f); if (done) done(); } }, 40); }
function music(want) {
 if (want) musWant = want;
 const target = !musOk || S.musOff || vidOn || duelOn ? null : musWant;
 if (target === musCur) return;
 if (musCur && AUD[musCur]) { const o = AUD[musCur]; fadeTo(o, 0, () => o.pause()); }
 musCur = target; if (!target) return;
 const a = AUD[target] || (AUD[target] = Object.assign(new Audio(MUS[target]), {loop: true, volume: 0, preload: 'auto'}));
 const pr = a.play(); if (pr && pr.catch) pr.catch(() => { musCur = null; });
 fadeTo(a, target === 'fly' ? .3 : .34);
}
function unlockAudio() { if (musOk) return; musOk = true; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} music(); }
/* Voz de Bee.AI con la síntesis de voz del navegador */
function speak(txt, btn) {
 const ss = window.speechSynthesis;
 if (!ss || !window.SpeechSynthesisUtterance) { toast('Tu navegador no puede leer en voz alta.'); return; }
 if (ss.speaking) { ss.cancel(); return; }
 const u = new SpeechSynthesisUtterance(txt), vs = ss.getVoices().filter(v => /^es/i.test(v.lang));
 u.lang = 'es-MX'; u.voice = vs.find(v => /MX|US|419/i.test(v.lang)) || vs[0] || null; u.rate = 1; u.pitch = 1.15;
 const a = musCur && AUD[musCur];
 if (a) fadeTo(a, .08);
 if (btn) btn.classList.add('on');
 u.onend = u.onerror = () => { if (btn) btn.classList.remove('on'); if (musCur && AUD[musCur]) fadeTo(AUD[musCur], .32); };
 ss.speak(u);
}
const sayBtn = (label = 'Escuchar a Bee.AI') => `<button class="icb say" data-act="say"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>${label}</button>`;
const SFX = {click: () => tone([520], 'sine', .05, .03), whoosh: () => tone([300, 450, 640], 'sine', .09, .035, .03), tick: () => tone([1200], 'square', .04, .03), lose: () => tone([392, 330, 262, 196], 'triangle', .22, .08, .14), boss: () => tone([110, 82], 'sawtooth', .3, .1, .12), page: () => tone([880, 1320], 'sine', .1, .04, .06), honey: () => tone([1320, 1760], 'sine', .08, .06, .05), hit: () => tone([180, 110], 'sawtooth', .18, .08), ok: () => tone([660, 880, 1100, 1320], 'triangle', .14, .1), bad: () => tone([330, 247, 196], 'square', .16, .05, .1), power: () => tone([520, 780, 1040], 'sine', .12, .08, .06), win: () => tone([523, 659, 784, 1047, 1319], 'triangle', .2, .1, .1), flip: () => tone([700], 'sine', .06, .05), coin: () => tone([988, 1319], 'square', .1, .05, .07)};

/* ================= Navegación ================= */
function show(id) { $$('.scr').forEach(s => s.hidden = s.id !== id); scrollTo(0, 0); try { window.speechSynthesis?.cancel(); } catch (e) {} music(id === 'game' ? 'fly' : id === 'act' ? musAct : 'calm'); }
function plStyle(p) { return `--l:${p.l};--b:${p.b};--d:${p.d};--g:${p.g};--r:${p.ring || 'transparent'}` + (p.style === 'hex' ? ';--tex:repeating-conic-gradient(from 30deg,#fff 0 60deg,transparent 0 120deg)' : p.style === 'waves' ? ';--tex:repeating-linear-gradient(170deg,#fff 0 6px,transparent 6px 18px)' : ''); }
function planetBtn(p, i, cls = '', act = 'planet') { return `<button class="pl${p.ring ? ' ring' : ''} ${cls}" style="${plStyle(p)}" data-act="${act}" data-k="${i}" aria-label="Planeta ${p.n}">${cls.includes('lock') ? `<img class="lk" src="${A('lock')}" alt="">` : ''}${power(i) ? `<img class="tro" src="${A('trophy')}" alt="">` : ''}</button>`; }
const starsHtml = n => [0, 1, 2].map(i => `<img src="${A('star')}" alt="" class="${i < n ? '' : 'off'}">`).join('');

function story(i) {
 storyI = i; const s = STORY[i];
 $('#storyP').innerHTML = `<img class="${s[0] === 'nyx' ? 'nyx-st' : 'skin'}" src="${A(s[0])}" alt="${s[0] === 'nyx' ? 'Nyx' : 'Bee.AI'}"><div><h2>${s[1]}</h2><p>${s[2]}</p><div class="dots">${STORY.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div><div class="row"><button class="btn" data-act="snext">${i < STORY.length - 1 ? 'Siguiente' : 'Comenzar la aventura'}</button>${i < STORY.length - 1 ? '<button class="btn gh" data-act="sskip">Saltar</button>' : ''}</div></div>`;
 show('story');
}

/* ================= Centro de mando ================= */
function hub(t) {
 if (t) tab = t;
 S.seen = true; { const na = gqArmors(); if (na.length) toast(`Armadura desbloqueada: ${na.join(', ')}`, 'trophy'); } ntScan(); save(); rkInit();
 const r = rank(), dailyReady = S.dl.last !== day();
 $('#hubChips').innerHTML = `<span class="chip" title="Rango"><img src="${A('star')}" alt="">${RANKS[r][1]}</span><span class="chip" title="Miel"><img src="${A('honey')}" alt="">${S.honey}</span><span class="chip" title="Racha"><img src="${A('rocket')}" alt="">${liveStreak()} días</span><button class="chip mus${S.musOff ? ' off' : ''}" data-act="mus" aria-label="${S.musOff ? 'Activar música' : 'Silenciar música'}" title="Música">${S.musOff ? '♪ no' : '♪ sí'}</button>${ntChip()}`;
 const T = [['map', 'Mapa', 'rocket'], ['codex', 'Códice', 'key'], ['time', 'Historia', 'bolt'], ['lib', 'Biblioteca', 'book.svg'], ['rank', 'Ranking', 'podium.svg'], ['armory', 'Armería', 'trophy'], ['ach', 'Logros', 'star'], ['shop', 'Tienda', 'honey'], ['me', 'Perfil', 'star']];
 $('#tabs').innerHTML = T.map(([k, n, ic]) => `<button class="${tab === k ? 'on' : ''}" data-act="tab" data-t="${k}"><img src="${ic.includes('.') ? 'assets/' + ic : A(ic)}" alt="">${n}${k === 'me' && dailyReady ? '<i class="dot"></i>' : ''}</button>`).join('');
 ({map: tabMap, time: tabTime, lib: tabLib, codex: tabCodex, rank: tabRank, armory: tabArmory, ach: tabAch, shop: tabShop, me: tabMe})[tab]();
 show('hub');
 if (tab === 'map' && dailyReady && !dailyShown) { dailyShown = true; setTimeout(dailyModal, 400); }
 if (tab === 'map' && !(document.getElementById('bpv') && !document.getElementById('bpv').hidden)) bpCheck();
 ntSync(); fbFlush(); fbProbe(); gaMount(); if (tab === 'map') { fbMaybe(); ntMaybeAsk(); }
}
function tabMap() {
 const nx = nextMission(), allDone = P.slice(0, NP).every((_, i) => power(i));
 let curP = P.slice(0, NP).findIndex((_, i) => !power(i)); if (curP < 0) curP = planetOpen(NP) && !power(NP) ? NP : NP - 1;
 const dcDone = S.dc === day();
 $('#hubB').innerHTML = `<div class="mapg"><div>
  <h1>Tu viaje por la IA${S.name ? `, ${esc(S.name)}` : ''}</h1>
  <p class="lead">Empieza en la prehistoria de la IA, pasa por Alan Turing y los agentes de hoy, y entra a la Academia del Panal Oscuro: 12 planetas de machine learning hasta el reino de Nyx. Cada planeta tiene 7 misiones, una clase en video y un reto extra; vence a su jefe para ganar un poder y abrir el portal al siguiente.</p>
  <div class="daily">
   ${!S.read['x-tut-01'] ? `<div class="dcard"><img src="${A('bee-wave')}" alt="" class="skin"><div><h3>¿Primera vez aquí?</h3><p>Bee.AI te explica cómo se juega en un video corto.</p></div><button class="btn sm cy" data-act="vid" data-id="x-tut-01">▶ Ver</button></div>` : ''}
   ${nx ? `<div class="dcard hot"><img class="skin" src="${A('bee-fly')}" alt=""><div><h3>Continuar</h3><p>${P[nx[0]].n} · ${mName(nx[0], nx[1])}</p></div><button class="btn sm" data-act="go-m" data-k="${nx[0]}" data-m="${nx[1]}">Jugar</button></div>` : ''}
   ${S.gq ? `<div class="dcard gold hot"><span class="gcloud sm" aria-hidden="true">${gqCloudIn()}</span><div><h3>¡Nube dorada!</h3><p>Un desafío legendario brilla cerca de ${P[S.gq.p].n}.</p></div><button class="btn sm gold" data-act="gq">Ver</button></div>` : ''}
   <div class="dcard${S.dl.last !== day() ? ' hot' : ''}"><img src="${A('honey')}" alt=""><div><h3>Recompensa diaria</h3><p>${S.dl.last === day() ? 'Reclamada hoy. Vuelve mañana.' : 'Tu regalo de hoy te espera.'}</p></div><button class="btn sm${S.dl.last === day() ? ' gh' : ''}" data-act="daily">${S.dl.last === day() ? 'Ver' : 'Reclamar'}</button></div>
   <div class="dcard"><img src="${A('bolt')}" alt=""><div><h3>Reto diario</h3><p>${dcDone ? 'Completado. Mañana habrá otro.' : 'Quiz mixto con miel doble.'}</p></div><button class="btn sm cy" data-act="dchal"${dcDone ? ' disabled' : ''}>${dcDone ? 'Listo' : 'Jugar'}</button></div>
  </div>
  <ol class="path">${P.map((p, i) => {
   if (p.secret && !planetOpen(i)) return `<li class="era aur"><span>Planeta secreto</span><small>Reúne las 6 cartas doradas para revelarlo</small></li><li style="--x:0px"><button class="pl mystery" data-act="tab" data-t="armory" aria-label="Planeta secreto">?</button><div class="pi"><small>Planeta secreto · ${gcOwn()}/6 cartas</small><h3>???</h3><p>Un planeta dorado espera a quien reúna todas las cartas de los desafíos dorados.</p><div class="bar gold"><i style="width:${gcOwn() / 6 * 100}%"></i></div></div></li>`;
   const op = planetOpen(i), done = [0, 1, 2, 3, 4, 5, 6].filter(m => msv(i, m)).length, st = [0, 1, 2, 3, 4, 5, 6].reduce((a, m) => a + msv(i, m), 0);
   const era = i === 0 ? '<li class="era"><span>Viaje en el tiempo</span><small>La historia de la IA, de los mitos a ChatGPT</small></li>' : i === NH ? '<li class="era"><span>El universo de Panal</span><small>Aprende a usar y construir IA</small></li>' : i === NH + 6 ? '<li class="era s2"><span>Temporada 2 · La Academia del Panal Oscuro</span><small>Machine learning a fondo, hasta el reino de Nyx</small></li>' : p.secret ? '<li class="era aur"><span>Planeta secreto · Aureon</span><small>El planeta dorado del conocimiento</small></li>' : '';
   return era + `<li class="${i % 2 ? 'r' : ''}" style="--x:${Math.round(Math.sin(i * 1.4) * 70)}px">${i === curP ? `<img class="here skin" src="${A('bee-fly')}" alt="">` : ''}${S.gq && S.gq.p === i ? `<button class="gcloud" data-act="gq" aria-label="Desafío dorado">${gqCloudIn()}</button>` : ''}${planetBtn(p, i, op ? (i === curP ? 'cur' : '') : 'lock')}<div class="pi"><small>${p.secret ? 'Planeta secreto' : `${p.hist ? 'Era' : 'Planeta'} ${String(p.hist ? i + 1 : i - NH + 1).padStart(2, '0')}`}${op ? '' : ' · bloqueado'}</small><h3>${p.n}</h3><p>${p.t}</p><div class="bar gold"><i style="width:${done / 7 * 100}%"></i></div><p class="small">${done}/7 misiones · ${st}/21 estrellas</p></div></li>`;
  }).join('')}</ol></div>
  <div class="side">
   <div class="card buddy"><img id="buddy" class="skin" src="${A('bee-wave')}" alt="Bee.AI" data-act="wake"><div><h3>${esc(bpS().nick || 'Bee.AI')} <button class="bp-mini" data-act="bp">PODER ${bpFmt(bpPower())} ›</button></h3><p id="buddyT">${allDone ? '¡Restauraste el gran Panal! Vuelve por las ${TOTS} estrellas.' : `Estamos en ${P[curP].n}. Vence a ${P[curP].boss} para ganar ${P[curP].power[0]}.`}</p></div></div>
   ${rankCard()}
   <div class="card"><h3>Tu aventura</h3><div class="kv"><div><b>${nMs()}/${TOTM}</b><span>misiones</span></div><div><b>${totStars()}/${TOTS}</b><span>estrellas</span></div><div><b>${nCards()}/${TOTC}</b><span>cartas</span></div><div><b>${Object.keys(S.ach).length}/${ACH.length}</b><span>logros</span></div></div></div>
   <div class="card"><h3>${allDone ? 'Misión cumplida' : 'Misión final'}</h3><p>Construye tu equipo de agentes en Hive Prime y restaura el gran Panal.</p><div class="eco"><span>Panal Game AI</span>→<span>Panal Academy</span>→<span>Panal Labs</span></div>${allDone ? '<button class="btn" data-act="final" style="margin-top:14px;width:100%">Ver el gran Panal</button>' : ''}</div>
  </div></div>`;
 idle();
}
function rankCard() {
 const r = rank(), nx = RANKS[r + 1], base = RANKS[r][0];
 return `<div class="card rk"><div class="badge">${r + 1}</div><div style="flex:1"><p class="small">Rango</p><h3>${RANKS[r][1]}</h3><div class="bar" style="margin:6px 0 4px"><i style="width:${nx ? (S.xp - base) / (nx[0] - base) * 100 : 100}%"></i></div><p class="small">${nx ? `${S.xp} / ${nx[0]} XP para ${nx[1]}` : `${S.xp} XP · rango máximo`}</p></div></div>`;
}
function tabCodex() {
 $('#hubB').innerHTML = `<h1>Códice del Panal</h1><p class="lead">${nCards()} de ${TOTC} cartas. Cada misión completada por primera vez te da cartas nuevas con conceptos clave.</p>` + P.map((p, i) => p.secret && !planetOpen(i) ? '' : `<div class="sec"><h2>${p.n}</h2><span class="chip">${p.pairs.filter((_, k) => S.cards[i + '-' + k]).length}/8</span></div><div class="grid">${p.pairs.map((c, k) => {
  const m = MISS.findIndex(x => x.cards.includes(k));
  return S.cards[i + '-' + k] ? `<div class="cx" style="--pc:${p.b}"><b>${c[0]}</b><p>${c[1]}</p><small>${p.n} · ${MISS[m].n}</small></div>` : `<div class="cx lk"><img src="${A('lock')}" alt=""><p class="small mute">Se gana en ${p.n}: ${MISS[m].n}</p></div>`;
 }).join('')}</div>`).join('');
}
function tabTime() {
 const n = nTl();
 $('#hubB').innerHTML = `<h1>Línea del tiempo de la IA</h1><p class="lead">${n} de ${TLN} hitos. Cada misión que completas en las eras de Origen, Turingia y Neuralia revela nuevos momentos de la historia.</p><div class="bar gold" style="max-width:420px;margin:10px 0 6px"><i style="width:${n / TLN * 100}%"></i></div>` +
  P.map((p, i) => p.tl ? `<div class="sec"><h2>${p.n}</h2><span class="chip">${tlOpen(i)}/${p.tl.length}</span><span class="mute small">${p.t}</span></div><ol class="tline" style="--pc:${p.b};--pa:${p.acc}">${p.tl.map((t, j) => j < tlOpen(i)
   ? `<li><b>${t[0]}</b><div><h3>${t[1]}</h3><p>${t[2]}</p></div></li>`
   : `<li class="lk"><b>?</b><div><h3>Hito bloqueado</h3><p>Completa más misiones en ${p.n}${planetOpen(i) ? '' : ' (planeta bloqueado)'}.</p></div></li>`).join('')}</ol>` : '').join('');
}
function libReward(id) {
 if (S.read[id]) return;
 const v = id[0] === 'v' ? 20 : id[0] === 'r' ? 15 : 10;
 S.read[id] = 1; S.honey += v; S.life += v; S.xp += 10; SFX.coin();
 toast(`${id[0] === 'v' ? 'Clase completada' : id[0] === 'r' ? 'Lectura terminada' : id[0] === 'm' ? 'Mini clase vista' : id[0] === 'x' ? 'Video visto' : 'Investigación revisada'}: +${v} miel y +10 XP`, 'honey');
 checkAch(); save(); if (!$('#hub').hidden) hub();
}
const XV = () => LIB.extra || [];
const MINI = id => { const m = /^m-(\d+)-(\d)$/.exec(id); if (!m) return null; const pl = P[+m[1]], c = pl && pl.c && pl.c[m[2] - 1]; return c ? [id, `${pl.n} · Idea ${m[2]}: ${c[0]}`, 'Mini clase de Bee.AI sobre esta idea de la Lección.', `assets/vid/lec-${m[1]}-${m[2]}.mp4`, `assets/vid/lec-${m[1]}-${m[2]}.jpg`, pl.n] : null; };
const vidFind = id => LIB.videos.find(x => x[0] === id) || XV().find(x => x[0] === id) || MINI(id);
const vidBtn = (id, label) => `<button class="icb" data-act="vid" data-id="${id}">▶ ${label}</button>`;
function videoModal(id) {
 const v = vidFind(id); if (!v) return;
 modal(`<h2>${v[1]}</h2><video class="vid" src="${(window.PANAL_MEDIA || '') + v[3]}" poster="${v[4]}" controls playsinline preload="metadata"></video><p class="mute">${v[2]}</p><button class="btn" data-act="close">Cerrar</button>`);
 const el = $('#modal video');
 el.addEventListener('play', () => { vidOn = true; music(); });
 el.addEventListener('pause', () => { vidOn = false; music(); });
 el.addEventListener('ended', () => { vidOn = false; music(); libReward(id); });
 const pr = el.play(); if (pr && pr.catch) pr.catch(() => {});
}
const okUrl = u => /^https?:\/\/[^\s]+$/i.test(u || '');
function tabLib() {
 if (libView) return libRead(libView);
 const pOpen = n => planetOpen(PI(n)), d = S.libDraft || {t: '', k: 'Lectura', u: '', n: ''};
 $('#hubB').innerHTML = `<h1>Biblioteca del Panal</h1><p class="lead">Clases en video, lecturas para entender cada era y las investigaciones que cambiaron la historia de la IA. Cada una te da miel y experiencia la primera vez. Se abren conforme avanzas por los planetas.</p>
  <div class="sec"><h2>Clases en video</h2><span class="chip">${nRead('v')}/${LIB.videos.length}</span></div>
  <div class="vgrid">${LIB.videos.map(v => planetOpen(PI(v[5])) ? `<div class="vcard"><button class="vthumb" data-act="vid" data-id="${v[0]}" aria-label="Ver ${v[1]}"><img src="${v[4]}" alt=""><span>▶</span></button><div><small>${v[5]}</small><h3>${v[1]}</h3><p>${v[2]}</p><p class="small mute">${S.read[v[0]] ? 'Vista ✓' : '+20 miel al terminarla'}</p></div></div>` : `<div class="vcard lk"><div class="vthumb"><img src="${v[4]}" alt="" style="filter:blur(6px) grayscale(.6);opacity:.5"><span><img src="${A('lock')}" alt="" style="width:34px"></span></div><div><small>${v[5]}</small><h3>${v[1]}</h3><p class="small mute">Se desbloquea al llegar a ${v[5]}.</p></div></div>`).join('')}</div>
  <div class="sec"><h2>Tutoriales, rivales y tráiler</h2><span class="chip">${nRead('x-')}/${XV().length}</span></div>
  <div class="vgrid">${XV().map(v => (v[6] == null || planetOpen(v[6])) ? `<div class="vcard"><button class="vthumb" data-act="vid" data-id="${v[0]}" aria-label="Ver ${v[1]}"><img src="${v[4]}" alt="" loading="lazy"><span>▶</span></button><div><small>${v[5] === 'tut' ? 'Tutorial' : v[5] === 'riv' ? 'Rival de Nyx' : 'Tráiler'}</small><h3>${v[1]}</h3><p>${v[2]}</p><p class="small mute">${S.read[v[0]] ? 'Visto ✓' : '+10 miel al terminarlo'}</p></div></div>` : `<div class="vcard lk"><div class="vthumb"><img src="${v[4]}" alt="" loading="lazy" style="filter:blur(6px) grayscale(.6);opacity:.5"><span><img src="${A('lock')}" alt="" style="width:34px"></span></div><div><small>Rival de Nyx</small><h3>Rival bloqueado</h3><p class="small mute">Se revela al llegar a ${P[v[6]].secret ? 'un planeta secreto' : P[v[6]].n}.</p></div></div>`).join('')}</div>
  <div class="sec"><h2>Mini clases por idea</h2><span class="chip">${nRead('m-')}/${P.filter(x => x.c).length * 3}</span><span class="mute small">Un video corto para cada idea de cada Lección.</span></div>
  <div class="minis">${P.map((pl, i) => pl.c && planetOpen(i) ? `<div class="mrow" style="--pc:${pl.b}"><b>${pl.n}</b><div class="row">${pl.c.map((c, k) => `<button class="icb${S.read['m-' + i + '-' + (k + 1)] ? ' done' : ''}" data-act="vid" data-id="m-${i}-${k + 1}" title="${esc(c[0])}">▶ Idea ${k + 1}: ${c[0]}</button>`).join('')}</div></div>` : '').join('')}${P.some((pl, i) => pl.c && !planetOpen(i)) ? '<p class="small mute">Las mini clases de cada planeta se abren al llegar a él.</p>' : ''}</div>
  <div class="sec"><h2>Lecturas</h2><span class="chip">${nRead('r-')}/${LIB.reads.length} leídas</span></div>
  <div class="grid">${LIB.reads.map(r => { const pl = P[PI(r[1])] || P[0]; return pOpen(r[1])
   ? `<button class="rcard" data-act="read" data-id="${r[0]}" style="--pc:${pl.b}"><small>${r[1]} · ${r[3]} min</small><b>${r[2]}</b><span class="small">${S.read[r[0]] ? 'Leída ✓' : '+15 miel · +10 XP'}</span></button>`
   : `<div class="cx lk"><img src="${A('lock')}" alt=""><p class="small mute">Se abre al llegar a ${r[1]}</p></div>`; }).join('')}</div>
  <div class="sec"><h2>Investigaciones</h2><span class="chip">${nRead('p-')}/${LIB.papers.length} revisadas</span><span class="mute small">Los artículos originales, casi todos en inglés.${S.ageG === 'kid' ? ' Pide a un adulto que te acompañe al abrir enlaces externos.' : ''}</span></div>
  <ol class="papers">${[...LIB.papers].sort((a, b) => a[2] - b[2]).filter(x => pOpen(x[1])).map(x => pOpen(x[1])
   ? `<li><b class="yr">${x[2]}</b><div><h3>${x[4]}</h3><p class="small mute">${x[3]} · ${x[1]}</p><p>${x[5]}</p><div class="row"><a class="icb" href="${x[6]}" target="_blank" rel="noopener">Leer la fuente original ↗</a>${S.read[x[0]] ? '<span class="chip">Revisada ✓</span>' : `<button class="btn sm" data-act="markread" data-id="${x[0]}">Marcar como revisada · +10 miel</button>`}</div></div></li>`
   : '').join('')}${(() => { const lk = LIB.papers.filter(x => !pOpen(x[1])); if (!lk.length) return ''; const by = [...new Set(lk.map(x => x[1]))]; return `<li class="lk"><img src="${A('lock')}" alt="" style="width:40px"><div><h3>${lk.length} investigaciones por desbloquear</h3><p class="small mute">Se abren al llegar a ${by.join(', ')}.</p></div></li>`; })()}</ol>
  <div class="sec"><h2>Mis lecturas e investigaciones</h2><span class="chip">${(S.lib || []).length}</span></div>
  <form id="libF" class="card libf"><p>Guarda aquí tus propias lecturas, artículos o investigaciones. Se quedan en este navegador.</p>
   <label>Título<input id="libT" maxlength="140" required value="${esc(d.t)}"></label>
   <label>Tipo<select id="libK">${['Lectura', 'Investigación', 'Video', 'Nota'].map(k => `<option${k === d.k ? ' selected' : ''}>${k}</option>`).join('')}</select></label>
   <label>Enlace (opcional)<input id="libU" type="url" inputmode="url" placeholder="https://…" value="${esc(d.u)}"></label>
   <label class="wide">Notas o resumen<textarea id="libN" rows="3" maxlength="2000">${esc(d.n)}</textarea></label>
   <button class="btn" type="submit">Guardar en mi biblioteca</button></form>
  <ol class="papers mine">${(S.lib || []).map((x, i) => `<li><b class="yr">${esc(x.k)}</b><div><h3>${esc(x.t)}</h3>${x.n ? `<p>${esc(x.n)}</p>` : ''}<p class="small mute">Agregada el ${esc(x.d)}</p><div class="row">${okUrl(x.u) ? `<a class="icb" href="${esc(x.u)}" target="_blank" rel="noopener">Abrir enlace ↗</a>` : ''}<button class="icb" data-act="libdel" data-k="${i}">${x.arm ? 'Toca otra vez para borrar' : 'Borrar'}</button></div></div></li>`).join('') || '<li class="lk"><div><p class="mute">Aún no agregas nada. ¡Empieza con lo que estés leyendo!</p></div></li>'}</ol>`;
 const f = $('#libF');
 f.addEventListener('input', () => { S.libDraft = {t: $('#libT').value, k: $('#libK').value, u: $('#libU').value, n: $('#libN').value}; save(); });
 f.addEventListener('submit', e => {
  e.preventDefault();
  const t = $('#libT').value.trim(), u = $('#libU').value.trim();
  if (!t) return;
  if (u && !okUrl(u)) { toast('El enlace debe empezar con http:// o https://'); return; }
  S.lib = S.lib || []; S.lib.unshift({t, k: $('#libK').value, u, n: $('#libN').value.trim(), d: day()});
  S.libDraft = {t: '', k: 'Lectura', u: '', n: ''}; SFX.coin(); toast('Guardado en tu biblioteca', 'key'); checkAch(); save(); hub('lib');
 });
}
function libRead(id) {
 const r = LIB.reads.find(x => x[0] === id); if (!r) { libView = null; return tabLib(); }
 const pl = P[PI(r[1])] || P[0], i = LIB.reads.indexOf(r), nx = LIB.reads.slice(i + 1).find(x => planetOpen(PI(x[1])));
 $('#hubB').innerHTML = `<article class="reader saybox" style="--pc:${pl.b}"><button class="icb" data-act="libback">← Biblioteca</button>
  <small>${r[1]} · Lectura de ${r[3]} minutos</small><h1>${r[2]}</h1>
  <div class="row">${sayBtn('Escuchar la lectura')}</div>
  <div class="say-src">${r[4].map(t => `<p>${t}</p>`).join('')}</div>
  <div class="row" style="margin-top:20px">${S.read[id] ? '<span class="chip">Ya la leíste ✓</span>' : `<button class="btn" data-act="markread" data-id="${id}">Terminé de leer · +15 miel</button>`}${nx ? `<button class="btn gh" data-act="read" data-id="${nx[0]}">Siguiente: ${nx[2]}</button>` : ''}</div></article>`;
}
function tabAch() {
 const n = Object.keys(S.ach).length;
 $('#hubB').innerHTML = `<h1>Logros</h1><p class="lead">${n} de ${ACH.length} desbloqueados. Cada logro te regala miel, y algunos, apariencias exclusivas.</p><div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(290px,1fr));margin-top:18px">${ACH.map(([id, nm, d, rw, , skin]) => `<div class="ach${S.ach[id] ? '' : ' lkd'}"><img src="${A(S.ach[id] ? 'trophy' : 'lock')}" alt=""><div><h3>${nm}</h3><p>${d}</p></div><span class="rw"><img src="${A('honey')}" alt="">${rw}${skin ? ' + skin' : ''}</span></div>`).join('')}</div>`;
}
function tabMe() {
 const r = rank(), dl = dailyIdx();
 $('#hubB').innerHTML = `<h1>${S.name ? `Piloto ${esc(S.name)}` : 'Perfil de piloto'}</h1><div class="mapg" style="margin-top:16px"><div style="display:grid;gap:14px;align-content:start">
  <button class="card bpcard" data-act="bp"><span class="bpc-av">${beeAv(S.skin, S.acc)}</span><div><small>Ficha de ${esc(bpS().nick || 'Bee.AI')}</small><h3>PODER ${bpFmt(bpPower())}</h3><p class="small">Nivel ${bpLv()} · ${BPE[bpS().evo].n} · ${bpPolen()} de polen</p></div><span class="btn sm">Ver ficha</span></button>
  ${fbCard()}
  ${gaCard()}
  ${rankCard()}
  <div class="card"><h3>Poderes</h3><p style="margin-bottom:10px">Vence al jefe de cada planeta para desbloquear su poder. Se activan solos.</p><div style="display:grid;gap:8px">${P.map((p, i) => p.secret && !planetOpen(i) ? '' : `<div class="pw${power(i) ? '' : ' lkd'}"><span class="pl${p.ring ? ' ring' : ''}" style="${plStyle(p)}"></span><div><h3>${p.power[0]}</h3><p>${power(i) ? p.power[1] : `Vence a ${p.boss} en ${p.n}`}</p></div></div>`).join('')}</div></div>
  <div class="card"><h3>Estadísticas</h3><div class="kv"><div><b>${nMs()}/${TOTM}</b><span>misiones completadas</span></div><div><b>${totStars()}/${TOTS}</b><span>estrellas</span></div><div><b>${S.life}</b><span>miel ganada en total</span></div><div><b>${S.st.flights}</b><span>vuelos terminados</span></div><div><b>${S.st.quiz}</b><span>mejor quiz relámpago</span></div><div><b>${S.st.combo}</b><span>mejor combo</span></div><div><b>${S.st.chests}</b><span>cofres abiertos</span></div><div><b>${liveStreak()}</b><span>días de racha</span></div></div></div>
 </div><div class="side" style="top:150px">
  <div class="card"><h3>Recompensa diaria</h3><p style="margin-bottom:10px">Entra cada día: la recompensa crece y el día 7 trae un cofre.</p>${calHtml(dl)}<button class="btn" data-act="daily" style="width:100%;margin-top:12px"${S.dl.last === day() ? ' disabled' : ''}>${S.dl.last === day() ? 'Reclamada hoy' : 'Reclamar'}</button></div>
  <div class="card"><h3>Respaldo</h3><p style="margin-bottom:10px">Tu progreso vive en este dispositivo. Copia tu código de respaldo para recuperarlo en otro (en la bienvenida, elige “Jugador existente”).</p><button class="btn sm" data-act="bkCopy">Copiar código de respaldo</button><textarea id="bkOut" class="bkout" rows="3" readonly hidden aria-label="Código de respaldo"></textarea></div>
  <div class="card"><h3>Ajustes</h3><div class="row"><button class="icb" data-act="onbStart">Ver la bienvenida</button><button class="icb" data-act="mus">${S.musOff ? 'Música: apagada' : 'Música: encendida'}</button><button class="icb" data-act="ntset">Notificaciones</button><button class="icb" data-act="mute">${S.mute ? 'Efectos: apagados' : 'Efectos: encendidos'}</button><button class="icb" data-act="story">Ver historia</button><button class="icb" data-act="reset" id="resetB">Reiniciar progreso</button></div></div>
 </div></div>`;
}

/* ================= Recompensa diaria y cofres ================= */
function dailyIdx() { return S.dl.last === day() ? S.dl.i : S.dl.last === yday() ? (S.dl.i + 1) % 7 : 0; }
function calHtml(cur) { const claimed = S.dl.last === day(); return `<div class="cal">${DAILY.map((v, i) => `<div class="${i < cur || (claimed && i === cur) ? 'got' : ''}${i === cur ? ' now' : ''}"><span>Día ${i + 1}</span><img src="${A(v === 'chest' ? 'trophy' : 'honey')}" alt="">${v === 'chest' ? 'Cofre' : v}</div>`).join('')}</div>`; }
function modal(html) { $('#modalB').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; if (chestQ.length) setTimeout(chestModal, 200); else if (adDue) setTimeout(adModal, 300); }
function dailyModal() {
 const i = dailyIdx(), claimed = S.dl.last === day();
 modal(`<img class="skin" src="${A('bee-wave')}" alt="" style="width:120px"><h2>${claimed ? 'Recompensa reclamada' : 'Recompensa diaria'}</h2><p class="mute">${claimed ? 'Vuelve mañana para seguir la cadena.' : `Día ${i + 1} de 7. Si faltas un día, la cadena vuelve al día 1.`}</p>${calHtml(i)}<div class="row" style="justify-content:center">${claimed ? '' : '<button class="btn" data-act="claim">Reclamar</button>'}<button class="btn gh" data-act="close">${claimed ? 'Cerrar' : 'Después'}</button></div>`);
}
function claimDaily() {
 if (S.dl.last === day()) return;
 const i = dailyIdx(), v = DAILY[i];
 S.dl = {i, last: day()};
 if (v === 'chest') { chestQ.push('daily'); } else { S.honey += v; S.life += v; SFX.coin(); toast(`+${v} de miel`, 'honey'); }
 checkAch(); save(); closeModal(); hub();
}
function chestModal() {
 if (!chestQ.length) return;
 chestQ.shift();
 modal(`<h2>¡Cofre del Panal!</h2><p class="mute">Toca el panal para abrirlo.</p><button data-act="openchest" style="background:none;border:0;padding:0" aria-label="Abrir cofre"><img class="chest sh" src="${A('honey')}" alt=""></button>`);
}
function openChest() {
 S.st.chests++;
 const pool = [...SKINS.filter(s => s.price && !S.own[s.id]).map(s => ['skin', s]), ...TRAILS.filter(t => t.price && !S.own['t-' + t.id]).map(t => ['trail', t])];
 let html;
 if (pool.length && Math.random() < .45) {
  const [k, it] = pick(pool);
  if (k === 'skin') { S.own[it.id] = 1; html = `<img src="${A('bee-cheer')}" alt="" style="filter:${cssF(it.ops)}"><h2>Apariencia: ${it.n}</h2><p class="mute">Equípala desde la Tienda.</p>`; }
  else { S.own['t-' + it.id] = 1; html = `<div class="trailpv" style="width:220px;height:30px;background:linear-gradient(90deg,transparent,${it.c.join(',')})"></div><h2>Estela: ${it.n}</h2><p class="mute">Equípala desde la Tienda.</p>`; }
 } else if (Math.random() < .35) {
  const b = pick(BOOSTS); S.boosts[b.id] = (S.boosts[b.id] | 0) + 2;
  html = `<img src="${A(b.ic)}" alt=""><h2>2 × ${b.n}</h2><p class="mute">${b.d}</p>`;
 } else {
  const h = Math.round(rnd(120, 300) / 10 * (hasPw('Refuerzia') ? 1.2 : 1)) * 10; S.honey += h; S.life += h;
  html = `<img src="${A('honey')}" alt=""><h2>+${h} de miel</h2>`;
 }
 SFX.win(); checkAch(); save();
 modal(`<div class="reveal">${html}</div><button class="btn" data-act="close">¡Genial!</button>`);
}

/* ================= Planeta ================= */
function planet(p) {
 if (!planetOpen(p)) { toast(`Vence al jefe de ${P[p - 1].n} para abrir este portal.`, 'lock'); return; }
if (P[p].secret && !S.aurStory) { S.aurStory = 1; save(); aurStory(0); return; }
 cur = {p};
 const pl = P[p], nx = [0, 1, 2, 3, 4, 5, 6].find(m => missionOpen(p, m) && !msv(p, m));
 $('#planetB').innerHTML = `<button class="icb" data-act="tab" data-t="map">← Mapa</button>
  <div class="ph">${planetBtn(pl, p, '', 'noop')}<div><small>${pl.secret ? 'Planeta secreto' : `${pl.hist ? 'Era' : 'Planeta'} ${String(pl.hist ? p + 1 : p - NH + 1).padStart(2, '0')}`} · ${pl.t}</small><h1>${pl.n}</h1><p class="lead">${power(p) ? `Poder obtenido: <b>${pl.power[0]}</b>. ${pl.power[1]}` : `Vence a <b>${pl.boss}</b> para ganar el poder <b>${pl.power[0]}</b>: ${pl.power[1].toLowerCase()}`}</p></div></div>
  ${LIB.videos.filter(v => v[5] === pl.n).map(v => `<div class="vcard"><button class="vthumb" data-act="vid" data-id="${v[0]}" aria-label="Ver ${v[1]}"><img src="${v[4]}" alt=""><span>▶</span></button><div><small>Clase en video</small><h3>${v[1]}</h3><p>${v[2]}</p>${S.read[v[0]] ? '<p class="small mute">Ya la viste. ¡Puedes repetirla!</p>' : '<p class="small mute">Mírala completa y gana 20 de miel.</p>'}</div></div>`).join('')}
  ${gcOwn() ? `<div class="vcard xcard gqstrip"><span class="xic">🏆</span><div><small>Estrategia para este planeta</small><h3>Cartas doradas equipadas</h3>${gqEqHtml() || '<p class="small mute">Ninguna equipada. Son opcionales: puedes ganar sin ellas.</p>'}<button class="btn sm gold" data-act="gqpick">Cambiar cartas (${(S.geq || []).filter(gEq).length}/3)</button></div></div>` : ''}
  ${pl.secret ? '<button class="btn sm gh" data-act="aurst" style="margin:0 auto 8px;display:flex">Volver a ver la historia del origen de Nyx</button>' : ''}
  ${arcCard(p)}
  ${pl.cls ? `<div class="vcard xcard"><span class="xic"><img src="${A('key')}" alt=""></span><div><small>Reto extra</small><h3>Clasificador</h3><p>Manda 10 elementos a su grupo: «${pl.cls[0]}» o «${pl.cls[1]}», contra reloj.${S.cls[p] ? ` Tu mejor marca: ${S.cls[p]}/10.` : ' La primera vez que lo superes ganas 20 de miel extra.'}</p>${msv(p, 0) ? `<button class="btn sm" data-act="cls" data-k="${p}">Jugar el reto</button>` : '<p class="small mute">Se desbloquea al completar la Lección.</p>'}</div></div>` : ''}
  <ol class="mpath">${MISS.map((m, i) => {
   const op = missionOpen(p, i), st = msv(p, i), boss = i === 6;
   return `<li style="--x:${Math.round(Math.sin(i * 1.25) * 80)}px"><button class="mn${boss ? ' boss' : ''}${st ? ' done' : op ? (i === nx ? ' cur' : '') : ' lock'}" data-act="go-m" data-k="${p}" data-m="${i}" aria-label="${mName(p, i)}">${op || st ? `<img src="${A(m.ic)}" alt="">` : `<img src="${A('lock')}" alt="">`}</button><div class="mi"><small>Misión ${i + 1}${boss ? ' · jefe' : ''}</small><h3>${boss ? pl.boss : m.n}</h3><p>${boss ? `8 preguntas, bugs y disparos. Recupera 6 fragmentos para vencerlo.` : m.d}</p><div class="sts">${starsHtml(st)}</div></div></li>`;
  }).join('')}</ol>`;
 show('planet');
}
function launch(p, m) {
 if (!missionOpen(p, m)) { toast('Completa la misión anterior para desbloquear esta.', 'lock'); return; }
 cur = {p, m};
 ({learn, fly: () => runPrep(p, false), memory, quiz: () => quiz(p, false), order, hunt, boss: () => runPrep(p, true)})[MISS[m].k](p);
}
let lastInfo = '';
function setInfo(h) { if (h !== lastInfo) { lastInfo = h; $('#actInfo').innerHTML = h; } }
function actShell(sub, title, info = '') { musAct = /Quiz|Caza|Escuadr|Gran Premio|Saltos|Duelo en/.test(title) ? 'fly' : 'calm'; lastInfo = info; $('#actSub').textContent = sub; $('#actT').textContent = title; $('#actInfo').innerHTML = info; show('act'); }

/* ================= Resultado común ================= */
function finish(r) {
 fbActs++;
 stopAct(); stopAct = () => {};
 const {p, m, daily} = cur, gains = [];
 const r0 = rank();
 let honey = Math.round((r.honey || 0) * (daily ? 2 : 1) * honeyMul());
 const tl0 = daily ? [] : P.map((_, i) => tlOpen(i));
 let xp = r.pass ? 20 + 15 * r.stars : 5; if (hasPw('Hive Prime')) xp = Math.round(xp * 1.25); if (hasPw('Profundia')) xp = Math.round(xp * 1.1); if (power(NP)) xp = Math.round(xp * 1.15);
 let first = false;
 if (!daily && r.pass) { const prev = msv(p, m); first = !prev; if (r.stars > prev) S.ms[p + '-' + m] = r.stars; }
 if (daily && r.pass) { S.dc = day(); S.st.daily++; }
 S.honey += honey; S.life += honey; S.xp += xp; S.st.played++;
 if (honey) gains.push(['honey', `+${honey} de miel${daily ? ' (doble por reto diario)' : ''}`]);
 gains.push(['star', `+${xp} de experiencia`]);
 if (first) {
  MISS[m].cards.forEach(c => { const id = p + '-' + c; if (!S.cards[id]) { S.cards[id] = 1; gains.push(['key', `Carta del Códice: ${P[p].pairs[c][0]}`]); } });
  if (m === 6) { gains.push(['bolt', `Poder desbloqueado: ${P[p].power[0]}`]); if (p < NP - 1) gains.push(['rocket', `Portal abierto: ${P[p + 1].n}`]); chestQ.push('boss'); }
 }
 if (!daily) P.forEach((x, i) => { for (let j = tl0[i]; j < tlOpen(i); j++) gains.push(['rocket', `Hito histórico: ${x.tl[j][0]} · ${x.tl[j][1]}`]); });
 if (S.last !== day()) { S.streak = (S.last === yday() ? S.streak : 0) + 1; S.last = day(); gains.push(['rocket', `Racha: ${S.streak} ${S.streak > 1 ? 'días' : 'día'}`]); }
 const r1 = rank(); if (r1 > r0) { const bonus = 50 * r1; S.honey += bonus; gains.push(['trophy', `¡Nuevo rango: ${RANKS[r1][1]}! +${bonus} miel`]); }
 gains.push(...checkAch(false));
 if (!daily) adTick();
 if (!daily && r.pass && gqSpawn(p)) gains.push(['star', `¡Apareció una nube dorada cerca de ${P[p].n}! Búscala en el mapa: es un desafío legendario.`]);
 save(); rkPush();
 if (r.pass) SFX.win(); else SFX.lose();
 const last = !daily && m === 6 && p === NP - 1 && first;
 const nextBtn = daily ? '' : r.pass ? (last ? '<button class="btn" data-act="final">Restaurar el gran Panal</button>' : m < 6 ? `<button class="btn" data-act="go-m" data-k="${p}" data-m="${m + 1}">Siguiente: ${mName(p, m + 1)}</button>` : p < NP - 1 ? `<button class="btn" data-act="planet" data-k="${p + 1}">Viajar a ${P[p + 1].n}</button>` : '') : `<button class="btn" data-act="retry">Volver a empezar</button>`;
 $('#resIn').innerHTML = `<img class="bee skin" src="${A(r.pass ? 'bee-cheer' : 'bee-think')}" alt="">
  <p class="mute small" style="font-weight:800">${daily ? 'Reto diario' : `${P[p].n} · ${mName(p, m)}`}</p>
  <h1>${r.pass ? r.title || '¡Misión cumplida!' : r.title || 'Casi lo logras'}</h1>
  <div class="big3">${starsHtml(r.stars)}</div>${r.msg ? `<p>${r.msg}</p>` : ''}${r.pass ? '' : '<p class="restart">No pasaste la prueba. Para avanzar tienes que volver a empezar esta misión desde el principio.</p>'}
  <div class="tiles">${(r.stats || []).map(([ic, v, l]) => `<div class="tile"><b><img src="${A(ic)}" alt="">${v}</b><span>${l}</span></div>`).join('')}</div>
  <div class="gains">${gains.map(([ic, t], i) => `<div style="animation-delay:${.1 + i * .08}s"><img src="${A(ic)}" alt="">${esc(t)}</div>`).join('')}</div>
  <div class="row" style="justify-content:center">${nextBtn}${r.pass && !daily ? '<button class="btn gh" data-act="retry">Jugar otra vez</button>' : ''}${daily ? '' : `<button class="btn gh" data-act="planet" data-k="${p}">Planeta</button>`}<button class="btn gh" data-act="tab" data-t="map">Mapa</button></div>`;
 show('result');
 if (chestQ.length) setTimeout(chestModal, 900); else setTimeout(adModal, 1100);
}

/* ================= Misión 1: Lección ================= */
function learn(p) {
 const pl = P[p], qs = shuf(pl.tf).slice(0, 3), QT = 12 + (hasPw('Supervisa') ? 3 : 0); let step = 0, mist = 0, ans = null, qt = null, tl = 0;
 const clock = () => { clearInterval(qt); tl = QT; qt = setInterval(() => { const w = Math.ceil(tl); tl -= .1; const e = $('#lnT'); if (e) { e.style.width = Math.max(0, tl / QT * 100) + '%'; e.classList.toggle('lo', tl < 4); } const c = $('#lnS'); if (c) c.textContent = Math.max(0, Math.ceil(tl)) + ' s'; if (tl < 3.9 && Math.ceil(tl) < w) SFX.tick(); if (tl <= 0) { clearInterval(qt); ans = -1; mist++; SFX.bad(); draw(); } }, 100); };
 actShell(pl.n, 'Lección');
 const draw = () => {
  $('#actInfo').innerHTML = `<span class="chip">${Math.min(step + 1, 6)}/6</span>`;
  if (step < 3) {
   const c = pl.c[step];
   $('#actB').innerHTML = `<div class="lc"><img class="skin" src="${A('bee-study')}" alt=""><div><p class="mute small" style="font-weight:800">Idea ${step + 1} de 3</p><h2>${c[0]}</h2><p class="big">${c[1]}</p><div class="row saybox" style="margin-top:18px"><span class="say-src" hidden>${c[0]}. ${c[1]}</span>${sayBtn()}${vidBtn(`m-${p}-${step + 1}`, 'Mini clase de esta idea')}${step === 0 ? LIB.videos.filter(v => v[5] === pl.n).map(v => `<button class="icb" data-act="vid" data-id="${v[0]}">▶ Ver la clase en video</button>`).join('') : ''}<button class="btn" data-x="next">${step < 2 ? 'Siguiente idea' : 'Ponme a prueba'}</button></div></div></div>`;
  } else {
   const q = qs[step - 3];
   $('#actB').innerHTML = `<div class="tbar"><i id="lnT" style="width:${ans == null ? 100 : 0}%"></i></div><div class="qbox"><p class="hint">¿Verdadero o falso? (${step - 2} de 3) · <b id="lnS">${ans == null ? QT + ' s' : ''}</b></p><h2>${q[0]}</h2><div class="opts">${['Verdadero', 'Falso'].map((o, k) => `<button class="opt${ans != null ? ((k === 0) === q[1] ? ' good' : ans === k ? ' bad' : '') : ''}" data-x="a" data-k="${k}"${ans != null ? ' disabled' : ''}><kbd>${k + 1}</kbd>${o}</button>`).join('')}</div>${ans != null ? `<div class="fb ${(ans === 0) === q[1] ? 'ok' : 'no'}"><b>${(ans === 0) === q[1] ? '¡Correcto!' : `${ans < 0 ? 'Se acabó el tiempo. ' : ''}Es ${q[1] ? 'verdadero' : 'falso'}`}</b>${q[2]}</div><button class="btn" data-x="next">Continuar</button>` : ''}</div>`;
   if (ans == null) clock();
  }
 };
 const on = e => {
  const b = e.target.closest('[data-x]'); if (!b) return;
  if (b.dataset.x === 'a' && ans == null) { clearInterval(qt); ans = +b.dataset.k; const ok = (ans === 0) === qs[step - 3][1]; ok ? SFX.ok() : (SFX.bad(), mist++); draw(); }
  else if (b.dataset.x === 'next') {
   step++; ans = null;
   if (step >= 6) { if (mist >= 2) { finish({pass: false, stars: 0, honey: 0, title: 'Hay que volver a empezar', msg: 'Necesitas al menos 2 de 3 respuestas correctas. Repasa las 3 ideas con Bee.AI y vuelve a intentarlo.', stats: [['star', `${3 - mist}/3`, 'aciertos']]}); return; } const st = mist === 0 ? 3 : 2; clearInterval(qt); nyxDuel(p, {pass: true, stars: st, honey: 10 + 10 * st, title: '¡Lección aprendida!', stats: [['star', `${3 - mist}/3`, 'aciertos']]}); }
   else draw();
  }
 };
 $('#actB').addEventListener('click', on); stopAct = () => { clearInterval(qt); $('#actB').removeEventListener('click', on); };
 draw();
}

/* ================= Duelo de voz contra Nyx ================= */
/* Tras pasar la lección o el quiz, Nyx hace 3 preguntas con su voz. Se responde hablando (dictado) o tocando.
   12 segundos por pregunta. 2 aciertos rompen sus escudos; 2 fallos y la misión vuelve a empezar. */
const NY = window.PNYX || {say: {}, duel: []};
let DICT = null, dictBound = false, dictH = null, dictOn = false, nyxAud = null;
try { const u = window.claude?.use?.('dictation'); if (u && u.then) u.then(d => { DICT = d; }, () => {}); } catch (e) {}
function dictBind() {
 if (!DICT || dictBound) return; dictBound = true;
 try {
  DICT.onPartial(({text}) => dictH && dictH('p', text));
  DICT.onFinal(({text}) => dictH && dictH('f', text));
  DICT.onState(({state, reason}) => { dictOn = state === 'listening'; dictH && dictH('s', state, reason); });
 } catch (e) {}
}
function nyxSay(id, done) {
 try { nyxAud && nyxAud.pause(); } catch (e) {}
 const a = new Audio(`assets/nyx/${id}.mp3`); nyxAud = a; let fired = false;
 const end = () => { if (fired) return; fired = true; clearTimeout(t); if (done) done(); };
 const t = setTimeout(end, 30000);
 a.onended = end; a.onerror = () => setTimeout(end, 1800);
 const pr = a.play(); if (pr && pr.catch) pr.catch(() => setTimeout(end, 2200));
}
const nrm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
const STOPW = new Set('para como una uno que cada solo sobre entre desde hasta este esta estos estas con por los las del muy mas menos sus'.split(' '));
function nyxMatch(txt, q) {
 const t = ' ' + nrm(txt) + ' ', words = t.trim().split(' ');
 if (q.tf) {
  if (/ no es (verdad|cierto)/.test(t)) return 1;
  const v = /verdad|cierto|correcto| si /.test(t), f = /fals|mentira|incorrect| no /.test(t);
  return v && !f ? 0 : f && !v ? 1 : -1;
 }
 const sc = q.o.map(o => { let tk = nrm(o).split(' ').filter(w => w.length >= 4 && !STOPW.has(w)); if (!tk.length) tk = nrm(o).split(' ').filter(w => w.length >= 2); return tk.length ? tk.filter(w => t.includes(' ' + w.slice(0, 5)) || t.includes(w)).length / tk.length : 0; });
 const best = Math.max(...sc), k = sc.indexOf(best);
 if (best >= .5 && sc.filter(x => x === best).length === 1) return k;
 if (words.length <= 4) {
  const m = t.match(/ (a|b|c) ?$/) || t.match(/(?:opcion|inciso|letra|la) (a|b|c) /); if (m) return 'abc'.indexOf(m[1]);
  const o = ['primer', 'segund', 'tercer'].findIndex(x => t.includes(' ' + x)); if (o >= 0) return o;
 }
 return -1;
}
const micSvg = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
function nyxDuel(p, r) {
 stopAct(); stopAct = () => {};
 const pool = shuf(NY.duel[p] || []).slice(0, 3), QT = 12 + (hasPw('Visiona') ? 3 : 0) + (gEq('eclipse') ? 4 : 0); let hid = -1;
 if (pool.length < 3) { finish(r); return; }
 let i = -1, hits = 0, miss = 0, phase = 'intro', ans = null, tl = 0, qt = null, voice = false, allVoice = true, talking = false, over = false;
 dictBind();
 actShell(P[p].n, 'Duelo contra Nyx'); duelOn = true; music();
 SFX.boss();
 const sayG = (k, cb) => { const a = NY.say[k] || [''], n = Math.floor(Math.random() * a.length); bub(a[n]); talk(true); nyxSay(`nyx-${k}${n}`, () => { talk(false); if (!over || k === 'win' || k === 'lose') cb && cb(); }); };
 const bub = txt => { const b = $('#nyB'); if (b) { b.textContent = txt; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } };
 const talk = on => { talking = on; const im = $('#nyI'); if (im) im.classList.toggle('talk', on); };
 const hud = () => { const h = $('#nyH'); if (h) h.innerHTML = `<div class="nyx-sh" aria-label="Escudos de Nyx">${[0, 1].map(k => `<i class="${k < hits ? 'broke' : ''}"></i>`).join('')}<span>Escudos de Nyx</span></div><div class="nyx-hp" aria-label="Tus vidas"><span>Tú</span>${[0, 1].map(k => `<img src="${A('heart')}" alt="" class="${k < miss ? 'gone' : ''}">`).join('')}</div>`; };
 const micState = (msg) => {
  const m = $('#nyM'); if (!m) return;
  if (!voice) { m.innerHTML = ''; return; }
  m.innerHTML = dictOn ? `<span class="nyx-mic on">${micSvg}<b>${talking ? 'Nyx está hablando…' : 'Te escucho, di tu respuesta'}</b></span>${msg ? `<p class="nyx-heard"></p>` : ''}` : `<button class="btn sm cy" data-x="mic">${micSvg}Activar el micrófono</button>`;
  if (msg) { const h = m.querySelector('.nyx-heard'); if (h) h.textContent = msg; }
 };
 const startMic = () => {
  if (!DICT) return;
  try { const pr = DICT.start(); if (pr && pr.catch) pr.catch(e => { const c = String(e && (e.code || e.message || e)); voice = false; allVoice = false; toast(/not_granted/.test(c) ? 'Sin permiso de micrófono: responde tocando.' : 'No se pudo activar el micrófono: responde tocando.'); micState(); }); } catch (e) { voice = false; allVoice = false; }
 };
 const stopMic = () => { try { if (DICT && dictOn) DICT.stop().catch?.(() => {}); } catch (e) {} };
 const clock = () => {
  clearInterval(qt); tl = QT;
  qt = setInterval(() => { const w = Math.ceil(tl); tl -= .1; const e = $('#nyT'); if (e) { e.style.width = Math.max(0, tl / QT * 100) + '%'; e.classList.toggle('lo', tl < 4); } const c = $('#nyS'); if (c) c.textContent = Math.max(0, Math.ceil(tl)) + ' s'; if (tl < 3.9 && Math.ceil(tl) < w) SFX.tick(); if (tl <= 0) resolve(-1, 'time'); }, 100);
 };
 const drawQ = () => {
  const q = pool[i], z = $('#nyQ'); if (!z) return;
  z.innerHTML = `<div class="nyx-rd"><b>Pregunta ${i + 1}</b><span id="nyS">${ans == null ? (talking ? 'Escucha…' : QT + ' s') : ''}</span></div><div class="tbar"><i id="nyT" style="width:${ans == null ? 100 : 0}%"></i></div>
   <h2>${q.q}</h2><div class="opts">${q.o.map((o, k) => `<button class="opt${ans != null ? (k === q.a ? ' good' : k === ans ? ' bad' : '') : k === hid ? ' gone' : ''}" data-x="a" data-k="${k}"${ans != null || k === hid ? ' disabled' : ''}><kbd>${q.tf ? (k ? 'F' : 'V') : 'ABC'[k]}</kbd>${o}</button>`).join('')}</div>
   ${ans != null ? `<div class="fb ${ans === q.a ? 'ok' : 'no'}"><b>${ans === q.a ? '¡Escudo roto!' : ans < 0 ? 'Se acabó el tiempo' : 'Incorrecto'}</b>${q.why}</div>` : ''}${ans == null && !q.tf && hid < 0 && (S.boosts.hint | 0) > 0 ? `<button class="btn sm gh" data-x="hint">Usar pista contra Nyx (${S.boosts.hint})</button>` : ''}<div id="nyM"></div>`;
  micState();
 };
 const ask = () => {
  i++; ans = null; hid = -1; phase = 'ask'; drawQ();
  const q = pool[i]; bub(q.tf ? `¿Verdadero o falso? ${q.q}` : `${q.q} ¿${q.o.join(', ')}?`); talk(true); micState();
  nyxSay(q.f, () => { talk(false); if (over || ans != null) return; const s = $('#nyS'); if (s) s.textContent = QT + ' s'; micState(); clock(); });
 };
 function resolve(k, how) {
  if (ans != null || phase !== 'ask' || over) return;
  clearInterval(qt); ans = k; phase = 'react';
  if (how !== 'voice') allVoice = false;
  try { nyxAud && nyxAud.pause(); } catch (e) {} talk(false);
  const ok = k === pool[i].a;
  if (ok) { hits++; SFX.ok(); } else { miss++; SFX.bad(); }
  hud(); drawQ();
  const done = hits >= 2 || miss >= 2;
  sayG(k < 0 ? 'late' : ok ? 'ok' : 'bad', () => { if (over) return; done ? end() : ask(); });
 }
 function end() {
  over = true; phase = 'end'; clearInterval(qt); stopMic();
  const won = hits >= 2, z = $('#nyQ');
  if (won) { S.nyx = S.nyx || {}; S.nyx[p] = (S.nyx[p] | 0) + 1; if (allVoice) S.st.nyxV = (S.st.nyxV | 0) + 1; save(); }
  const im = $('#nyI'); if (im) im.classList.add(won ? 'lost' : 'won');
  if (z) z.innerHTML = `<div class="nyx-end"><h2>${won ? '¡Venciste a Nyx!' : 'Nyx te venció'}</h2><p>${won ? `Rompiste sus 2 escudos${allVoice ? ' respondiendo solo con tu voz' : ''}. Tu pensamiento crítico protege a ${P[p].n}.` : 'Fallaste 2 preguntas del duelo. Para avanzar tienes que volver a empezar la misión desde el principio.'}</p><button class="btn${won ? '' : ' cy'}" data-x="fin">${won ? 'Reclamar la victoria' : 'Ver resultado'}</button></div>`;
  won ? SFX.win() : SFX.lose();
  sayG(won ? 'win' : 'lose');
 }
 const fin = () => {
  try { nyxAud && nyxAud.pause(); } catch (e) {}
  const st = [...(r.stats || []), ['trophy', `${hits}/${hits + miss}`, 'duelo con Nyx']];
  if (hits >= 2) finish({...r, honey: (r.honey || 0) + 25, title: '¡Venciste a Nyx!', msg: `${r.title || 'Misión superada'} y además rompiste los escudos de Nyx: +25 de miel.`, stats: st});
  else finish({pass: false, stars: 0, honey: 0, title: 'Nyx te venció', msg: 'Pasaste el quiz, pero en el duelo de voz necesitas 2 aciertos de 3. Así Nyx comprueba que las respuestas salen de tu cabeza.', stats: st});
 };
 const begin = useVoice => {
  voice = useVoice && !!DICT; allVoice = voice;
  if (voice) startMic();
  try { nyxAud && nyxAud.pause(); } catch (e) {}
  talk(false); ask();
 };
 dictH = (kind, text) => {
  if (over || !voice) return;
  if (kind === 's') { micState(); return; }
  if (phase !== 'ask' || ans != null || talking) return;
  if (kind === 'p') { micState(`«${text}»`); return; }
  const k = nyxMatch(text, pool[i]);
  if (k >= 0) resolve(k, 'voice'); else micState(`«${text}» — no te entendí. Dilo otra vez o toca tu respuesta.`);
 };
 $('#actB').innerHTML = `<div class="nyx"><div id="nyH" class="nyx-hud"></div><div class="nyx-stage"><img id="nyI" class="nyx-img" src="${A('nyx')}" alt="Nyx, la Reina del Panal Oscuro"><p id="nyB" class="nyx-bub"></p></div>
  <div id="nyQ" class="nyx-q"><div class="nyx-intro"><h2>Duelo de voz contra Nyx</h2><p>Nyx sospecha que usaste ayuda. Te hará 3 preguntas en voz alta y tendrás ${QT} segundos para cada una. Rompe sus 2 escudos acertando 2; si fallas 2, vuelves a empezar la misión.</p>
  <div class="row" style="justify-content:center">${DICT ? `<button class="btn" data-x="voice">${micSvg}Responder con mi voz</button><button class="btn gh" data-x="tap">Prefiero tocar</button>` : `<button class="btn" data-x="tap">Aceptar el duelo</button>`}</div>
  ${DICT ? '<p class="small mute">Di la respuesta: «Enigma», «la B», «verdadero»… La primera vez se te pedirá permiso para el micrófono.</p>' : '<p class="small mute">Aquí respondes tocando. El duelo por voz funciona en Chrome y en la app de escritorio de Claude.</p>'}</div></div></div>`;
 hud();
 sayG('intro');
 const on = e => {
  const b = e.target.closest('[data-x]'); if (!b) return;
  const x = b.dataset.x;
  if (x === 'voice' && phase === 'intro') begin(true);
  else if (x === 'tap' && phase === 'intro') begin(false);
  else if (x === 'a') resolve(+b.dataset.k, 'tap');
  else if (x === 'mic') startMic();
  else if (x === 'hint' && phase === 'ask' && ans == null && hid < 0 && S.boosts.hint > 0) { const q = pool[i]; hid = pick([0, 1, 2].filter(k => k !== q.a)); S.boosts.hint--; save(); SFX.power(); drawQ(); }
  else if (x === 'fin') fin();
 };
 const key = e => { if (phase !== 'ask' || ans != null) return; const q = pool[i], m = q.tf ? {v: 0, f: 1, 1: 0, 2: 1} : {a: 0, b: 1, c: 2, 1: 0, 2: 1, 3: 2}, k = m[e.key.toLowerCase()]; if (k != null) resolve(k, 'tap'); };
 $('#actB').addEventListener('click', on); addEventListener('keydown', key);
 stopAct = () => { over = true; clearInterval(qt); stopMic(); dictH = null; duelOn = false; try { nyxAud && nyxAud.pause(); } catch (e) {} $('#actB').removeEventListener('click', on); removeEventListener('keydown', key); music(); };
}

/* ================= Accesorios, títulos y marcos ================= */
/* Los accesorios se dibujan sobre la imagen de Bee.AI saludando (caja de 100 × 100). */
const ACCS = [
 {id: 'none', n: 'Sin accesorio', svg: '', price: 0},
 {id: 'cap', n: 'Gorra del Panal', price: 140, svg: '<path d="M43 29 Q44 11 62 10 Q79 11 82 27 Z" fill="#ffc21a" stroke="#7a4f00" stroke-width="1.2"/><path d="M80 25 Q92 24 98 30 L80 30 Z" fill="#e09a00" stroke="#7a4f00" stroke-width="1"/><circle cx="62" cy="11" r="2.4" fill="#7a4f00"/><path d="M55 20 l4 -3 l4 3 l-4 3z" fill="#7a4f00"/>'},
 {id: 'shades', n: 'Lentes de sol', price: 160, svg: '<rect x="60" y="30" width="12" height="8" rx="3.5" fill="#111" stroke="#ffc21a" stroke-width="1.2"/><rect x="74" y="30" width="12" height="8" rx="3.5" fill="#111" stroke="#ffc21a" stroke-width="1.2"/><path d="M72 33.5h2M56 32l4 1" stroke="#ffc21a" stroke-width="1.4"/><path d="M62 32l4 -1" stroke="#fff" stroke-width="1" opacity=".6"/>'},
 {id: 'bow', n: 'Moño elegante', price: 120, svg: '<path d="M62 58 L50 52 L50 64 Z M62 58 L74 52 L74 64 Z" fill="#ff3df2" stroke="#7a0a70" stroke-width="1.2"/><circle cx="62" cy="58" r="3" fill="#ff8af7" stroke="#7a0a70"/>'},
 {id: 'scarf', n: 'Bufanda de invierno', price: 180, svg: '<path d="M46 55 Q62 62 80 53 L81 59 Q62 69 45 61 Z" fill="#ff5a7a" stroke="#7a1022" stroke-width="1"/><path d="M50 60 L46 76 L53 76 L56 62 Z" fill="#ff5a7a" stroke="#7a1022" stroke-width="1"/><path d="M48 70h6M47 73h6" stroke="#fff" stroke-width="1.2"/>'},
 {id: 'flower', n: 'Flor de miel', price: 100, svg: '<g transform="translate(47 22)"><circle r="4" cx="0" cy="-5" fill="#ff8af7"/><circle r="4" cx="5" cy="0" fill="#ff8af7"/><circle r="4" cx="0" cy="5" fill="#ff8af7"/><circle r="4" cx="-5" cy="0" fill="#ff8af7"/><circle r="3.2" fill="#ffc21a"/></g>'},
 {id: 'monocle', n: 'Monóculo', price: 220, svg: '<circle cx="79" cy="34" r="6.5" fill="rgba(180,240,255,.25)" stroke="#ffc21a" stroke-width="1.6"/><path d="M79 40.5 Q76 52 69 58" stroke="#ffc21a" stroke-width="1" fill="none"/>'},
 {id: 'wizard', n: 'Sombrero de mago', price: 320, svg: '<path d="M42 30 L84 26 L70 -2 Z" fill="#3b1a8f" stroke="#ffc21a" stroke-width="1.2"/><path d="M40 30 Q63 22 87 26 L86 30 Q63 27 41 34 Z" fill="#2a1270" stroke="#ffc21a" stroke-width="1"/><path d="M62 12 l1.5 3 3 .5 -2.3 2 .6 3 -2.8 -1.5 -2.8 1.5 .6 -3 -2.3 -2 3 -.5z" fill="#ffc21a"/><circle cx="72" cy="20" r="1.3" fill="#fff"/>'},
 {id: 'grad', n: 'Birrete de graduación', price: 380, svg: '<path d="M62 8 L90 17 L62 26 L34 17 Z" fill="#141414" stroke="#ffc21a" stroke-width="1"/><path d="M46 21 L46 28 Q62 34 78 28 L78 21" fill="#202020"/><path d="M62 17 L86 19 L86 32" stroke="#ffc21a" stroke-width="1.2" fill="none"/><path d="M84 32h4l-1 6h-2z" fill="#ffc21a"/>'},
 {id: 'crown', n: 'Corona real', lock: 'Se gana con el logro Reina del Panal', svg: '<path d="M46 25 L48 9 L55 18 L62 6 L69 18 L76 9 L78 25 Z" fill="#ffc21a" stroke="#7a4f00" stroke-width="1.2"/><circle cx="62" cy="19" r="2.6" fill="#ff3df2"/><circle cx="52" cy="21" r="1.8" fill="#22e4ff"/><circle cx="72" cy="21" r="1.8" fill="#22e4ff"/>'},
 {id: 'helmet', n: 'Casco espacial', pro: '2.99', svg: '<circle cx="61" cy="39" r="28" fill="rgba(150,225,255,.16)" stroke="#d6f6ff" stroke-width="1.8"/><path d="M45 22 Q52 15 61 14" stroke="#fff" stroke-width="2.2" fill="none" opacity=".8" stroke-linecap="round"/><rect x="48" y="64" width="26" height="6" rx="3" fill="#8fa3b8" stroke="#d6f6ff"/>'},
 {id: 'halo', n: 'Halo dorado', pro: '1.99', svg: '<ellipse cx="62" cy="10" rx="17" ry="4.5" fill="none" stroke="#ffe36b" stroke-width="3"/><ellipse cx="62" cy="10" rx="17" ry="4.5" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>'},
 {id: 'horns', n: 'Cuernos de Nyx', pro: '2.49', svg: '<path d="M48 26 Q36 14 42 2 Q46 14 55 21 Z" fill="#7a1fd0" stroke="#e07bff" stroke-width="1.2"/><path d="M75 22 Q86 10 82 -1 Q76 11 69 19 Z" fill="#7a1fd0" stroke="#e07bff" stroke-width="1.2"/>'},
 {id: 'vr', n: 'Visor de realidad virtual', pro: '3.49', svg: '<rect x="56" y="27" width="34" height="14" rx="6" fill="#16123d" stroke="#22e4ff" stroke-width="1.6"/><rect x="60" y="31" width="26" height="6" rx="3" fill="#22e4ff" opacity=".75"/><path d="M56 32 Q47 30 44 36" stroke="#22e4ff" stroke-width="2" fill="none"/>'},
 {id: 'neon', n: 'Antenas de neón', pro: '1.49', svg: '<circle cx="69" cy="5" r="5" fill="#ff3df2" opacity=".85"/><circle cx="90" cy="17" r="5" fill="#ff3df2" opacity=".85"/><circle cx="69" cy="5" r="9" fill="#ff3df2" opacity=".25"/><circle cx="90" cy="17" r="9" fill="#ff3df2" opacity=".25"/>'}
];
const TITLES = [
 {id: 'none', n: 'Sin título', price: 0},
 {id: 'curiosa', n: 'Mente curiosa', price: 100},
 {id: 'datos', n: 'Domadora de datos', price: 220},
 {id: 'prompts', n: 'Susurradora de prompts', price: 300},
 {id: 'bugs', n: 'Cazadora de bugs', price: 400},
 {id: 'agentes', n: 'Arquitecta de agentes', price: 600},
 {id: 'escudos', n: 'Rompe-escudos', lock: 'Se gana con el logro Primera grieta'},
 {id: 'nemesis', n: 'Némesis de Nyx', lock: 'Se gana con el logro Pensamiento crítico'},
 {id: 'leyenda', n: 'Leyenda del Panal', pro: '1.99'},
 {id: 'fundadora', n: 'Fundadora del Panal', pro: '4.99'}
];
const FRAMES = [
 {id: 'none', n: 'Sin marco', css: 'var(--line)', price: 0},
 {id: 'miel', n: 'Panal de miel', css: 'linear-gradient(135deg,#ffe36b,#ffb000)', price: 150},
 {id: 'cian', n: 'Circuito cian', css: 'linear-gradient(135deg,#8ff4ff,#22e4ff,#0b8ea3)', price: 220},
 {id: 'neon', n: 'Neón rosa', css: 'linear-gradient(135deg,#ff8af7,#ff3df2,#8b3dff)', price: 320},
 {id: 'nyx', n: 'Sombra de Nyx', css: 'linear-gradient(135deg,#1a0626,#a020f0,#e07bff)', lock: 'Se gana con el logro Pensamiento crítico'},
 {id: 'galaxia', n: 'Galaxia', css: 'linear-gradient(135deg,#22e4ff,#8b3dff,#ff3df2,#ffc21a)', pro: '2.49'},
 {id: 'oro', n: 'Oro de 24 quilates', css: 'linear-gradient(135deg,#fff3b0,#ffc21a,#a86b00,#ffe36b)', pro: '3.99'}
];
const accSvg = id => { const a = ACCS.find(x => x.id === id); return a && a.svg ? `<svg class="acc" viewBox="0 0 100 100" aria-hidden="true">${a.svg}</svg>` : ''; };
const skF = s => { const f = cssF(s.ops); return s.glow ? (f === 'none' ? '' : f + ' ') + `drop-shadow(0 0 7px ${s.glow})` : f; };
const beeAv = (skin, acc, cls = '') => { const s = skinOf(skin); return `<span class="bav ${cls}"><img src="${A('bee-wave')}" alt="" style="filter:${skF(s)}"${s.ops === 'rainbow' ? ' class="rbw"' : ''}>${s.armor ? armSvg(s) : ''}${accSvg(acc)}</span>`; };
const titleOf = id => (TITLES.find(t => t.id === id) || TITLES[0]);
const frameOf = id => (FRAMES.find(t => t.id === id) || FRAMES[0]);
const SHOPC = {skin: {list: () => SKINS, key: id => id, eq: () => S.skin}, trail: {list: () => TRAILS, key: id => 't-' + id, eq: () => S.trail}, acc: {list: () => ACCS, key: id => 'a-' + id, eq: () => S.acc || 'none'}, title: {list: () => TITLES, key: id => 'ti-' + id, eq: () => S.title || 'none'}, frame: {list: () => FRAMES, key: id => 'f-' + id, eq: () => S.frame || 'none'}};
const owns = (t, it) => !!(S.own[SHOPC[t].key(it.id)] || it.id === 'none' || (t === 'skin' && it.id === 'orig'));
function shopBtn(t, it) {
 const own = owns(t, it), eq = SHOPC[t].eq() === it.id;
 if (own) return `<button class="btn sm${eq ? ' gh' : ' cy'}" data-act="equip" data-t="${t}" data-id="${it.id}"${eq ? ' disabled' : ''}>${eq ? 'Equipado' : 'Equipar'}</button>`;
 if (it.pro) return `<button class="btn sm pro" data-act="pro" data-t="${t}" data-id="${it.id}">PRO · US$${it.pro}</button>`;
 if (it.lock) return `<p>${it.lock}</p>`;
 return `<button class="btn sm" data-act="buy" data-t="${t}" data-id="${it.id}"${S.honey < it.price ? ' disabled' : ''}><img src="${A('honey')}" alt="">${it.price}</button>`;
}
const proTag = it => it.pro ? '<span class="protag">PRO</span>' : '';
function tabShop() {
 const segs = [['skins', 'Apariencias'], ['acc', 'Accesorios'], ['trails', 'Estelas'], ['rank', 'Ranking'], ['boosts', 'Mejoras']];
 let items = '';
 if (shopTab === 'skins') items = SKINS.filter(s => !s.armor).map(s => `<div class="shopi${S.skin === s.id ? ' eq' : ''}${s.pro ? ' isPro' : ''}">${proTag(s)}<div class="pv">${beeAv(s.id, S.acc)}</div><h3>${s.n}</h3>${shopBtn('skin', s)}</div>`).join('');
 else if (shopTab === 'acc') items = ACCS.map(a => `<div class="shopi${(S.acc || 'none') === a.id ? ' eq' : ''}${a.pro ? ' isPro' : ''}">${proTag(a)}<div class="pv">${beeAv(S.skin, a.id)}</div><h3>${a.n}</h3>${shopBtn('acc', a)}</div>`).join('');
 else if (shopTab === 'trails') items = TRAILS.map(t => `<div class="shopi${S.trail === t.id ? ' eq' : ''}${t.pro ? ' isPro' : ''}">${proTag(t)}<div class="pv"><div class="trailpv" style="background:${t.c ? `linear-gradient(90deg,transparent,${t.c.join(',')})` : 'rgba(255,255,255,.06)'}"></div></div><h3>${t.n}</h3>${shopBtn('trail', t)}</div>`).join('');
 else if (shopTab === 'rank') items = `<p class="lead" style="grid-column:1/-1">Así te verán los demás en el ranking.</p>` + TITLES.map(t => `<div class="shopi${(S.title || 'none') === t.id ? ' eq' : ''}${t.pro ? ' isPro' : ''}">${proTag(t)}<div class="pv"><span class="ttl">${t.id === 'none' ? '—' : esc(t.n)}</span></div><h3>Título: ${t.n}</h3>${shopBtn('title', t)}</div>`).join('') + FRAMES.map(f => `<div class="shopi${(S.frame || 'none') === f.id ? ' eq' : ''}${f.pro ? ' isPro' : ''}">${proTag(f)}<div class="pv"><span class="frm" style="--fr:${f.css}">${beeAv(S.skin, S.acc, 'sm')}</span></div><h3>Marco: ${f.n}</h3>${shopBtn('frame', f)}</div>`).join('');
 else items = BOOSTS.map(b => `<div class="shopi"><div class="pv"><img src="${A(b.ic)}" alt="" style="max-height:90px"></div><h3>${b.n}</h3><p>${b.d}</p><p>Tienes: <b>${S.boosts[b.id] | 0}</b></p><button class="btn sm" data-act="buy" data-t="boost" data-id="${b.id}"${S.honey < b.price ? ' disabled' : ''}><img src="${A('honey')}" alt="">${b.price}</button></div>`).join('');
 $('#hubB').innerHTML = `<h1>Tienda del Panal</h1><p class="lead">Tienes <b>${S.honey}</b> de miel. Gánala en vuelos, misiones, logros, cofres y la recompensa diaria. Los artículos <span class="protag in">PRO</span> se comprarán con dinero real en el sitio oficial.</p><div class="seg">${segs.map(([k, n]) => `<button class="${shopTab === k ? 'on' : ''}" data-act="shoptab" data-t="${k}">${n}</button>`).join('')}</div><div class="grid">${items}</div>`;
 $$('.rbw').forEach(i => i.style.animation = 'hue 3s linear infinite');
}
function proModal(t, id) {
 const it = SHOPC[t]?.list().find(x => x.id === id); if (!it) return;
 modal(`<span class="protag in">PRO</span><h2>${it.n}</h2><div class="pv" style="max-width:200px;margin:8px auto">${t === 'acc' ? beeAv(S.skin, it.id) : t === 'skin' ? beeAv(it.id, S.acc) : t === 'frame' ? `<span class="frm" style="--fr:${it.css}">${beeAv(S.skin, S.acc, 'sm')}</span>` : t === 'trail' ? `<div class="trailpv" style="background:linear-gradient(90deg,transparent,${it.c.join(',')})"></div>` : `<span class="ttl">${esc(it.n)}</span>`}</div><p><b>US$${it.pro}</b> · pago único</p><p class="mute">Los artículos PRO se venderán en el sitio oficial de Panal Game AI, que estamos preparando. Ahí podrás pagar con tarjeta y tu compra aparecerá en tu cuenta. Mientras tanto, todo lo demás de la tienda se consigue con miel.</p><button class="btn" data-act="close">Entendido</button>`);
}

/* ================= Ranking compartido ================= */
const RK = {init: false, db: null, me: null, rows: null, state: 'wait', last: '', t: 0, q: null};
const rkOn = () => S.rkOn == null ? S.ageG !== 'kid' : !!S.rkOn;
const nBoss = () => P.filter((_, i) => power(i)).length;
function rkInit() {
 if (RK.init) return; RK.init = true;
 const u = window.claude?.use; if (!u) { RK.state = 'off'; return; }
 const to = setTimeout(() => { if (RK.state === 'wait') { RK.state = 'off'; if (tab === 'rank' && !$('#hub').hidden) tabRank(); } }, 15000);
 Promise.all([u('db'), u('user')]).then(async ([db, user]) => {
  clearTimeout(to);
  if (!db) { RK.state = 'off'; if (tab === 'rank' && !$('#hub').hidden) tabRank(); return; }
  RK.db = db; try { RK.me = user ? await user.id() : null; } catch (e) {}
  RK.state = 'on';
  try {
   db.collection('ranking').orderBy('xp', 'desc').limit(100).onSnapshot(snap => { RK.rows = snap.docs.map(d => ({id: d.id, ...d.data()})); if (tab === 'rank' && !$('#hub').hidden) tabRank(); }, () => { RK.rows = RK.rows || []; });
  } catch (e) {}
  rkPush();
 }, () => { clearTimeout(to); RK.state = 'off'; });
}
function rkPush() {
 if (!RK.db || !RK.me) return;
 const ref = RK.db.doc('ranking/' + RK.me);
 if (!rkOn() || !S.name) { if (RK.last !== 'gone') { RK.last = 'gone'; try { ref.delete().catch?.(() => {}); } catch (e) {} } return; }
 const d = {name: String(S.name).slice(0, 16), xp: S.xp | 0, stars: totStars(), boss: nBoss(), nyx: Object.keys(S.nyx || {}).length, rank: RANKS[rank()][1], title: S.title || 'none', frame: S.frame || 'none', skin: S.skin, acc: S.acc || 'none'};
 const k = JSON.stringify(d); if (k === RK.last) return;
 clearTimeout(RK.q);
 RK.q = setTimeout(() => { RK.last = k; try { const pr = ref.set({...d, ts: Date.now()}); if (pr && pr.catch) pr.catch(() => { RK.last = ''; }); } catch (e) { RK.last = ''; } }, 800);
}
function tabRank() {
 rkInit(); rkPush();
 const me = {id: RK.me || 'me', name: S.name || 'Tú', xp: S.xp | 0, stars: totStars(), boss: nBoss(), nyx: Object.keys(S.nyx || {}).length, rank: RANKS[rank()][1], title: S.title || 'none', frame: S.frame || 'none', skin: S.skin, acc: S.acc || 'none'};
 let rows = (RK.rows || []).filter(r => r && typeof r.name === 'string');
 if (rkOn() && S.name) rows = [...rows.filter(r => r.id !== me.id), me];
 rows.sort((a, b) => (b.xp | 0) - (a.xp | 0) || (b.stars | 0) - (a.stars | 0));
 const pos = rows.findIndex(r => r.id === me.id);
 const row = (r, i) => { const mine = r.id === me.id, sk = SKINS.some(s => s.id === r.skin) ? r.skin : 'orig', ac = ACCS.some(a => a.id === r.acc) ? r.acc : 'none', ti = TITLES.find(t => t.id === r.title && t.id !== 'none'), fr = frameOf(r.frame);
  return `<li class="rkr${mine ? ' me' : ''}${i < 3 ? ' top' + (i + 1) : ''}"><b class="pos">${i + 1}</b><span class="frm" style="--fr:${fr.css}">${beeAv(sk, ac, 'sm')}</span><div class="who"><h3>${esc(r.name)}${mine ? ' <small>(tú)</small>' : ''}</h3><p>${ti ? `<span class="ttl">${esc(ti.n)}</span> ` : ''}${esc(String(r.rank || ''))}</p></div><div class="nums"><span><b>${r.xp | 0}</b> XP</span><span><b>${r.stars | 0}</b> estrellas</span><span><b>${r.boss | 0}</b> jefes</span><span><b>${r.nyx | 0}</b> vs Nyx</span></div></li>`; };
 const note = RK.state === 'wait' ? '<p class="mute">Conectando con el ranking…</p>' : RK.state === 'off' ? '<div class="card"><h3>Ranking sin conexión</h3><p>El ranking compartido se ve cuando abres el juego en Claude con tu sesión iniciada. Aquí solo ves tu propia puntuación.</p></div>' : '';
 $('#hubB').innerHTML = `<h1>Ranking del Panal</h1><p class="lead">Las y los pilotos con más experiencia. Sube puntos completando misiones, venciendo jefes y derrotando a Nyx.${pos >= 0 ? ` Vas en el lugar <b>${pos + 1}</b> de ${rows.length}.` : ''}</p>
  ${note}
  <div class="card rkset"><div><h3>${S.name ? `Tu nombre en el ranking: ${esc(S.name)}` : 'Ponte un nombre para aparecer'}</h3><p class="small mute">Los demás jugadores verán este nombre, tu título, tu marco y tus puntos. No uses tu nombre completo.</p></div>
   <form id="rkF" class="row"><input id="rkN" maxlength="16" minlength="2" placeholder="Tu nombre de piloto" value="${esc(S.name || '')}" aria-label="Nombre de piloto"><button class="btn sm cy">Guardar</button></form>
   <label class="tg"><input type="checkbox" id="rkOn"${rkOn() ? ' checked' : ''}> Aparecer en el ranking</label></div>
  ${rows.length ? `<ol class="rk">${rows.map(row).join('')}</ol>` : '<p class="mute">Todavía no hay nadie en el ranking. ¡Sé la primera persona!</p>'}
  <p class="small mute">Personaliza cómo te ven en la Tienda → Ranking (títulos y marcos).</p>`;
 $('#rkF').addEventListener('submit', e => { e.preventDefault(); const v = $('#rkN').value.trim().replace(/\s+/g, ' '); if (v.length < 2) { toast('Escribe al menos 2 letras.'); return; } S.name = v.slice(0, 16); save(); rkPush(); toast('Nombre guardado'); tabRank(); });
 $('#rkOn').addEventListener('change', e => { S.rkOn = e.target.checked; save(); RK.last = ''; rkPush(); tabRank(); });
 $$('.rbw').forEach(i => i.style.animation = 'hue 3s linear infinite');
}

/* ================= Pausas comerciales (patrocinadores) ================= */
const SPN = window.PSPON || {every: 3, ads: []};
let adDue = false;
function adTick() { if (!SPN.ads || !SPN.ads.length) return; S.adC = (S.adC | 0) + 1; if (S.adC >= (SPN.every || 3)) { S.adC = 0; adDue = true; } }
function adModal() {
 if (!adDue || !SPN.ads.length || !$('#modal').hidden) return;
 adDue = false;
 const i = (S.adI | 0) % SPN.ads.length, ad = SPN.ads[i]; S.adI = i + 1; S.st.ads = (S.st.ads | 0) + 1; save();
 const url = /^https:\/\//.test(ad.url || '') ? ad.url : '';
 const media = ad.video ? `<video class="admedia" src="${esc(ad.video)}" autoplay muted playsinline loop></video>` : ad.img ? `<img class="admedia" src="${esc(ad.img)}" alt="">` : '';
 modal(`<div class="adbox"><p class="adlab">Pausa comercial · Patrocinado por ${esc(ad.brand || '')}</p>${media}<h2>${esc(ad.title || '')}</h2><p>${esc(ad.text || '')}</p>
  <div class="row" style="justify-content:center">${url ? `<a class="btn cy" href="${esc(url)}" target="_blank" rel="noopener sponsored">${esc(ad.cta || 'Conocer más')}</a>` : ''}<button class="btn gh" id="adGo" data-act="adok" disabled>Continuar en 5</button></div><p class="small mute">Los patrocinadores ayudan a que Panal Game AI siga creciendo. Gracias: +5 de miel al continuar.</p></div>`);
 let n = 5; const tmr = setInterval(() => { n--; const b = $('#adGo'); if (!b) { clearInterval(tmr); return; } if (n <= 0) { clearInterval(tmr); b.disabled = false; b.textContent = 'Continuar'; } else b.textContent = `Continuar en ${n}`; }, 1000);
}

/* ================= Reto extra: Clasificador ================= */
function clsGame(p) {
 const pl = P[p]; if (!pl.cls) return;
 const [ga, gb, list] = pl.cls, items = shuf(list), QT = 6 + (hasPw('Clusteria') ? 3 : 0);
 let i = 0, ok = 0, hearts = 3, ans = null, tl = 0, qt = null, done = false;
 cur = {p, m: 'cls'};
 actShell(pl.n, 'Clasificador');
 const info = () => setInfo(`<span class="chip">${Math.min(i + 1, items.length)}/${items.length}</span><span class="chip">${[0, 1, 2].map(k => `<img src="${A('heart')}" alt="" style="${k < hearts ? '' : 'filter:grayscale(1);opacity:.3'}">`).join('')}</span>`);
 const clock = () => { clearInterval(qt); tl = QT; qt = setInterval(() => { const w = Math.ceil(tl); tl -= .1; const e = $('#csT'); if (e) { e.style.width = Math.max(0, tl / QT * 100) + '%'; e.classList.toggle('lo', tl < 2.5); } if (tl < 2.9 && Math.ceil(tl) < w) SFX.tick(); if (tl <= 0) pickG(-1); }, 100); };
 const draw = () => {
  const it = items[i];
  $('#actB').innerHTML = `<div class="cls"><p class="hint">Manda cada elemento a su grupo. ${QT} segundos por elemento; tienes 3 vidas.</p><div class="tbar"><i id="csT" style="width:${ans == null ? 100 : 0}%"></i></div>
   <div class="clsrow"><button class="clsg a${ans != null && it[1] === 0 ? ' good' : ''}${ans === 0 && it[1] !== 0 ? ' bad' : ''}" data-x="g" data-k="0"${ans != null ? ' disabled' : ''}><kbd>←</kbd>${esc(ga)}</button>
   <div class="clsit${ans != null ? (ans === it[1] ? ' ok' : ' no') : ''}">${esc(it[0])}</div>
   <button class="clsg b${ans != null && it[1] === 1 ? ' good' : ''}${ans === 1 && it[1] !== 1 ? ' bad' : ''}" data-x="g" data-k="1"${ans != null ? ' disabled' : ''}>${esc(gb)}<kbd>→</kbd></button></div>
   ${ans != null ? `<div class="fb ${ans === it[1] ? 'ok' : 'no'}"><b>${ans === it[1] ? '¡Bien clasificado!' : ans < 0 ? 'Se acabó el tiempo' : 'Grupo equivocado'}</b>Va en «${esc(it[1] ? gb : ga)}».</div>` : ''}</div>`;
  info(); if (ans == null) clock();
 };
 function pickG(k) {
  if (ans != null || done) return; clearInterval(qt); ans = k;
  if (k === items[i][1]) { ok++; SFX.ok(); } else { hearts--; SFX.bad(); }
  draw();
  setTimeout(() => { if (done) return; i++; ans = null; if (hearts <= 0 || i >= items.length) end(); else draw(); }, k === items[i][1] ? 650 : 1500);
 }
 function end() {
  done = true; clearInterval(qt);
  const pass = hearts > 0, best = S.cls[p] | 0, first = pass && !best;
  let honey = pass ? ok * 3 + (first ? 20 : 0) : 0; honey = Math.round(honey * honeyMul());
  const xp = pass ? 10 + ok * 2 : 3;
  if (pass && ok > best) S.cls[p] = ok;
  S.honey += honey; S.life += honey; S.xp += xp; S.st.played++; if (ok === items.length) S.st.cls10 = (S.st.cls10 | 0) + 1;
  const got = checkAch(false); adTick(); save(); rkPush();
  pass ? SFX.win() : SFX.lose();
  $('#actB').innerHTML = `<div class="qbox" style="text-align:center"><img class="skin" src="${A(pass ? 'bee-cheer' : 'bee-think')}" alt="" style="width:150px;margin:0 auto"><h2>${pass ? (ok === items.length ? '¡Clasificación perfecta!' : '¡Reto superado!') : 'Te quedaste sin vidas'}</h2><p>${ok} de ${items.length} bien clasificados.${pass ? ` +${honey} de miel y +${xp} de experiencia.` : ' Repasa la lección y vuelve a empezar.'}</p>${got.map(g => `<p class="small">${esc(g[1])}</p>`).join('')}<div class="row" style="justify-content:center"><button class="btn" data-x="again">${pass ? 'Jugar otra vez' : 'Volver a empezar'}</button><button class="btn gh" data-act="planet" data-k="${p}">Volver al planeta</button></div></div>`;
  setTimeout(adModal, 900);
 }
 const on = e => { const b = e.target.closest('[data-x]'); if (!b) return; if (b.dataset.x === 'g') pickG(+b.dataset.k); else if (b.dataset.x === 'again') clsGame(p); };
 const key = e => { if (done || ans != null) return; if (e.key === 'ArrowLeft' || e.key === '1') pickG(0); else if (e.key === 'ArrowRight' || e.key === '2') pickG(1); };
 $('#actB').addEventListener('click', on); addEventListener('keydown', key);
 stopAct = () => { done = true; clearInterval(qt); $('#actB').removeEventListener('click', on); removeEventListener('keydown', key); };
 draw();
}

/* ================= Desafíos Dorados ================= */
const GD = window.PGOLD || {impostor: [], prompts: [], cores: [], flows: []};
const RAR = [
 {n: 'Común', c: '#b4bccb', bg: 'linear-gradient(150deg,#2b303b,#6f7787)', w: 40, h: 40, f: 1},
 {n: 'Rara', c: '#5aa2ff', bg: 'linear-gradient(150deg,#08214f,#2f7dff)', w: 30, h: 70, f: 1.15},
 {n: 'Épica', c: '#c07bff', bg: 'linear-gradient(150deg,#22084a,#8f35f2)', w: 20, h: 110, f: 1.3},
 {n: 'Legendaria', c: '#ffc21a', bg: 'linear-gradient(150deg,#5c3a00,#e0a100 55%,#fff0a0)', w: 9, h: 180, f: 1.5},
 {n: 'Mítica', c: '#ff2bd6', bg: 'linear-gradient(150deg,#030005,#1a0626 45%,#c4129f)', w: 1, h: 300, f: 1.75}
];
const GC = [
 {id: 'fuerza', n: 'Fuerza', e: '🥊', fx: '+25% de daño contra los guardianes: cada jefe necesita un fragmento menos.', how: 'Responde 10 preguntas seguidas sin un solo error.', g: 'La batalla de las sombras', gd: 'Una versión oscura de Bee.AI te reta. Cada acierto la golpea; con un solo error gana ella.'},
 {id: 'rapidez', n: 'Rapidez', e: '⚡', fx: '+30% de velocidad de vuelo: Bee.AI sube y baja más rápido.', how: 'Atrapa 10 respuestas correctas en menos de 45 segundos.', g: 'Tormenta de datos', gd: 'Vuela entre meteoritos de datos y atrapa solo los que traen la respuesta correcta.'},
 {id: 'poder', n: 'Poder', e: '🔮', fx: 'Ataque especial: una vez por vuelo, un rayo dorado borra todos los bugs de la pantalla (botón 🔮 o tecla E).', how: 'Arma la secuencia de un prompt correctamente.', g: 'El laberinto del prompt', gd: 'Encuentra los fragmentos del prompt en orden (Rol, Tarea, Contexto y Formato) antes de que el laberinto se desvanezca.'},
 {id: 'vida', n: 'Vida', e: '❤️', fx: '+1 corazón máximo en vuelos y jefes.', how: 'Detecta 5 respuestas falsas generadas por IA.', g: 'El impostor digital', gd: 'Compara las respuestas de una IA con las fuentes y marca las que inventan datos.'},
 {id: 'armadura', n: 'Armadura', e: '🛡️', fx: 'Empiezas cada vuelo con 6 segundos de escudo. Desbloquea la armadura Golden Bee.', how: 'Repara flujos de automatización rotos.', g: 'Escape del Panal Oscuro', gd: 'Nyx te persigue. Abre cada puerta de seguridad encontrando y reparando el paso roto de un flujo.'},
 {id: 'eclipse', n: 'Eclipse', e: '👑', fx: '+4 segundos en cada pregunta del duelo contra Nyx. Desbloquea la armadura Shadow Bee, la armadura oscura de Nyx.', how: 'Supera el reto avanzado de agentes de IA.', g: 'El núcleo inestable', gd: 'Conecta a los agentes de IA en el orden correcto antes de que el reactor colapse.'}
];
const ARM = [
 {id: 'goldbee', n: 'Golden Bee', ops: [['sepia', 1], ['sat', 2.6], ['bri', 1.18]], glow: '#ffc21a', lock: 'Gana la carta Armadura', t: () => S.gc.armadura != null},
 {id: 'frost', n: 'Frost Bee', ops: [['hue', -75], ['sat', .55], ['bri', 1.4]], glow: '#9fe8ff', lock: 'Supera 3 desafíos dorados', t: () => (S.gqW | 0) >= 3},
 {id: 'inferno', n: 'Inferno Bee', ops: [['hue', 170], ['sat', 2.6], ['bri', .95]], glow: '#ff4d1a', lock: 'Gana un desafío Épico o mejor', t: () => (S.gqBest ?? -1) >= 2},
 {id: 'cyber', n: 'Cyber Bee', ops: [['hue', -125], ['sat', 2.2], ['bri', 1.1]], glow: '#22e4ff', lock: 'Gana un desafío Legendario o Mítico', t: () => (S.gqBest ?? -1) >= 3},
 {id: 'shadow', n: 'Shadow Bee', ops: [['gray', .5], ['hue', 75], ['sat', 1.9], ['bri', .6]], glow: '#ff2bd6', lock: 'Gana la carta Eclipse', t: () => S.gc.eclipse != null},
 {id: 'slayer', n: 'Queen Slayer', ops: [['hue', 95], ['sat', 1.5], ['bri', .92]], glow: '#e07bff', lock: 'Derrota a Nyx en Dark Hive', t: () => hasPw('Dark Hive')},
 {id: 'genesis', n: 'Genesis', ops: [['sepia', .5], ['sat', 1.6], ['bri', 1.4]], glow: '#ffffff', lock: 'Completa toda la colección: las 6 cartas y las demás armaduras', t: () => gcAll() && ARM.every(a => a.id === 'genesis' || S.own[a.id])}
];
ARM.forEach(a => SKINS.push({...a, armor: 1}));
ACCS.push({id: 'halo', n: 'Halo de Aureon', svg: '<ellipse cx="62" cy="10" rx="20" ry="5.5" fill="none" stroke="#fff3b0" stroke-width="3.2"/><ellipse cx="62" cy="10" rx="20" ry="5.5" fill="none" stroke="#ffc21a" stroke-width="1.4"/>', lock: 'Se gana venciendo al Eco de Nyx en Aureon'});
TITLES.push({id: 'aureon', n: 'Guardiana de Aureon', lock: 'Se gana venciendo al Eco de Nyx en Aureon'});
FRAMES.push({id: 'aureon', n: 'Aureon', css: 'conic-gradient(from 0deg,#fff3b0,#ffc21a,#ff2bd6,#ffc21a,#fff3b0)', lock: 'Se gana venciendo al Eco de Nyx en Aureon'});
ACH.push(
 ['arc1', 'Jugadora arcade', 'Gana tu primer juego arcade', 40, () => Object.keys(S.arcW || {}).length >= 1],
 ['arcChess', 'Jaque a Turochamp', 'Vence a Turochamp en el Ajedrez de Turing', 120, () => !!(S.arcW || {}).chess],
 ['arcNyx', 'Golpe de realidad', 'Vence a Nyx en el Duelo en el Panal Oscuro', 150, () => !!(S.arcW || {})['fight:nyx']],
 ['arcTower', 'Rey de la torre', 'Supera la Torre del Panal Oscuro', 250, () => Object.keys(S.arcW || {}).some(k => k.startsWith('fight:tower'))],
 ['arcFoes', 'Sin rival', 'Vence a los 6 rivales del duelo', 200, () => Object.keys(FOES).every(f => (S.arcW || {})['fight:' + f] || ((S.arcW || {})['fight:tower6']))],
 ['arcAll', 'Maestra del arcade', 'Gana los 5 juegos arcade', 200, () => ARC.every(g => (S.arcW || {})[g.id])],
 ['gq1', 'Desafío legendario', 'Supera tu primer desafío dorado', 40, () => (S.gqW | 0) >= 1],
 ['gqAll', 'Colección dorada', 'Reúne las 6 cartas doradas', 200, () => gcAll()],
 ['gqMyth', 'Leyenda mítica', 'Gana un desafío de rareza Mítica', 150, () => (S.gqBest ?? -1) >= 4],
 ['aureon', 'Conocimiento dorado', 'Vence al Eco de Nyx en el planeta secreto Aureon', 500, () => power(NP), ['a-halo', 'ti-aureon', 'f-aureon']]
);
const gcOwn = () => GC.filter(c => S.gc[c.id] != null).length;
const gcAll = () => gcOwn() === GC.length;
const gEq = id => (S.geq || []).includes(id) && S.gc[id] != null;
const armSvg = s => `<svg class="acc" viewBox="0 0 100 100" aria-hidden="true"><path d="M39 37 Q40 13 62 11 Q84 12 85 35 L79 34 Q77 19 62 18 Q46 19 45 38Z" fill="${s.glow}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><path d="M62 7 l4.5 7 -4.5 6.5 -4.5 -6.5z" fill="#fff" stroke="${s.glow}" stroke-width="1.2"/></svg>`;
const gqCloudIn = () => '<i class="c1"></i><i class="c2"></i><i class="c3"></i><b class="h1">⬢</b><b class="h2">⬢</b><b class="h3">⬢</b><em></em><em></em><em></em><em></em><em></em>';
const gcImg = id => `assets/cards/${id}.webp`;
const gcCard = (c, r, mini) => `<div class="gcard r${r}${mini ? ' mini' : ''}" style="--rc:${RAR[r].c};--rb:${RAR[r].bg}"><img src="${gcImg(c.id)}" alt="Carta dorada ${c.n}"><span class="gr">${RAR[r].n}</span></div>${mini ? '' : `<p class="gfx">${c.fx}</p>`}`;
const gcOff = c => `<div class="gcard off"><img src="${gcImg(c.id)}" alt=""><span class="gr">Sin descubrir</span><span class="gqm2">?</span></div><p class="gfx">${c.how}</p>`;
const gqEqHtml = () => { const e = (S.geq || []).filter(gEq); return e.length ? `<div class="gqeq">${e.map(id => { const c = GC.find(x => x.id === id); return `<span style="--rc:${RAR[S.gc[id]].c}"><img src="${gcImg(id)}" alt="">${c.n}</span>`; }).join('')}</div>` : ''; };
let gqVo = null;
function gqVoice(n) {
 try { if (gqVo) gqVo.pause(); } catch (e) {}
 if (S.mute) return;
 gqVo = new Audio(`assets/${n}.mp3`); const pr = gqVo.play(); if (pr && pr.catch) pr.catch(() => {});
}
function gqArmors() { const out = []; for (let k = 0; k < 2; k++) ARM.forEach(a => { if (!S.own[a.id] && a.t()) { S.own[a.id] = 1; out.push(a.n); } }); return out; }
function gqSpawn(p) {
 if (S.gq || nMs() < 2) return false;
 S.gqN = (S.gqN | 0) + 1;
 if (S.gqSeen && Math.random() > .3 && S.gqN < 5) return false;
 let x = Math.random() * 100, r = 0; for (; r < RAR.length - 1; r++) if ((x -= RAR[r].w) < 0) break;
 const w = GC.map(c => S.gc[c.id] == null ? 4 : S.gc[c.id] < r ? 2 : 1);
 let t = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while ((t -= w[k]) > 0 && k < GC.length - 1) k++;
 S.gq = {k: GC[k].id, r, p}; S.gqN = 0; S.gqSeen = 1; return true;
}
function gqModal() {
 const q = S.gq; if (!q) return; const c = GC.find(x => x.id === q.k);
 modal(`<div class="gqm"><div class="gcloud big" aria-hidden="true">${gqCloudIn()}</div><img class="skin gqbee" src="${A('bee-wave')}" alt=""><p class="gqsay">¡Has encontrado un desafío legendario! ¿Te atreves a intentarlo?</p>${gcCard(c, q.r, true)}<h3>${c.g}</h3><p>${c.gd}</p><p class="small mute">Meta: ${(q.k === 'rapidez' ? c.how.replace('45', Math.round(45 / Math.sqrt(RAR[q.r].f))) : c.how).replace(/^./, x => x.toLowerCase())} Si pierdes, conservas tus vidas y tu progreso. Si ganas, te llevas la carta dorada ${c.n} de rareza ${RAR[q.r].n.toLowerCase()}.</p><div class="row" style="justify-content:center"><button class="btn gold" data-act="gqgo">ACEPTAR RETO</button><button class="btn gh" data-act="close">CONTINUAR VIAJE</button></div></div>`);
 gqVoice('vo-gq');
}
function gqStart() {
 const q = S.gq; if (!q) return;
 $('#modal').hidden = true; try { gqVo && gqVo.pause(); } catch (e) {}
 S.gq = null; save(); cur = {gq: q};
 ({fuerza: gqShadow, rapidez: gqStorm, poder: gqMaze, vida: gqImpostor, armadura: gqEscape, eclipse: gqCore})[q.k](q);
}
const gqShell = (q, c) => actShell(`Desafío dorado · ${RAR[q.r].n}`, c.g);
const gqQs = () => shuf(P.flatMap((pl, i) => !planetOpen(i) ? [] : [
 ...pl.q.map(x => { const o = shuf([0, 1, 2]); return {t: x[0], o: o.map(j => x[1][j]), a: o.indexOf(0), why: x[2]}; }),
 ...pl.tf.map(x => ({t: x[0], o: ['Verdadero', 'Falso'], a: x[1] ? 0 : 1, why: x[2]}))]));
const gqTimer = (sec, onTick, onEnd) => { let tl = sec; const h = setInterval(() => { const w = Math.ceil(tl); tl -= .1; onTick(tl, sec); if (tl < 3 && Math.ceil(tl) < w && tl > 0) SFX.tick(); if (tl <= 0) { clearInterval(h); onEnd(); } }, 100); return {stop: () => clearInterval(h), add: s => tl = Math.min(sec, tl + s), left: () => tl}; };
const barSet = (id, v, lo) => { const e = $(id); if (e) { e.style.width = Math.max(0, Math.min(100, v)) + '%'; e.classList.toggle('lo', !!lo); } };
function gqEnd(q, win, msg, stats = []) {
 fbActs++;
 stopAct(); stopAct = () => {};
 const c = GC.find(x => x.id === q.k), R = RAR[q.r], prev = S.gc[c.id], gains = [];
 let honey = 5, xp = 10;
 if (win) {
  honey = Math.round(R.h * honeyMul()); xp = 30 + q.r * 20;
  if (prev == null || q.r > prev) S.gc[c.id] = q.r;
  S.gqW = (S.gqW | 0) + 1; S.gqBest = Math.max(S.gqBest ?? -1, q.r);
  S.geq = S.geq || []; if (prev == null && S.geq.length < 3 && !S.geq.includes(c.id)) { S.geq.push(c.id); gains.push(['bolt', `Carta equipada automáticamente (${S.geq.length}/3)`]); }
 }
 S.honey += honey; S.life += honey; S.xp += xp; S.st.played++;
 gains.unshift(['honey', `+${honey} de miel`], ['star', `+${xp} de experiencia`]);
 gqArmors().forEach(n => gains.push(['trophy', `Armadura desbloqueada: ${n}`]));
 const newAur = win && gcAll() && !S.aurOpen; if (newAur) { S.aurOpen = 1; gains.push(['rocket', 'Portal secreto abierto: Aureon']); }
 gains.push(...checkAch(false)); save(); rkPush();
 win ? SFX.win() : SFX.lose();
 $('#actB').innerHTML = `<div class="gqres${win ? ' win' : ''}">${win ? `<div class="gflip">${gcCard(c, q.r)}</div>` : `<img class="skin" src="${A('bee-think')}" alt="" style="width:140px;margin:0 auto">`}
  <h1>${win ? (prev == null ? `¡Carta dorada: ${c.n}!` : q.r > prev ? `¡Tu carta ${c.n} subió a ${R.n}!` : '¡Desafío superado!') : 'Esta vez ganó el desafío'}</h1><p>${msg}</p>
  ${win ? (prev != null && q.r <= prev ? `<p class="small mute">Ya tenías esta carta con rareza ${RAR[prev].n.toLowerCase()}; te llevas la miel.</p>` : '') : '<p class="small mute">No perdiste vidas ni progreso. Otra nube dorada aparecerá más adelante en el mapa.</p>'}
  <div class="tiles">${stats.map(([ic, v, l]) => `<div class="tile"><b><img src="${A(ic)}" alt="">${v}</b><span>${l}</span></div>`).join('')}</div>
  <div class="gains">${gains.map(([ic, t], i) => `<div style="animation-delay:${.1 + i * .08}s"><img src="${A(ic)}" alt="">${esc(t)}</div>`).join('')}</div>
  <div class="row" style="justify-content:center">${newAur ? '<button class="btn gold" data-act="aurgo">Viajar a Aureon</button>' : ''}<button class="btn${newAur ? ' gh' : ''}" data-act="tab" data-t="armory">Ver la Armería</button><button class="btn gh" data-act="tab" data-t="map">Mapa</button></div></div>`;
 if (newAur) setTimeout(aurModal, 1500);
}
function aurModal() {
 modal(`<div class="gqm aur"><div class="aurp" aria-hidden="true"></div><h2>¡Aureon despertó!</h2><p>¡Lo lograste! Reuniste las seis cartas doradas. Se abrió el portal a <b>Aureon, el planeta dorado del conocimiento</b>. Ahí descubriremos de dónde vino Nyx.</p><div class="row" style="justify-content:center"><button class="btn gold" data-act="aurgo">Viajar a Aureon</button><button class="btn gh" data-act="close">Más tarde</button></div></div>`);
 gqVoice('vo-aureon');
}
function aurStory(i) {
 const st = P[NP].story || [], s = st[i]; if (!s) { $('#modal').hidden = true; planet(NP); return; }
 modal(`<div class="aurst"><img src="${A(s[0])}" alt=""><small>El origen de Nyx · ${i + 1} de ${st.length}</small><h2>${s[1]}</h2><p>${s[2]}</p><div class="row" style="justify-content:center"><button class="btn gold" data-act="aurs" data-k="${i + 1}">${i < st.length - 1 ? 'Continuar' : 'Entrar a Aureon'}</button></div></div>`);
}
function gqPick() {
 modal(`<h2>Tus cartas doradas</h2><p class="mute">Equipa hasta 3. Elige tu estrategia antes de cada planeta; las cartas son opcionales.</p><div class="gcpick">${GC.map(c => { const r = S.gc[c.id]; if (r == null) return `<div class="gcrow off"><img class="ge" src="${gcImg(c.id)}" alt=""><div><b>${c.n}</b><p class="small">${c.how}</p></div></div>`; const on = gEq(c.id); return `<div class="gcrow${on ? ' on' : ''}" style="--rc:${RAR[r].c}"><img class="ge" src="${gcImg(c.id)}" alt=""><div><b>${c.n} · ${RAR[r].n}</b><p class="small">${c.fx}</p></div><button class="btn sm${on ? ' gh' : ' gold'}" data-act="gceq" data-id="${c.id}" data-m="1">${on ? 'Quitar' : 'Equipar'}</button></div>`; }).join('')}</div><button class="btn" data-act="gcdone">Listo</button>`);
}
function gceq(id, inModal) {
 S.geq = (S.geq || []).filter(x => S.gc[x] != null);
 if (S.geq.includes(id)) S.geq = S.geq.filter(x => x !== id);
 else if (S.geq.length >= 3) { toast('Solo puedes equipar 3 cartas. Quita una primero.', 'lock'); return; }
 else S.geq.push(id);
 save(); SFX.click();
 if (inModal) gqPick(); else hub('armory');
}
function tabArmory() {
 const n = gcOwn(), own = [SKINS[0], ...ARM].filter(a => owns('skin', a)).length;
 $('#hubB').innerHTML = `<h1>Armería del Panal</h1><p class="lead">Las nubes doradas aparecen al azar en el mapa después de tus misiones. Cada una es un desafío legendario con su propio minijuego. Si ganas, te llevas una carta dorada. Puedes tenerlas todas, pero solo equipar <b>3 a la vez</b>.</p><div class="row" style="margin:-4px 0 14px">${vidBtn('x-tut-03', 'Tutorial: desafíos dorados')}</div>
 ${S.gq ? `<div class="dcard gold hot"><span class="gcloud sm" aria-hidden="true">${gqCloudIn()}</span><div><h3>Hay una nube dorada en el mapa</h3><p>Cerca de ${P[S.gq.p].n}: ${GC.find(c => c.id === S.gq.k).g}.</p></div><button class="btn sm gold" data-act="gq">Ver reto</button></div>` : ''}
 <div class="sec"><h2>Cartas doradas</h2><span class="chip">${n}/6</span><span class="chip">Equipadas: ${(S.geq || []).filter(gEq).length}/3</span></div>
 <div class="gcgrid">${GC.map(c => { const r = S.gc[c.id], eq = gEq(c.id); return `<div class="gcslot${eq ? ' eq' : ''}">${r != null ? gcCard(c, r) : gcOff(c)}<p class="small mute">Minijuego: ${c.g}</p>${r != null ? `<button class="btn sm${eq ? ' gh' : ' gold'}" data-act="gceq" data-id="${c.id}">${eq ? 'Quitar' : 'Equipar'}</button>` : ''}</div>`; }).join('')}</div>
 <div class="card aurc"><div class="aurp sm" aria-hidden="true"></div><div><h3>${S.aurOpen ? 'Aureon, el planeta dorado del conocimiento' : 'Un planeta secreto te espera'}</h3><p>${S.aurOpen ? 'Misiones exclusivas, recompensas míticas y la historia del origen de Nyx.' : `Reúne las 6 cartas doradas para revelarlo. Llevas ${n} de 6.`}</p><div class="bar gold"><i style="width:${n / 6 * 100}%"></i></div></div>${S.aurOpen ? '<button class="btn sm gold" data-act="aurgo">Viajar</button>' : ''}</div>
 <div class="sec"><h2>Bee Armory</h2><span class="chip">${own}/8</span></div>
 <div class="grid">${[SKINS[0], ...ARM].map(a => `<div class="shopi${S.skin === a.id ? ' eq' : ''}"><div class="pv">${beeAv(a.id, S.acc)}</div><h3>${a.n}</h3>${shopBtn('skin', a)}</div>`).join('')}</div>
 <div class="card" style="margin-top:20px"><h3>Rareza de los desafíos</h3><div class="rarl">${RAR.map((r, i) => `<span class="r${i}" style="--rc:${r.c};--rb:${r.bg}">${r.n} · ${r.w}%</span>`).join('')}</div><p class="small mute" style="margin-top:8px">Más rareza, más difícil el reto y más miel al ganar. Si vuelves a ganar una carta con rareza mayor, sube de nivel.</p></div>`;
}

/* --- Minijuego 1: La batalla de las sombras (Fuerza) --- */
function gqShadow(q) {
 const c = GC[0], qs = gqQs().slice(0, 10), N = qs.length, QT = Math.round(12 / RAR[q.r].f);
 let i = 0, ans = null, tm = null, done = false;
 gqShell(q, c);
 const draw = () => {
  const x = qs[i], hit = ans != null && ans === x.a;
  setInfo(`<span class="chip">Golpes: ${i + (hit ? 1 : 0)}/${N}</span>`);
  $('#actB').innerHTML = `<div class="gqw r${q.r}"><div class="duel2"><div class="fgt"><img class="skin" src="${A('bee-fly')}" alt=""><b>Bee.AI</b></div><span class="vs">VS</span><div class="fgt dark${hit ? ' hit' : ''}"><img class="shb" src="${A('bee-fly')}" alt=""><b>Bee Sombra</b><div class="bar hp"><i style="width:${(N - i - (hit ? 1 : 0)) / N * 100}%"></i></div></div></div>
   <div class="tbar"><i id="gqT" style="width:${ans == null ? 100 : 0}%"></i></div><div class="qbox"><p class="hint">Pregunta ${i + 1} de ${N} · ${QT} segundos · un error y la sombra gana</p><h2>${x.t}</h2><div class="opts">${x.o.map((o, k) => `<button class="opt${ans != null ? (k === x.a ? ' good' : k === ans ? ' bad' : '') : ''}" data-x="o" data-k="${k}"${ans != null ? ' disabled' : ''}><kbd>${k + 1}</kbd>${o}</button>`).join('')}</div>${ans != null && !hit ? `<div class="fb no"><b>${ans < 0 ? 'Se acabó el tiempo' : 'Incorrecto'}</b>${x.why}</div>` : ''}</div></div>`;
  if (ans == null) { tm && tm.stop(); tm = gqTimer(QT, (t, s) => barSet('#gqT', t / s * 100, t < 3), () => pick(-1)); }
 };
 function pick(k) {
  if (ans != null || done) return; tm && tm.stop(); ans = k; const ok = k === qs[i].a;
  ok ? SFX.ok() : SFX.bad(); draw();
  if (!ok) { done = true; setTimeout(() => gqEnd(q, false, `La sombra te venció en la pregunta ${i + 1}. Para ganar necesitas ${N} aciertos seguidos.`, [['star', `${i}/${N}`, 'aciertos seguidos']]), 2200); return; }
  setTimeout(() => { if (done) return; i++; ans = null; if (i >= N) { done = true; gqEnd(q, true, `¡${N} aciertos seguidos! La sombra se desvaneció.`, [['star', `${N}/${N}`, 'aciertos seguidos']]); } else draw(); }, 700);
 }
 const on = e => { const b = e.target.closest('[data-x="o"]'); if (b) pick(+b.dataset.k); };
 const key = e => { if (/^[1-3]$/.test(e.key) && qs[i] && +e.key <= qs[i].o.length) pick(+e.key - 1); };
 $('#actB').addEventListener('click', on); addEventListener('keydown', key);
 stopAct = () => { done = true; tm && tm.stop(); $('#actB').removeEventListener('click', on); removeEventListener('keydown', key); };
 draw();
}

/* --- Minijuego 2: Tormenta de datos (Rapidez) --- */
function gqStorm(q) {
 const c = GC[1], R = RAR[q.r], pool = gqQs(), NEED = 10, TT = Math.round(45 / Math.sqrt(R.f)), SP = 17 * R.f;
 let qi = 0, got = 0, sh = 3, mets = [], raf = 0, last = 0, done = false, tm = null, cq = null;
 gqShell(q, c);
 $('#actB').innerHTML = `<div class="gqw r${q.r}"><div class="tbar"><i id="gqT"></i></div><div class="stq"><small>Atrapa el meteorito con la respuesta correcta</small><h2 id="gqQ"></h2></div><div class="storm" id="gqS"><img class="skin sbee" src="${A('bee-fly')}" alt=""><div class="stars"></div></div><p class="hint">Toca o haz clic en el meteorito correcto. Un meteorito equivocado te quita un escudo.</p></div>`;
 const info = () => setInfo(`<span class="chip">Atrapadas: ${got}/${NEED}</span><span class="chip">Escudos: ${'🛡️'.repeat(sh) || '—'}</span>`);
 const ar = $('#gqS');
 const spawn = () => {
  mets.forEach(m => m.el.remove()); cq = pool[qi++ % pool.length]; $('#gqQ').textContent = '';
  $('#gqQ').innerHTML = cq.t;
  const lanes = shuf([0, 1, 2]);
  mets = cq.o.map((o, k) => { const el = document.createElement('button'); el.className = 'met'; el.dataset.k = k; el.innerHTML = `<span>${o}</span>`; el.style.top = (6 + lanes[k] * 31) + '%'; ar.appendChild(el); return {el, k, x: 86 + k * 20 + rnd(0, 8)}; });
 };
 const step = ts => {
  if (done) return; const dt = last ? Math.min(.05, (ts - last) / 1000) : 0; last = ts;
  let alive = 0; mets.forEach(m => { if (m.dead) return; m.x -= SP * dt; m.el.style.left = m.x + '%'; if (m.x > -45) alive++; });
  if (!alive) { qi--; spawn(); }
  raf = requestAnimationFrame(step);
 };
 function hit(k) {
  if (done) return; const m = mets.find(x => x.k === k && !x.dead); if (!m) return;
  if (k === cq.a) { got++; SFX.ok(); m.el.classList.add('got'); m.dead = true; info(); if (got >= NEED) return end(true); setTimeout(() => !done && spawn(), 280); }
  else { sh--; SFX.hit(); m.el.classList.add('boom'); m.dead = true; ar.classList.add('shake'); setTimeout(() => ar.classList.remove('shake'), 400); info(); if (sh <= 0) return end(false, 'Te quedaste sin escudos.'); }
 }
 function end(win, why) {
  if (done) return; done = true; cancelAnimationFrame(raf); tm && tm.stop();
  const used = Math.round(TT - tm.left());
  setTimeout(() => gqEnd(q, win, win ? `Atrapaste ${NEED} respuestas correctas en ${used} segundos.` : `${why} Atrapaste ${got} de ${NEED}.`, [['star', `${got}/${NEED}`, 'atrapadas'], ['bolt', `${used} s`, 'tiempo']]), win ? 500 : 900);
 }
 const on = e => { const b = e.target.closest('.met'); if (b) hit(+b.dataset.k); };
 ar.addEventListener('pointerdown', on);
 stopAct = () => { done = true; cancelAnimationFrame(raf); tm && tm.stop(); ar.removeEventListener('pointerdown', on); };
 info(); spawn(); tm = gqTimer(TT, (t, s) => barSet('#gqT', t / s * 100, t < 8), () => end(false, '¡Se acabó el tiempo!')); raf = requestAnimationFrame(step);
}

/* --- Minijuego 3: El laberinto del prompt (Poder) --- */
function gqMaze(q) {
 const c = GC[2], R = RAR[q.r], rounds = shuf(GD.prompts).slice(0, [2, 2, 3, 3, 4][q.r]), T = Math.round(26 / R.f), LBL = ['Rol', 'Tarea', 'Contexto', 'Formato'];
 let ri = 0, stepI = 0, errs = 0, tiles = [], tm = null, done = false, flash = null;
 gqShell(q, c);
 const info = () => setInfo(`<span class="chip">Prompt ${Math.min(ri + 1, rounds.length)}/${rounds.length}</span><span class="chip">Errores: ${errs}/2</span>`);
 const draw = () => {
  const pr = rounds[ri];
  $('#actB').innerHTML = `<div class="gqw r${q.r}"><div class="tbar"><i id="gqT"></i></div><div class="qbox"><p class="hint">Meta del prompt</p><h2>${pr.meta}</h2></div>
   <div class="pbuild">${LBL.map((l, k) => `<div class="${k < stepI ? 'ok' : k === stepI ? 'now' : ''}"><small>${l}</small><span>${k < stepI ? pr.buenos[k].replace(/^[^:]+:\s*/, '') : k === stepI ? 'Busca este fragmento…' : '·'}</span></div>`).join('')}</div>
   <div class="maze" id="gqM">${tiles.map((t, k) => `<button class="mz${t.used ? ' used' : ''}${flash === k ? ' no' : ''}" data-k="${k}"${t.used ? ' disabled' : ''}>${t.t}</button>`).join('')}</div>
   <p class="hint">Elige los fragmentos en orden: Rol, Tarea, Contexto y Formato. Ojo: hay señuelos con etiquetas parecidas. El laberinto se desvanece con el tiempo.</p></div>`;
  info(); fog();
 };
 const fog = () => { const m = $('#gqM'); if (m && tm) m.style.setProperty('--fog', Math.max(.12, tm.left() / T)); };
 const round = () => {
  const pr = rounds[ri]; stepI = 0; flash = null;
  tiles = shuf([...pr.buenos.map((t, k) => ({t, g: k})), ...pr.malos.map(t => ({t, g: -1}))]);
  tm && tm.stop(); tm = gqTimer(T, (t, s) => { barSet('#gqT', t / s * 100, t < 5); fog(); }, () => end(false, 'El laberinto se desvaneció antes de completar el prompt.'));
  draw();
 };
 function pick(k) {
  if (done) return; const t = tiles[k]; if (!t || t.used) return;
  if (t.g === stepI) { t.used = 1; stepI++; SFX.ok(); flash = null;
   if (stepI >= 4) { tm.stop(); ri++; if (ri >= rounds.length) return end(true); draw(); setTimeout(() => !done && round(), 900); return; }
  } else { errs++; flash = k; SFX.bad(); toast(t.g < 0 ? 'Ese fragmento es un señuelo: no ayuda al prompt.' : `Ese va después. Ahora toca: ${LBL[stepI]}.`, 'lock'); if (errs > 2) { draw(); return end(false, 'Demasiados fragmentos equivocados.'); } }
  draw();
 }
 function end(win, why) {
  if (done) return; done = true; tm && tm.stop();
  setTimeout(() => gqEnd(q, win, win ? `Armaste ${rounds.length} prompts completos: Rol, Tarea, Contexto y Formato.` : `${why} Completaste ${ri} de ${rounds.length} prompts.`, [['key', `${ri}/${rounds.length}`, 'prompts'], ['heart', errs, 'errores']]), win ? 600 : 1200);
 }
 const on = e => { const b = e.target.closest('.mz'); if (b) pick(+b.dataset.k); };
 $('#actB').addEventListener('click', on);
 stopAct = () => { done = true; tm && tm.stop(); $('#actB').removeEventListener('click', on); };
 round();
}

/* --- Minijuego 4: El impostor digital (Vida) --- */
function gqImpostor(q) {
 const c = GC[3], R = RAR[q.r], sc = shuf(GD.impostor), NEED = 5, T = Math.round(40 / R.f);
 let si = 0, det = 0, lives = [3, 3, 2, 2, 1][q.r], flag = new Set(), res = null, tm = null, done = false;
 const L0 = lives;
 gqShell(q, c);
 const info = () => setInfo(`<span class="chip">Detectadas: ${det}/${NEED}</span><span class="chip">${'❤️'.repeat(Math.max(0, lives))}${'🤍'.repeat(Math.max(0, L0 - lives))}</span>`);
 const draw = () => {
  const s = sc[si % sc.length];
  $('#actB').innerHTML = `<div class="gqw r${q.r}"><div class="tbar"><i id="gqT" style="width:${res ? 0 : 100}%"></i></div><div class="imp"><div class="src"><small>Fuentes verificadas · ${s.tema}</small><ul>${s.fuente.map(f => `<li>${f}</li>`).join('')}</ul></div>
   <div class="iar"><small>Respuestas de la IA: marca las que inventan información</small>${s.resp.map((r, k) => `<button class="ia${flag.has(k) ? ' fl' : ''}${res ? (r[1] ? (flag.has(k) ? ' good' : ' miss') : (flag.has(k) ? ' bad' : ' fine')) : ''}" data-k="${k}"${res ? ' disabled' : ''}><span>${r[0]}</span>${res ? `<em>${r[1] ? 'Inventada' : 'Correcta'}: ${r[2]}</em>` : `<i>${flag.has(k) ? 'Inventada' : 'Marcar'}</i>`}</button>`).join('')}</div>
   ${res ? `<div class="fb ${res.err ? 'no' : 'ok'}"><b>${res.err ? `${res.err} error${res.err > 1 ? 'es' : ''}` : '¡Perfecto!'}</b>Detectaste ${res.hit} respuesta${res.hit === 1 ? '' : 's'} inventada${res.hit === 1 ? '' : 's'}.</div><div class="row" style="justify-content:center"><button class="btn" data-x="next">Siguiente</button></div>` : `<div class="row" style="justify-content:center"><button class="btn cy" data-x="ver">Verificar contra las fuentes</button></div>`}</div></div>`;
  info();
  if (!res) { tm && tm.stop(); tm = gqTimer(T, (t, s2) => barSet('#gqT', t / s2 * 100, t < 6), () => verify()); }
 };
 function verify() {
  if (res || done) return; tm && tm.stop(); const s = sc[si % sc.length]; let hit = 0, err = 0;
  s.resp.forEach((r, k) => { if (r[1] && flag.has(k)) hit++; else if (r[1] || flag.has(k)) err++; });
  det += hit; lives -= err; res = {hit, err}; err ? SFX.bad() : SFX.ok(); draw();
  if (det >= NEED) { done = true; setTimeout(() => gqEnd(q, true, `Detectaste ${det} respuestas inventadas. Ninguna IA te engaña.`, [['star', det, 'detectadas'], ['heart', lives, 'vidas']]), 2200); }
  else if (lives <= 0) { done = true; setTimeout(() => gqEnd(q, false, `El impostor te engañó. Detectaste ${det} de ${NEED}. Compara cada dato con las fuentes: si no aparece ahí, sospecha.`, [['star', det, 'detectadas']]), 2600); }
 }
 const on = e => { const b = e.target.closest('[data-k],[data-x]'); if (!b || done && !b.dataset.x) return; if (b.dataset.x === 'ver') verify(); else if (b.dataset.x === 'next') { if (done) return; si++; flag = new Set(); res = null; draw(); } else if (!res) { const k = +b.dataset.k; flag.has(k) ? flag.delete(k) : flag.add(k); SFX.click(); draw(); } };
 $('#actB').addEventListener('click', on);
 stopAct = () => { done = true; tm && tm.stop(); $('#actB').removeEventListener('click', on); };
 draw();
}

/* --- Minijuego 5: Escape del Panal Oscuro (Armadura) --- */
function gqEscape(q) {
 const c = GC[4], R = RAR[q.r], fl = shuf(GD.flows), D = [3, 3, 4, 4, 5][q.r], RATE = 100 / (20 / R.f) / 1;
 let di = 0, phase = 0, dist = 100, opts = [], fb = null, tm = null, done = false, last = performance.now();
 gqShell(q, c);
 const info = () => setInfo(`<span class="chip">Puertas: ${di}/${D}</span>`);
 const chase = () => { const b = $('#gqC'); if (b) { b.style.setProperty('--d', dist); b.classList.toggle('lo', dist < 30); } };
 const draw = () => {
  const f = fl[di % fl.length];
  $('#actB').innerHTML = `<div class="gqw r${q.r}"><div class="chase" id="gqC" style="--d:${dist}"><img class="nyxc" src="${A('nyx')}" alt="Nyx"><img class="skin beec" src="${A('bee-fly')}" alt="Bee.AI"><span class="door">🚪 ${di + 1}/${D}</span></div>
   <div class="qbox"><p class="hint">Puerta de seguridad ${di + 1}: ${phase ? 'elige el paso que lo repara' : 'toca el paso roto del flujo'}</p><h2>${f.titulo}</h2>
   <ol class="flow">${f.pasos.map((p, k) => `<li><button class="fs${k === f.malo ? (phase ? ' brk' : '') : ''}${fb && fb.k === k ? ' no' : ''}" data-x="s" data-k="${k}"${phase ? ' disabled' : ''}>${k === f.malo ? (phase === 2 ? p : f.roto) : p}</button></li>`).join('')}</ol>
   ${phase === 1 ? `<div class="opts">${opts.map((o, k) => `<button class="opt" data-x="o" data-k="${k}"><kbd>${k + 1}</kbd>${o}</button>`).join('')}</div>` : ''}
   ${phase === 2 ? `<div class="fb ok"><b>¡Puerta abierta!</b>${f.porque}</div>` : ''}</div></div>`;
  info(); chase();
 };
 const tick = setInterval(() => {
  if (done || phase === 2) { last = performance.now(); return; }
  const now = performance.now(); dist -= RATE * (now - last) / 1000; last = now; chase();
  if (dist <= 0) end(false, '¡Nyx te alcanzó!');
 }, 100);
 function step(k) {
  const f = fl[di % fl.length];
  if (phase === 0) { if (k === f.malo) { phase = 1; opts = shuf(f.opciones.map((t, j) => ({t, j}))); opts = opts.map(o => o.t); opts.ok = opts.indexOf(f.opciones[0]); SFX.ok(); fb = null; } else { dist -= 18; fb = {k}; SFX.bad(); toast('Ese paso funciona bien. Busca el que rompe el flujo.', 'lock'); } }
  draw(); if (dist <= 0) end(false, '¡Nyx te alcanzó!');
 }
 function opt(k) {
  if (phase !== 1) return;
  if (k === opts.ok) { phase = 2; dist = Math.min(100, dist + 12); SFX.power(); draw(); setTimeout(() => { if (done) return; di++; if (di >= D) return end(true); phase = 0; fb = null; draw(); }, 2000); }
  else { dist -= 18; SFX.bad(); toast('Esa opción no repara el flujo.', 'lock'); chase(); if (dist <= 0) end(false, '¡Nyx te alcanzó!'); }
 }
 function end(win, why) {
  if (done) return; done = true; clearInterval(tick);
  setTimeout(() => gqEnd(q, win, win ? `Reparaste ${D} flujos y escapaste del Panal Oscuro.` : `${why} Abriste ${di} de ${D} puertas.`, [['key', `${di}/${D}`, 'puertas']]), win ? 400 : 900);
 }
 const on = e => { const b = e.target.closest('[data-x]'); if (!b || done) return; b.dataset.x === 's' ? step(+b.dataset.k) : opt(+b.dataset.k); };
 const key = e => { if (phase === 1 && /^[1-3]$/.test(e.key)) opt(+e.key - 1); };
 $('#actB').addEventListener('click', on); addEventListener('keydown', key);
 stopAct = () => { done = true; clearInterval(tick); $('#actB').removeEventListener('click', on); removeEventListener('keydown', key); };
 draw();
}

/* --- Minijuego 6: El núcleo inestable (Eclipse) --- */
function gqCore(q) {
 const c = GC[5], R = RAR[q.r], cs = shuf(GD.cores).slice(0, [2, 2, 3, 3, 4][q.r]), RATE = 100 / (24 / R.f);
 let ri = 0, stepI = 0, heat = 0, order = [], bad = -1, done = false, last = performance.now(), pause = false;
 gqShell(q, c);
 const info = () => setInfo(`<span class="chip">Núcleo ${Math.min(ri + 1, cs.length)}/${cs.length}</span>`);
 const gauge = () => { const g = $('#gqH'); if (g) { g.style.setProperty('--h', heat); g.classList.toggle('lo', heat > 70); g.querySelector('b').textContent = Math.round(heat) + '%'; } };
 const draw = () => {
  const m = cs[ri];
  $('#actB').innerHTML = `<div class="gqw r${q.r}"><div class="core"><div class="reactor" id="gqH" style="--h:${heat}"><i></i><b>${Math.round(heat)}%</b><small>Temperatura del reactor</small></div>
   <div class="qbox"><p class="hint">Misión del equipo de agentes</p><h2>${m.mision}</h2></div>
   <div class="chain">${m.agentes.map((a, k) => `<span class="${k < stepI ? 'on' : ''}">${k < stepI ? a[0] : k + 1}</span>`).join('<i>→</i>')}</div>
   <div class="agents">${order.map(k => `<button class="ag${k < stepI ? ' on' : ''}${bad === k ? ' no' : ''}" data-k="${k}"${k < stepI ? ' disabled' : ''}><b>${m.agentes[k][0]}</b><small>${m.agentes[k][1]}</small></button>`).join('')}</div>
   <p class="hint">Conecta a los agentes en el orden en que deben trabajar. Cada error calienta el reactor.</p></div></div>`;
  info(); gauge();
 };
 const round = () => { stepI = 0; bad = -1; order = shuf(cs[ri].agentes.map((_, k) => k)); pause = false; draw(); };
 const tick = setInterval(() => {
  const now = performance.now(), dt = (now - last) / 1000; last = now;
  if (done || pause) return; heat += RATE * dt; gauge(); if (heat >= 100) end(false);
 }, 100);
 function pick(k) {
  if (done || pause) return;
  if (k === stepI) { stepI++; bad = -1; SFX.ok();
   if (stepI >= cs[ri].agentes.length) { pause = true; heat = Math.max(0, heat - 35); SFX.power(); draw(); ri++; if (ri >= cs.length) return end(true); setTimeout(() => !done && round(), 1100); return; }
  } else { bad = k; heat += 15; SFX.bad(); const a = $('.core'); a && a.classList.add('shake'); setTimeout(() => $('.core')?.classList.remove('shake'), 400); }
  draw(); if (heat >= 100) end(false);
 }
 function end(win) {
  if (done) return; done = true; clearInterval(tick);
  setTimeout(() => gqEnd(q, win, win ? `Estabilizaste ${cs.length} núcleos de agentes. El reactor está a salvo.` : `El reactor colapsó. Conectaste ${ri} de ${cs.length} equipos de agentes.`, [['bolt', `${ri}/${cs.length}`, 'núcleos'], ['star', Math.round(heat) + '%', 'temperatura']]), win ? 500 : 900);
 }
 const on = e => { const b = e.target.closest('.ag'); if (b) pick(+b.dataset.k); };
 $('#actB').addEventListener('click', on);
 stopAct = () => { done = true; clearInterval(tick); $('#actB').removeEventListener('click', on); };
 round();
}
function gqPow() {
 const g = G; if (!g || !g.pow || g.paused || g.over) return; g.pow = 0; let n = 0;
 for (const o of g.objs) if (!o.dead && (o.type === 'bug' || o.type === 'shot')) { const sx = o.x - g.cam; if (sx > -.3 && sx < g.vw + .6) { o.dead = true; n++; burst(sx, o.yy ?? o.y, '#ffc21a', 16, 1.4); } }
 burst(g.bx, g.bee.y, '#fff3b0', 40, 2.2); g.shield = Math.max(g.shield, 1.5); SFX.power(); toast(n ? `¡Ataque dorado! ${n} ${n === 1 ? 'bug borrado' : 'bugs borrados'}` : '¡Ataque dorado!', 'bolt'); hud();
}

/* ================= Arcade del Panal ================= */
const ARC = [
 {id: 'chess', n: 'Ajedrez de Turing', d: 'Juega ajedrez contra Turochamp, inspirado en el programa que Turing escribió en 1948. Responde preguntas para ganar pistas.', ic: 'key'},
 {id: 'plat', n: 'Saltos del Panal', d: 'Plataformas: corre, salta sobre los bugs y golpea los panales del saber para ganar escudos.', ic: 'honey'},
 {id: 'shoot', n: 'Escuadrón Panal', d: 'Acción y disparos contra los agentes de Nyx. Las cajas de suministro con preguntas mejoran tu arma.', ic: 'bolt'},
 {id: 'fight', n: 'Duelo en el Panal Oscuro', d: 'Pelea uno contra uno contra Nyx. Bloquea, combina golpes y usa el Rayo de miel; entre rondas, Nyx pone a prueba tu pensamiento crítico.', ic: 'heart'},
 {id: 'race', n: 'Gran Premio del Panal', d: 'Carreras de karts: cruza la puerta con la respuesta correcta para ganar turbo y llega al podio.', ic: 'trophy'}
];
const FOES = {glitch: ['Glitch, el bug gigante', 'un bicho de píxeles corruptos, rapidísimo'], spam: ['Spamtron', 'un robot buzón que lanza correo basura'], deepfake: ['Deepfake', 'una copia falsa de Bee.AI que imita tus golpes'], sesgo: ['Sesgo', 'un juez robot con una balanza torcida'], nyx: ['Nyx', 'la Reina del Panal Oscuro'], eco: ['El Eco de Nyx', 'el fantasma dorado del origen de Nyx']};
const FOEP = {3: ['glitch'], 10: ['glitch'], 6: ['spam'], 15: ['spam'], 14: ['deepfake'], 17: ['deepfake'], 11: ['sesgo'], 19: ['sesgo'], 8: ['nyx'], 20: ['nyx', 'tower'], 21: ['eco', 'tower']};
const arcV = (key, p) => {
 const [id, v] = key.split(':'), g = ARC.find(x => x.id === id); if (!g) return null;
 if (id !== 'fight') return {key, id, n: g.n, d: g.d, opts: {}};
 if (v === 'tower') { const foes = p === NP ? ['glitch', 'spam', 'deepfake', 'sesgo', 'nyx', 'eco'] : ['glitch', 'spam', 'deepfake', 'sesgo', 'nyx']; return {key: key + foes.length, id, n: 'Torre del Panal Oscuro', d: `Modo torneo: vence seguidos a ${foes.length} rivales (${foes.map(f => FOES[f][0]).join(', ')}).`, opts: {mode: 'tower', foes, foe: foes[0]}}; }
 return {key, id, n: `Duelo: ${FOES[v][0]}`, d: `Pelea uno contra uno contra ${FOES[v][0]}, ${FOES[v][1]}. Entre rondas, preguntas de pensamiento crítico.`, opts: {mode: 'single', foe: v}};
};
const arcOf = p => [...(P[p].n === 'Turingia' ? ['chess'] : []), ...(FOEP[p] || []).map(f => 'fight:' + f), ['plat', 'shoot', 'race'][p % 3]];
const ARCTUT = {chess: 'tut-04', plat: 'tut-05', shoot: 'tut-06', race: 'tut-07', fight: 'tut-08'};
const arcReady = id => !!(window.PGAMES && window.PGAMES[id]);
function arcCard(p) {
 const vs = arcOf(p).map(k => arcV(k, p)).filter(v => v && arcReady(v.id)); if (!vs.length) return '';
 return `<div class="vcard xcard arcc"><span class="xic"><img src="${A('rocket')}" alt=""></span><div><small>Arcade del Panal</small><h3>${vs.length > 1 ? 'Juegos arcade' : 'Juego arcade'}</h3>${vs.map(v => { const best = (S.arc || {})[v.key + '-' + p]; return `<div class="arcrow"><div><b>${v.n}</b><p class="small">${v.d}${best ? ` <span class="mute">Récord: ${best.s} pts${best.w ? ' · ganado' : ''}.</span>` : ''}</p></div><div class="row" style="gap:6px;flex-wrap:nowrap">${ARCTUT[v.id] ? `<button class="icb" data-act="vid" data-id="x-${ARCTUT[v.id]}" aria-label="Tutorial de ${esc(v.n)}" title="Ver tutorial">▶ Tutorial</button>` : ''}${v.opts && v.opts.foe ? `<button class="icb" data-act="vid" data-id="x-riv-${v.opts.foe}" title="Conoce al rival">▶ Rival</button>` : ''}${msv(p, 0) ? `<button class="btn sm cy" data-act="arc" data-k="${p}" data-id="${v.key.replace(/\d+$/, '')}">Jugar</button>` : ''}</div></div>`; }).join('')}${msv(p, 0) ? '' : '<p class="small mute">Se desbloquea al completar la Lección.</p>'}</div></div>`;
}
const arcQs = p => { const one = (pl) => [...pl.q.map(x => { const o = shuf([0, 1, 2]); return {t: x[0], o: o.map(j => x[1][j]), a: o.indexOf(0), why: x[2]}; }), ...pl.tf.map(x => ({t: x[0], o: ['Verdadero', 'Falso'], a: x[1] ? 0 : 1, why: x[2]}))]; let qs = shuf(one(P[p])); if (qs.length < 12) qs = qs.concat(shuf(P.filter((_, i) => i !== p && planetOpen(i)).flatMap(one)).slice(0, 12 - qs.length)); return qs; };
function arcGame(p, key) {
 const v = arcV(key, p), pl = P[p]; if (!v || !arcReady(v.id)) return; const id = v.id, g = {id, key: v.key, n: v.n};
 cur = {p, m: 'arc', arc: key};
 actShell(pl.n, v.n);
 $('#actB').innerHTML = '<div class="arcroot"></div>';
 let ended = false, inst = null;
 const api = {
  root: $('#actB .arcroot'), planet: {n: pl.n, l: pl.l, b: pl.b, d: pl.d, g: pl.g, acc: pl.acc, sky: pl.sky, gr: pl.gr, gr2: pl.gr2, style: pl.style},
  qs: arcQs(p), img: n => A(n), skin: skF(skinOf(S.skin)), sfx: SFX, diff: Math.min(5, p * 5 / 8), debug: !!window.__arcDebug, ...v.opts,
  end: r => { if (ended) return; ended = true; setTimeout(() => { try { inst && inst.stop(); } catch (e) {} arcEnd(p, g, r || {}); }, 50); }
 };
 try { inst = window.PGAMES[id](api); } catch (e) { $('#actB').innerHTML = '<p class="hint">No se pudo iniciar este juego. Vuelve a intentarlo.</p>'; return; }
 stopAct = () => { ended = true; try { inst && inst.stop(); } catch (e) {} };
}
function arcEnd(p, g, r) {
 fbActs++;
 stopAct = () => {};
 const key = g.key + '-' + p, prev = (S.arc || {})[key], win = !!r.win, first = win && !(prev && prev.w);
 S.arc = S.arc || {}; S.arc[key] = {s: Math.max(prev ? prev.s : 0, r.score | 0), w: (prev && prev.w) || win};
 if (win) { S.arcW = S.arcW || {}; S.arcW[g.id] = 1; S.arcW[g.key] = 1; }
 let honey = Math.round((Math.min(60, r.honey | 0) + (win ? 25 : 5) + (first ? 40 : 0)) * honeyMul()), xp = win ? 40 : 10;
 if (hasPw('Hive Prime')) xp = Math.round(xp * 1.25);
 S.honey += honey; S.life += honey; S.xp += xp; S.st.played++;
 const gains = [['honey', `+${honey} de miel${first ? ' (incluye bono por primera victoria)' : ''}`], ['star', `+${xp} de experiencia`], ...checkAch(false)];
 if ((r.score | 0) > 0 && (!prev || (r.score | 0) > prev.s)) gains.push(['trophy', `¡Nuevo récord: ${r.score | 0} puntos!`]);
 adTick(); save(); rkPush();
 if (!['race', 'shoot', 'fight'].includes(g.id)) win ? SFX.win() : SFX.lose();
 $('#actB').innerHTML = `<div class="gqres${win ? ' win' : ''}"><img class="skin" src="${A(win ? 'bee-cheer' : 'bee-think')}" alt="" style="width:150px;margin:0 auto">
  <h1>${win ? '¡Victoria!' : 'Fin del juego'}</h1>${r.msg ? `<p>${esc(r.msg)}</p>` : ''}
  <div class="tiles">${(r.stats || []).map(([ic, v, l]) => `<div class="tile"><b><img src="${A(ic)}" alt="">${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}<div class="tile"><b><img src="${A('trophy')}" alt="">${r.score | 0}</b><span>puntos</span></div></div>
  <div class="gains">${gains.map(([ic, t], i) => `<div style="animation-delay:${.1 + i * .08}s"><img src="${A(ic)}" alt="">${esc(t)}</div>`).join('')}</div>
  <div class="row" style="justify-content:center"><button class="btn" data-act="arc" data-k="${p}" data-id="${cur.arc}">Jugar otra vez</button><button class="btn gh" data-act="planet" data-k="${p}">Planeta</button><button class="btn gh" data-act="tab" data-t="map">Mapa</button></div></div>`;
 setTimeout(adModal, 1100);
}

/* ================= Ficha de Bee.AI ================= */
const BPE = [
 {n: 'Aprendiz', sz: 'XS', c: '#22e4ff', cost: 0, lv: 1},
 {n: 'Exploradora', sz: 'S', c: '#2ee68a', cost: 15, lv: 5},
 {n: 'Analista', sz: 'M', c: '#ffc21a', cost: 35, lv: 10},
 {n: 'Guardiana', sz: 'L', c: '#ff3df2', cost: 60, lv: 15},
 {n: 'Reina del Saber', sz: 'XL', c: '#fff3b0', cost: 90, lv: 20}
];
const BPA = [
 {id: 'rayo', n: 'Rayo de miel', p: 90, bars: 2, st: 0, t: 'miel'},
 {id: 'escudo', n: 'Escudo crítico', p: 80, bars: 3, st: 1, t: 'tecno'},
 {id: 'enjambre', n: 'Enjambre de datos', p: 110, bars: 2, st: 2, t: 'datos'},
 {id: 'prompt', n: 'Tormenta de prompts', p: 130, bars: 1, st: 3, t: 'prompt'},
 {id: 'luz', n: 'Luz del conocimiento', p: 160, bars: 1, st: 4, t: 'dorada'}
];
const BPT = {tecno: ['Tecno', '#22c7e8'], voladora: ['Voladora', '#8f9dff'], miel: ['Miel', '#ffb020'], datos: ['Datos', '#2ecf8a'], prompt: ['Prompt', '#c45cff'], dorada: ['Dorada', '#e8b400'], fuego: ['Fuego', '#ff6b3d'], hielo: ['Hielo', '#6fd6ff'], sombra: ['Sombra', '#7a5cff'], ciber: ['Cíber', '#ff3df2'], guerrera: ['Guerrera', '#ff4d6d']};
const BPSK = {gold: 'miel', fire: 'fuego', inferno: 'fuego', ice: 'hielo', frost: 'hielo', ghost: 'sombra', shadow: 'sombra', cyber: 'ciber', cyan: 'ciber', rose: 'ciber', lime: 'datos', emerald: 'datos', goldbee: 'dorada', genesis: 'dorada', queen: 'dorada', slayer: 'guerrera'};
const bpS = () => (S.bp = S.bp || {nick: '', train: 0, evo: 0, atk: 'rayo', atks: ['rayo'], spent: 0, born: day(), lv: 0, pw: 0});
const bpLv = () => Math.min(40, 1 + Math.floor(Math.sqrt(S.xp / 8)));
const bpLvXp = l => (l - 1) * (l - 1) * 8;
const bpPowers = () => P.filter((_, i) => power(i)).length;
const bpPolen = () => { const b = bpS(); return nMs() + bpPowers() * 3 + Object.values(S.arc || {}).filter(x => x.w).length * 2 + (S.gqW | 0) * 3 + nRead('m-') + nRead('x-') - b.spent; };
const bpHearts = () => 3 + (hasPw('Agentis') ? 1 : 0) + (hasPw('Robotia') ? 1 : 0) + (gEq('vida') ? 1 : 0);
const bpTypes = () => [BPSK[S.skin] || 'tecno', 'voladora'];
function bpPower() {
 const b = bpS(), at = BPA.find(a => a.id === b.atk) || BPA[0];
 const cards = GC.reduce((s, c) => s + (S.gc[c.id] != null ? 25 * (1 + S.gc[c.id] * .5) : 0), 0);
 const arms = ARM.filter(a => owns('skin', a)).length;
 return Math.round(10 * bpLv() + 14 * b.train + 30 * bpPowers() + cards + 20 * arms + 80 * b.evo + at.p / 2 + nMs() * 2);
}
const bpTrainCost = () => { const t = bpS().train; return {h: 60 + 20 * t, p: 1 + Math.floor(t / 5)}; };
const bpIc = t => { const [n, c] = BPT[t] || BPT.tecno; return `<i class="bpt" style="--c:${c}" title="${n}"><svg viewBox="0 0 24 24"><path d="M12 2l8.7 5v10L12 22l-8.7-5V7z" fill="none" stroke="#fff" stroke-width="2.4"/></svg></i>`; };
const bpFmt = n => n.toLocaleString('es-MX');
function bpCheck() { // ¿subió de nivel o ganó un poder desde la última vez?
 const b = bpS(), lv = bpLv(), pw = bpPowers();
 if (!b.lv) { b.lv = lv; b.pw = pw; b.last = bpPower(); save(); return; }
 if (lv > b.lv || pw > b.pw) { const msg = lv > b.lv ? `¡${b.nick || 'Bee.AI'} subió al nivel ${lv}!` : `¡Nuevo poder: ${P.filter((_, i) => power(i)).slice(-1)[0].power[0]}!`; const from = b.last || 0; fbAfterBp = msg; b.lv = lv; b.pw = pw; save(); setTimeout(() => bpOpen(msg, from), 500); }
}
function bpOpen(banner, from) {
 const b = bpS(), lv = bpLv(), e = BPE[b.evo], pw = bpPower(), pol = bpPolen(), at = BPA.find(a => a.id === b.atk) || BPA[0], tc = bpTrainCost(), nx = BPE[b.evo + 1];
 let curP = P.slice(0, NP).findIndex((_, i) => !power(i)); if (curP < 0) curP = NP - 1; const pl = P[curP];
 const prog = lv >= 40 ? 1 : (S.xp - bpLvXp(lv)) / (bpLvXp(lv + 1) - bpLvXp(lv)), ang = Math.PI * (1 - prog), ax = 160 + 140 * Math.cos(ang), ay = 160 - 140 * Math.sin(ang);
 const canTrain = b.train < lv && S.honey >= tc.h && pol >= tc.p, evoReady = nx && lv >= nx.lv && pol >= nx.cost;
 const types = bpTypes(), H = bpHearts(), rap = gEq('rapidez');
 let el = $('#bpv'); if (!el) { el = document.createElement('div'); el.id = 'bpv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Ficha de Bee.AI'); document.body.appendChild(el); }
 el.style.setProperty('--s0', pl.sky[1]); el.style.setProperty('--s1', pl.b); el.style.setProperty('--ec', e.c);
 el.innerHTML = `<div class="bp-sky"><i></i><i></i><i></i><i></i></div>
 ${banner ? `<div class="bp-ban">${banner}</div>` : ''}
 <div class="bp-scroll">
  <div class="bp-top">
   <div class="bp-pc"><small>PODER</small><b id="bpPc">${bpFmt(from != null ? from : pw)}</b></div>
   <button class="bp-fav${b.fav ? ' on' : ''}" data-act="bpfav" aria-label="Favorita">★</button>
   <svg class="bp-arc" viewBox="0 0 320 175" aria-hidden="true"><path d="M20 160 A140 140 0 0 1 300 160" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="4" stroke-linecap="round"/><path d="M20 160 A140 140 0 0 1 ${ax.toFixed(1)} ${ay.toFixed(1)}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="8" fill="#fff"/></svg>
   <div class="bp-bee evo${b.evo}">${b.evo >= 4 ? '<svg class="bp-crown" viewBox="0 0 60 34"><path d="M4 30 L8 8 L20 20 L30 2 L40 20 L52 8 L56 30 Z" fill="#ffd34d" stroke="#a86b00" stroke-width="2"/></svg>' : ''}${beeAv(S.skin, S.acc, 'big')}${Array.from({length: b.evo}, (_, i) => `<i class="bp-sp" style="--i:${i}"></i>`).join('')}</div>
  </div>
  <div class="bp-card">
   <div class="bp-name"><h2 id="bpNick">${esc(b.nick || 'Bee.AI')}</h2><button class="bp-ed" data-act="bpnick" aria-label="Cambiar nombre"><svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2"/></svg></button><span class="bp-rk" title="Rango">${RANKS[rank()][1]}</span></div>
   <div class="bp-hp"><i style="width:100%"></i></div><p class="bp-hpt">${H} / ${H} VIDAS</p>
   <div class="bp-stats">
    <div><b>${lv}</b><span>NIVEL</span></div>
    <div class="bp-ty">${types.map(bpIc).join('')}<span>${types.map(t => BPT[t][0].toUpperCase()).join(' / ')}</span></div>
    <div><b>${(7 + b.evo * 3 + lv * .1).toFixed(1)} cm</b><span>ALAS</span><em class="bp-sz">${e.sz}</em></div>
   </div>
   <hr>
   <div class="bp-res"><div><b><img src="${A('honey')}" alt="">${bpFmt(S.honey)}</b><span>MIEL</span></div><div><b><i class="bp-pol"></i>${pol}</b><span>POLEN DE ${esc((b.nick || 'Bee.AI').toUpperCase())}</span></div></div>
   <div class="bp-act"><button class="bp-btn g" data-act="bptrain"${canTrain ? '' : ' disabled'}>MÁS PODER</button><span class="${S.honey >= tc.h ? '' : 'bad'}"><img src="${A('honey')}" alt="">${tc.h}</span><span class="${pol >= tc.p ? '' : 'bad'}"><i class="bp-pol"></i>${tc.p}</span></div>
   ${b.train >= lv ? `<p class="bp-note">Entrenamiento al máximo para el nivel ${lv}. Sube de nivel jugando misiones.</p>` : ''}
   <div class="bp-act"><button class="bp-btn e" data-act="bpevo"${evoReady ? '' : ' disabled'}><svg viewBox="0 0 24 24"><path d="M12 3l3 6 6 1-4.5 4 1 6-5.5-3-5.5 3 1-6L3 10l6-1z" fill="currentColor"/></svg>EVOLUCIONAR</button>${nx ? `<span class="${pol >= nx.cost ? '' : 'bad'}"><i class="bp-pol"></i>${nx.cost}</span><span class="${lv >= nx.lv ? '' : 'bad'}">Nv. ${nx.lv}</span>` : '<span>Etapa final</span>'}</div>
   <p class="bp-note">Etapa: <b>${e.n}</b>${nx ? ` → siguiente: <b>${nx.n}</b>` : ''}</p>
   <div class="bp-tabs"><b>MISIONES Y JEFES</b><span>ARCADE</span></div>
   <div class="bp-mv"><span class="bp-mvi">${bpIc('tecno')}</span><b>Pregunta relámpago</b><em>10${rap ? '<i>+2</i>' : ''}</em></div>
   ${rap ? `<p class="bp-bonus">${bpIc('voladora')} BONIFICACIÓN POR CARTA RAPIDEZ</p>` : ''}
   <div class="bp-mv"><span class="bp-mvi">${bpIc(at.t)}</span><b>${at.n}</b><span class="bp-bars">${Array.from({length: at.bars}, () => '<i></i>').join('')}</span><em>${at.p}</em></div>
   <div class="bp-act"><button class="bp-btn g" data-act="bpatk"${S.honey >= 300 && pol >= 20 && BPA.some(a => a.st <= b.evo && a.id !== b.atk) ? '' : ' disabled'}>NUEVO ATAQUE</button><span class="${S.honey >= 300 ? '' : 'bad'}"><img src="${A('honey')}" alt="">300</span><span class="${pol >= 20 ? '' : 'bad'}"><i class="bp-pol"></i>20</span></div>
   <hr>
   <div class="bp-orig"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" stroke="currentColor" stroke-width="2" fill="none"/></svg><div><small>ACTIVADA EN</small><b>Origen · Prehistoria de la IA</b><span>${b.born.split('-').reverse().join('/')}</span></div><span class="pl" style="${plStyle(P[0])}"></span></div>
   <p class="bp-help">El <b>polen</b> se gana completando misiones, venciendo jefes, ganando juegos arcade y desafíos dorados, y viendo mini clases. El <b>PODER</b> sube con tu nivel, entrenamiento, poderes de planeta, cartas, armaduras, evolución y ataque.</p>
   <button class="bp-wide" data-act="bpshop">CAMBIAR APARIENCIA</button>
  </div>
 </div>
 <button class="bp-x" data-act="bpclose" aria-label="Cerrar ficha">✕</button>`;
 el.hidden = false; document.body.classList.add('bp-on');
 if (from != null && from !== pw) { const t0 = performance.now(), d = 1400; const st = () => { const k = Math.min(1, (performance.now() - t0) / d), v = Math.round(from + (pw - from) * (1 - Math.pow(1 - k, 3))); const n = $('#bpPc'); if (!n) return; n.textContent = bpFmt(v); if (k < 1) requestAnimationFrame(st); else { n.parentNode.classList.add('pop'); SFX.coin(); } }; setTimeout(() => requestAnimationFrame(st), 500); }
 b.last = pw; save();
}
document.addEventListener('keydown', function bpEsc(e) { const v = document.getElementById('bpv'); if (e.key === 'Escape' && v && !v.hidden) bpClose(); });
function bpClose() { const el = $('#bpv'); if (el) el.hidden = true; document.body.classList.remove('bp-on'); if (fbAfterBp) { const m = fbAfterBp; fbAfterBp = ''; if (fbS().skip < 2 || Date.now() - fbS().last > 864e5) setTimeout(() => fbOpen('nivel', m), 450); } if (!$('#hub').hidden) hub(); }
function bpAct(a) {
 const b = bpS(), pw0 = bpPower();
 if (a === 'bptrain') { const c = bpTrainCost(); if (b.train >= bpLv() || S.honey < c.h || bpPolen() < c.p) return; S.honey -= c.h; b.spent += c.p; b.train++; SFX.coin(); save(); bpOpen(`+${bpPower() - pw0} de PODER`, pw0); }
 else if (a === 'bpevo') { const nx = BPE[b.evo + 1]; if (!nx || bpLv() < nx.lv || bpPolen() < nx.cost) return; b.spent += nx.cost; b.evo++; save(); const el = $('#bpv'); el.classList.add('flash'); SFX.power(); setTimeout(() => { el.classList.remove('flash'); bpOpen(`¡${b.nick || 'Bee.AI'} evolucionó a ${nx.n}!`, pw0); }, 900); }
 else if (a === 'bpatk') { const opts = BPA.filter(x => x.st <= b.evo && x.id !== b.atk); if (!opts.length || S.honey < 300 || bpPolen() < 20) return; const n = opts[Math.floor(Math.random() * opts.length)]; S.honey -= 300; b.spent += 20; b.atk = n.id; if (!b.atks.includes(n.id)) b.atks.push(n.id); SFX.coin(); save(); bpOpen(`Nuevo ataque: ${n.n}`, pw0); }
 else if (a === 'bpfav') { b.fav = !b.fav; save(); $('.bp-fav').classList.toggle('on', b.fav); }
 else if (a === 'bpnick') { const h = $('#bpNick'); h.outerHTML = `<form class="bp-nf" id="bpNf"><input id="bpNi" maxlength="16" value="${esc(b.nick || 'Bee.AI')}" aria-label="Nombre de tu abeja"><button class="bp-btn g sm">OK</button></form>`; const i = $('#bpNi'); i.focus(); i.select(); $('#bpNf').addEventListener('submit', ev => { ev.preventDefault(); b.nick = i.value.trim().slice(0, 16) || 'Bee.AI'; save(); bpOpen(); }); }
}

/* ================= Notificaciones ================= */
// Dos capas: (1) buzón dentro del juego (campana) y (2) avisos del sistema.
// En la app (Capacitor) los avisos se programan en el propio celular con LocalNotifications,
// así llegan aunque el juego esté cerrado y sin servidor. En la web solo se muestran mientras
// la página esté abierta y el navegador lo permita.
const NTT = [['dia', 'Recordatorio diario', 'Tu misión y tu regalo del día'], ['racha', 'Racha en peligro', 'Si aún no juegas hoy, por la noche'], ['nov', 'Novedades del juego', 'Poderes, nubes doradas, cartas y rangos']];
const NTCAP = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
function ntS() {
 if (!S.nt) S.nt = {on: false, asked: 0, hour: S.ageG === 'kid' ? 17 : 18, ty: {dia: true, racha: true, nov: true}, inbox: [], snap: null, seq: 0, perm: ''};
 return S.nt;
}
const ntHours = () => S.ageG === 'kid' ? [8, 20] : [7, 22]; // horario permitido (de noche no se avisa)
const ntUnread = () => ntS().inbox.filter(n => !n.r).length;
function ntAdd(id, t, b, ic, go) { // id único: no se repite el mismo aviso
 const n = ntS(); if (n.inbox.some(x => x.id === id)) return false;
 n.inbox.unshift({id, t, b, ic, go: go || null, at: Date.now(), r: 0}); n.inbox = n.inbox.slice(0, 40);
 if (n.on && n.ty.nov && !/^(d|s)-/.test(id)) ntSys(t, b); // avisos de novedades: también al sistema si la página está abierta
 return true;
}
function ntAgo(ms) { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'ahora' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; }
function ntScan() { // revisa el progreso y llena el buzón
 const n = ntS(), r = rank(), pw = P.filter((_, i) => power(i)).length, cards = gcOwn(), gq = S.gq ? S.gq.k : '';
 if (!n.inbox.length) ntAdd('welcome', '¡Bienvenida al Panal!', 'Aquí te avisaremos de tus regalos, rachas y novedades. Puedes elegir qué avisos quieres recibir.', 'bee-wave', {a: 'ntset'});
 if (n.snap) {
  if (pw > n.snap.pw) { const p = P.filter((_, i) => power(i)).slice(-1)[0]; ntAdd('pw-' + pw, `Nuevo poder: ${p.power[0]}`, `Venciste al jefe y se abrió el siguiente planeta. Revisa la ficha de tu abeja.`, 'trophy', {a: 'bp'}); }
  if (r > n.snap.r) ntAdd('rk-' + r, `Nuevo rango: ${RANKS[r][1]}`, 'Tu abeja subió de rango en el Panal. ¡Sigue así!', 'star', {t: 'me'});
  if (cards > n.snap.cards) ntAdd('gc-' + cards, '¡Carta dorada nueva!', `Ya tienes ${cards} de 6 cartas doradas. Equípala en la Armería.`, 'trophy', {t: 'armory'});
  if (gq && gq !== n.snap.gq) ntAdd('gq-' + day() + gq, '¡Apareció una nube dorada!', 'Un desafío legendario brilla en el mapa. Gánalo para conseguir una carta dorada.', 'bolt', {a: 'gq'});
 }
 n.snap = {pw, r, cards, gq};
 if (S.dl.last !== day()) ntAdd('d-' + day(), 'Tu regalo de hoy te espera', 'Reclama la recompensa diaria y mantén tu racha.', 'honey', {a: 'daily'});
 if (S.streak > 1 && S.last === yday()) ntAdd('s-' + day(), `Racha de ${S.streak} días`, 'Completa una misión hoy para no perderla.', 'rocket', {a: 'cont'});
}
/* ---- avisos del sistema ---- */
function ntAt(d, h, m = 0) { const x = new Date(d); x.setHours(h, m, 0, 0); return x; }
function ntPlan() { // lo que debe quedar programado en el celular (se recalcula cada vez que se abre el juego)
 const n = ntS(), now = new Date(), out = [], played = S.last === day(), nx = nextMission();
 const [h0, h1] = ntHours(), hr = Math.min(h1 - 1, Math.max(h0, n.hour));
 const tom = new Date(now); tom.setDate(now.getDate() + 1);
 const msg = nx ? `Bee.AI te espera en ${P[nx[0]].n}: ${mName(nx[0], nx[1])}. Tu regalo diario ya está listo.` : 'Tu regalo diario ya está listo. ¡Hay retos nuevos!';
 if (n.ty.dia) { let at = ntAt(now, hr); if (played || at <= now) at = ntAt(tom, hr); out.push({id: 101, at, title: '🐝 ¡Hora de aprender IA!', body: msg}); }
 if (n.ty.racha && S.streak > 0) { // por la noche, solo si ese día no ha jugado
  const rh = Math.min(h1 - 1, 20); let at = ntAt(now, rh); if (played || at <= now) at = ntAt(tom, rh);
  out.push({id: 102, at, title: `🔥 Tu racha de ${played ? S.streak : liveStreak()} días`, body: 'Una misión corta y la racha sigue viva.'});
 }
 if (n.ty.dia) { const d3 = new Date(now); d3.setDate(now.getDate() + 3); out.push({id: 103, at: ntAt(d3, hr), title: '🐝 Bee.AI te extraña', body: 'Nyx sigue avanzando por la galaxia. ¿Volvemos al Panal?'}); }
 return out.filter(o => o.at > now);
}
let ntWebT = [];
async function ntSync() { // programa (o borra) los avisos del sistema
 const n = ntS(), plan = n.on ? ntPlan() : [], LN = NTCAP();
 if (LN) {
  try {
   await LN.cancel({notifications: [{id: 101}, {id: 102}, {id: 103}]});
   if (plan.length) await LN.schedule({notifications: plan.map(o => ({id: o.id, title: o.title, body: o.body, schedule: {at: o.at, allowWhileIdle: true}, smallIcon: 'ic_stat_bee', extra: {go: 'map'}}))});
  } catch (e) {}
  return;
 }
 ntWebT.forEach(clearTimeout); ntWebT = [];
 plan.forEach(o => { const ms = o.at - Date.now(); if (ms < 2 ** 31 - 1) ntWebT.push(setTimeout(() => ntSys(o.title, o.body), ms)); });
}
function ntSys(title, body) { // aviso inmediato del sistema
 const LN = NTCAP();
 if (LN) { try { LN.schedule({notifications: [{id: 200 + (ntS().seq = (ntS().seq + 1) % 50), title, body, schedule: {at: new Date(Date.now() + 1000)}}]}); } catch (e) {} return true; }
 try { if ('Notification' in window && Notification.permission === 'granted') { new Notification(title, {body, icon: 'assets/bee-wave.webp', tag: 'panal-' + title}); return true; } } catch (e) {}
 return false;
}
async function ntPerm() { // pide permiso al sistema; devuelve 'granted' | 'denied' | 'unsupported'
 const LN = NTCAP();
 if (LN) { try { const r = await LN.requestPermissions(); return r.display === 'granted' ? 'granted' : 'denied'; } catch (e) { return 'denied'; } }
 if (!('Notification' in window)) return 'unsupported';
 try { if (Notification.permission === 'granted') return 'granted'; const r = await Notification.requestPermission(); return r; } catch (e) { return 'unsupported'; }
}
const ntWhere = () => NTCAP() ? 'app' : 'web';
function ntPermTxt() {
 const n = ntS();
 if (ntWhere() === 'app') return n.on ? 'Los avisos llegan a tu celular aunque el juego esté cerrado.' : 'Activa los avisos para recibir recordatorios en tu celular.';
 if (n.perm === 'granted') return 'En la web, los avisos aparecen solo mientras el juego está abierto. En la app del celular llegan aunque esté cerrado.';
 if (n.perm === 'denied' || n.perm === 'unsupported') return 'Este navegador no permite avisos aquí: los verás en la campana del juego. En la app del celular llegarán aunque el juego esté cerrado.';
 return 'En la web los avisos funcionan solo con el juego abierto. En la app del celular llegan aunque esté cerrado.';
}
/* ---- pantallas ---- */
const NTBELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 16a1 1 0 0 0 .9 1.5h13.6a1 1 0 0 0 .9-1.5L18 12.6V9a6 6 0 0 0-6-6zm0 19a2.6 2.6 0 0 0 2.5-2h-5A2.6 2.6 0 0 0 12 22z" fill="currentColor"/></svg>';
const ntChip = () => { const u = ntUnread(); return `<button class="chip ntb${u ? ' has' : ''}" data-act="nt" aria-label="Notificaciones${u ? `: ${u} sin leer` : ''}" title="Notificaciones">${NTBELL}${u ? `<b>${u > 9 ? '9+' : u}</b>` : ''}</button>`; };
function ntOpen() {
 const n = ntS();
 const list = n.inbox.length ? n.inbox.map((x, i) => `<li class="${x.r ? '' : 'new'}"><img src="${A(x.ic || 'bee-wave')}" alt=""><div><b>${esc(x.t)}</b><p>${esc(x.b)}</p><small>${ntAgo(x.at)}</small></div>${x.go ? `<button class="btn sm${x.r ? ' gh' : ''}" data-act="ntgo" data-i="${i}">Ir</button>` : ''}</li>`).join('') : '<li class="empty">No tienes avisos por ahora.</li>';
 modal(`<div class="ntm"><div class="nth"><h2>${NTBELL} Notificaciones</h2>${ntUnread() ? '<button class="icb" data-act="ntread">Marcar todo como leído</button>' : ''}</div>
  <ul class="ntl">${list}</ul>
  <button class="btn cy" data-act="ntset">Ajustes de avisos</button>
  <button class="btn gh" data-act="close">Cerrar</button></div>`);
}
function ntSet() {
 const n = ntS(), [h0, h1] = ntHours(), hrs = []; for (let h = h0; h < h1; h++) hrs.push(h);
 const hl = h => `${h > 12 ? h - 12 : h}:00 ${h < 12 ? 'a. m.' : 'p. m.'}`;
 modal(`<div class="ntm"><h2>${NTBELL} Avisos</h2>
  <p class="mute small">${ntPermTxt()}</p>
  <button class="ntsw${n.on ? ' on' : ''}" data-act="nton" role="switch" aria-checked="${n.on}"><span>Recibir avisos</span><i></i></button>
  <div class="ntopts${n.on ? '' : ' off'}">
   <label class="nthr"><span>Hora del recordatorio</span><select id="ntHr">${hrs.map(h => `<option value="${h}"${h === n.hour ? ' selected' : ''}>${hl(h)}</option>`).join('')}</select></label>
   ${NTT.map(([k, t, d]) => `<button class="ntsw sm${n.ty[k] ? ' on' : ''}" data-act="ntty" data-k="${k}" role="switch" aria-checked="${!!n.ty[k]}"><span>${t}<small>${d}</small></span><i></i></button>`).join('')}
   <button class="btn sm cy" data-act="nttest">Probar un aviso</button>
  </div>
  <p class="mute small">Nunca enviamos avisos de noche${S.ageG === 'kid' ? ' (de 8:00 p. m. a 8:00 a. m.)' : ''} ni más de dos al día.</p>
  <button class="btn gh" data-act="nt">Volver</button></div>`);
 const sel = $('#ntHr'); if (sel) sel.onchange = () => { n.hour = +sel.value; save(); ntSync(); toast(`Recordatorio a las ${hl(n.hour)}`, 'rocket'); };
}
function ntAsk() { // pregunta amable antes del permiso del sistema (una sola vez)
 const n = ntS(); n.asked = Date.now(); save();
 modal(`<div class="ntm"><img src="${A('bee-wave')}" alt="" class="ntbee skin"><h2>¿Te aviso cuando haya algo nuevo?</h2>
  <p>Bee.AI puede recordarte tu misión del día, avisarte si tu racha está en peligro y contarte cuando aparezca una nube dorada.</p>
  ${S.ageG === 'kid' ? '<p class="mute small">Pregúntale a un adulto antes de activar los avisos.</p>' : ''}
  <div class="row"><button class="btn" data-act="ntyes">Sí, avísame</button><button class="btn gh" data-act="close">Ahora no</button></div>
  <p class="mute small">Puedes cambiarlo cuando quieras con la campana.</p></div>`);
}
function ntMaybeAsk() { // tras la primera misión, sin encimarse con otras ventanas
 const n = ntS(); if (n.on || n.asked || nMs() < 1) return;
 setTimeout(() => { if ($('#modal').hidden && $('#hub').hidden === false && !(document.getElementById('bpv') && !document.getElementById('bpv').hidden) && !n.asked) ntAsk(); }, 1600);
}
async function ntEnable() {
 const n = ntS(), p = await ntPerm(); n.perm = p;
 if (p === 'granted' || ntWhere() === 'web') { n.on = true; save(); ntSync(); }
 else { n.on = false; save(); }
 if (p === 'granted') { toast('¡Listo! Bee.AI te avisará.', 'bee-wave'); ntSys('🐝 ¡Avisos activados!', 'Así se verán los recordatorios de Panal Game AI.'); }
 else if (ntWhere() === 'app') toast('El celular no dio permiso. Actívalo en Ajustes del teléfono.');
 else toast('Avisos activados en la campana del juego.', 'bee-wave');
 hub();
}
function ntAct(a, b) {
 const n = ntS();
 switch (a) {
  case 'nt': ntOpen(); break;
  case 'ntset': ntSet(); break;
  case 'ntread': n.inbox.forEach(x => x.r = 1); save(); ntOpen(); hubChipsNt(); break;
  case 'ntyes': closeModal(); ntEnable(); break;
  case 'nton': if (n.on) { n.on = false; save(); ntSync(); ntSet(); toast('Avisos apagados'); } else ntEnable().then(ntSet); break;
  case 'ntty': n.ty[b.dataset.k] = !n.ty[b.dataset.k]; save(); ntSync(); ntSet(); break;
  case 'nttest': { const ok = ntSys('🐝 Prueba de Panal Game AI', 'Así te avisará Bee.AI.'); ntAdd('t-' + Date.now(), 'Aviso de prueba', 'Así se ven los avisos de Bee.AI en la campana.', 'bee-wave', null); save(); toast(ok ? 'Aviso de prueba enviado.' : 'Aviso de prueba: revisa la campana.', 'bee-wave'); break; }
  case 'ntgo': {
   const x = n.inbox[+b.dataset.i]; if (!x) break; x.r = 1; save(); $('#modal').hidden = true; const g = x.go || {};
   if (g.t) hub(g.t); else if (g.a === 'gq') { hub('map'); if (S.gq) gqModal(); } else if (g.a === 'bp') bpOpen(); else if (g.a === 'daily') dailyModal(); else if (g.a === 'ntset') ntSet();
   else if (g.a === 'cont') { const nx = nextMission(); nx ? planet(nx[0]) : hub('map'); } else hub();
   break;
  }
 }
}
function hubChipsNt() { const c = document.querySelector('#hubChips .ntb'); if (c) c.outerHTML = ntChip(); }
// Si el jugador toca un aviso del celular, abre el mapa.
try { const LN = NTCAP(); if (LN) LN.addListener('localNotificationActionPerformed', () => { if (S.seen) hub('map'); }); } catch (e) {}
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.seen && S.nt) ntSync(); });

/* ================= Opiniones (feedback) ================= */
// Aparece al subir de nivel (después de la ficha de Bee.AI) y al cerrar una sesión de juego
// (tras 3 actividades). Se guarda en la base del juego: cada jugador escribe solo su documento
// y solo el creador puede leerlos todos. Sin conexión, se queda en cola y se envía después.
const FBR = [['😣', 'Nada'], ['😕', 'Poco'], ['😐', 'Normal'], ['🙂', 'Me gustó'], ['🤩', '¡Me encantó!']];
const FBL = ['Misiones', 'Clases en video', 'Jefes y Nyx', 'Juegos arcade', 'Cartas doradas', 'Ficha de Bee.AI', 'Historia de la IA', 'Música y sonidos', 'Tienda y apariencias', 'Ranking'];
const FBM = ['Muy difícil', 'Muy fácil', 'Aburrido', 'No entendí algo', 'Muy largo', 'Algo falló', 'Va lento', 'Pocos premios', 'Mucho texto', 'Anuncios'];
let fbActs = 0, fbShown = false, fbAfterBp = '', fbAdmin = null, fbRows = null;
const fbS = () => S.fb || (S.fb = {n: 0, last: 0, skip: 0, q: [], hist: []});
const fbDraft = {ctx: '', info: '', rate: -1, likes: new Set(), fix: new Set()};
function fbOpen(ctx, info) {
 if (!$('#modal').hidden) return; fbShown = true;
 Object.assign(fbDraft, {ctx, info: info || '', rate: -1, likes: new Set(), fix: new Set()});
 const head = ctx === 'nivel' ? `<small class="fbk">${esc(info || '¡Subiste de nivel!')}</small><h2>¿Qué tal vas?</h2>` : ctx === 'sesion' ? '<small class="fbk">Fin de tu sesión</small><h2>¿Cómo te fue hoy?</h2>' : '<small class="fbk">Tu opinión</small><h2>Ayúdanos a mejorar</h2>';
 modal(`<div class="fbm"><img src="${A('bee-think')}" alt="" class="fbbee skin">${head}
  <p class="mute">Bee.AI quiere que el Panal sea cada vez mejor. Responde en 20 segundos.</p>
  <div class="fbq"><b>¿Cuánto te gustó?</b><div class="fbrate" role="radiogroup" aria-label="Calificación">${FBR.map(([e, t], i) => `<button data-act="fbrate" data-i="${i}" role="radio" aria-checked="false" aria-label="${t}"><span>${e}</span><small>${t}</small></button>`).join('')}</div></div>
  <div class="fbq"><b>Lo que más te gustó</b><div class="fbchips" data-g="likes">${FBL.map((t, i) => `<button data-act="fbchip" data-g="likes" data-i="${i}" aria-pressed="false">${t}</button>`).join('')}</div></div>
  <div class="fbq"><b>Lo que podemos mejorar</b><div class="fbchips bad" data-g="fix">${FBM.map((t, i) => `<button data-act="fbchip" data-g="fix" data-i="${i}" aria-pressed="false">${t}</button>`).join('')}</div></div>
  <div class="fbq"><b>¿Algo más? <span class="mute">(opcional)</span></b><textarea id="fbTx" maxlength="500" rows="3" placeholder="Me gustaría que…, no entendí…, encontré un error en…"></textarea>
  <small class="mute">No escribas tu nombre completo, dirección, teléfono ni contraseñas.</small></div>
  <div class="row"><button class="btn" data-act="fbsend" id="fbSend" disabled>Enviar opinión</button><button class="btn gh" data-act="fbskip">Ahora no</button></div></div>`);
}
function fbAct(a, b) {
 switch (a) {
  case 'fbrate': fbDraft.rate = +b.dataset.i; $$('.fbrate button').forEach((x, i) => { x.classList.toggle('on', i === fbDraft.rate); x.setAttribute('aria-checked', i === fbDraft.rate); }); $('#fbSend').disabled = false; SFX.click(); break;
  case 'fbchip': { const g = fbDraft[b.dataset.g], i = +b.dataset.i; g.has(i) ? g.delete(i) : g.add(i); b.classList.toggle('on', g.has(i)); b.setAttribute('aria-pressed', g.has(i)); $('#fbSend').disabled = false; break; }
  case 'fbskip': { const f = fbS(); f.skip++; f.last = Date.now(); save(); closeModal(); if (!$('#hub').hidden) hub(); break; }
  case 'fbsend': fbSend(); break;
  case 'fbmine': fbOpen('manual'); break;
  case 'fbadmin': fbAdminView(); break;
 }
}
function fbSend() {
 const tx = ($('#fbTx')?.value || '').trim().slice(0, 500);
 if (fbDraft.rate < 0 && !fbDraft.likes.size && !fbDraft.fix.size && !tx) return;
 let curP = P.slice(0, NP).findIndex((_, i) => !power(i)); if (curP < 0) curP = NP - 1;
 const it = {at: Date.now(), ctx: fbDraft.ctx, info: fbDraft.info.slice(0, 80), rate: fbDraft.rate + 1, likes: [...fbDraft.likes].map(i => FBL[i]), fix: [...fbDraft.fix].map(i => FBM[i]), text: tx, lv: bpLv(), planet: P[curP].n, ms: nMs(), age: S.ageG || '', plat: ntWhere()};
 const f = fbS(); f.n++; f.last = Date.now(); f.skip = 0; f.q.push(it); f.hist = [it, ...f.hist].slice(0, 10);
 const first = f.n === 1; if (first) S.honey += 30; save(); fbFlush();
 SFX.win(); modal(`<div class="fbm fbok"><img src="${A('bee-cheer')}" alt="" class="fbbee skin"><h2>¡Gracias!</h2><p>Tu opinión ya está en el Panal. Con ella decidimos qué mejorar en las próximas versiones.</p>${first ? `<p class="fbgift"><img src="${A('honey')}" alt=""> +30 de miel por tu primera opinión</p>` : ''}<button class="btn" data-act="close">Seguir jugando</button></div>`);
}
async function fbFlush() { // envía la cola a la base del juego
 const f = fbS(); if (!f.q.length || RK.state !== 'on' || !RK.db || !RK.me) return;
 try {
  const ref = RK.db.doc('feedback/' + RK.me), snap = await ref.get();
  const old = snap.exists ? (snap.data().items || []) : [], items = [...old, ...f.q].slice(-40);
  await ref.set({items, n: (snap.exists ? snap.data().n || old.length : 0) + f.q.length, last: Date.now(), name: S.ageG === 'kid' ? '' : (S.name || '').slice(0, 30)});
  f.q = []; save();
 } catch (e) {}
}
function fbMaybe() { // ¿toca preguntar al final de la sesión?
 const f = fbS(); if (fbShown || fbActs < 3) return;
 const gap = f.skip >= 2 ? 3 * 864e5 : 18 * 36e5; if (Date.now() - f.last < gap) return;
 setTimeout(() => { if (!fbShown && $('#modal').hidden && !$('#hub').hidden && !(document.getElementById('bpv') && !document.getElementById('bpv').hidden)) fbOpen('sesion'); }, 900);
}
/* ---- vista del creador ---- */
function fbProbe() { // solo quien puede leer todas las opiniones ve el botón
 if (fbAdmin !== null || RK.state !== 'on' || !RK.db) return;
 fbAdmin = false;
 try { RK.db.collection('feedback').limit(200).onSnapshot(s => { fbAdmin = s.docs.some(d => d.id !== RK.me); fbRows = s.docs.map(d => ({id: d.id, ...d.data()})).filter(r => (r.items || []).length); if (tab === 'me' && !$('#hub').hidden && !document.querySelector('.fbadm')) tabMe(); else if (document.querySelector('.fbadm')) fbAdminView(); }, () => { fbAdmin = false; }); } catch (e) { fbAdmin = false; }
}
function fbAdminView() {
 const all = (fbRows || []).flatMap(r => (r.items || []).map(x => ({...x, who: r.name || 'Jugador'}))).sort((a, b) => b.at - a.at);
 const rated = all.filter(x => x.rate > 0), avg = rated.length ? rated.reduce((a, x) => a + x.rate, 0) / rated.length : 0;
 const cnt = k => { const m = {}; all.forEach(x => (x[k] || []).forEach(t => m[t] = (m[t] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
 const bars = (rows, cls) => rows.length ? rows.map(([t, n]) => `<div class="fbbar ${cls}"><span>${esc(t)}</span><i style="--w:${Math.round(n / rows[0][1] * 100)}%"></i><b>${n}</b></div>`).join('') : '<p class="mute small">Aún sin datos.</p>';
 const fmt = t => new Date(t).toLocaleString('es-MX', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
 modal(`<div class="fbm fbadm"><h2>Opiniones de jugadores</h2>
  <div class="fbkpi"><div><b>${all.length}</b><small>opiniones</small></div><div><b>${(fbRows || []).length}</b><small>jugadores</small></div><div><b>${avg ? avg.toFixed(1) : '–'}</b><small>de 5 en promedio</small></div></div>
  <div class="fbcols"><div><h3>Lo que más gusta</h3>${bars(cnt('likes'), 'g')}</div><div><h3>Lo que hay que mejorar</h3>${bars(cnt('fix'), 'r')}</div></div>
  <h3>Comentarios recientes</h3><ul class="fbls">${all.filter(x => x.text).slice(0, 60).map(x => `<li><div><b>${x.rate ? FBR[x.rate - 1][0] : '💬'} ${esc(x.who)}</b><small>${fmt(x.at)} · ${x.ctx === 'nivel' ? 'subió de nivel' : x.ctx === 'sesion' ? 'fin de sesión' : 'desde Perfil'} · Nv. ${x.lv | 0} · ${esc(x.planet || '')}</small></div><p>${esc(x.text)}</p></li>`).join('') || '<li class="mute">Todavía no hay comentarios escritos.</li>'}</ul>
  <button class="btn gh" data-act="close">Cerrar</button></div>`);
}
const fbCard = () => `<div class="card fbcard"><img src="${A('bee-think')}" alt="" class="skin"><div><h3>Tu opinión cuenta</h3><p class="small">Dinos qué te gusta y qué mejorarías.${fbS().n ? ` Has enviado ${fbS().n}.` : ' La primera vale +30 de miel.'}</p></div><button class="btn sm cy" data-act="fbmine">Opinar</button>${fbAdmin ? `<button class="btn sm gold" data-act="fbadmin">Ver opiniones (${(fbRows || []).reduce((a, r) => a + (r.items || []).length, 0)})</button>` : ''}</div>`;

/* ================= Cuenta de Google y nube ================= */
// Solo en el sitio propio (juego.panallabs.com.mx). Dentro de Claude no aparece.
const GA = () => window.PANAL_AUTH && window.PANAL_SELFHOST && !window.PANAL_SELFHOST.app ? window.PANAL_AUTH : null;
let gaCid = null, gaGis = null, gaT = null, gaBusy = false;
function gaLoad() { // carga el botón oficial de Google una sola vez
 if (gaGis) return gaGis;
 gaGis = (async () => {
  const c = await GA().config(); gaCid = c.googleClientId || '';
  if (!gaCid) return false;
  await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  google.accounts.id.initialize({client_id: gaCid, callback: gaCallback, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true});
  return true;
 })().catch(() => false);
 return gaGis;
}
async function gaMount() { // pinta el botón donde haya un hueco .gabtn
 const slots = [...document.querySelectorAll('.gabtn:not([data-on])')]; if (!slots.length || !GA()) return;
 if (!(await gaLoad())) { slots.forEach(el => { el.closest('.gacard')?.setAttribute('hidden', ''); }); return; }
 slots.forEach(el => { el.dataset.on = 1; google.accounts.id.renderButton(el, {theme: 'filled_blue', size: 'large', text: 'continue_with', shape: 'pill', locale: 'es', width: Math.min(320, el.clientWidth || 300)}); });
}
const gaSum = st => ({ms: Object.values(st.ms || {}).filter(v => v > 0).length, xp: st.xp | 0, honey: st.honey | 0, name: st.name || ''});
async function gaCallback(resp) {
 if (gaBusy) return; gaBusy = true;
 try {
  const r = await GA().loginGoogle(resp.credential);
  const cloud = await GA().cloudGet().catch(() => null), loc = gaSum(S);
  if (cloud && cloud.state && cloud.state.ms) {
   const cs = gaSum(cloud.state);
   if (loc.ms === 0 && loc.xp === 0) return gaApply(cloud.state, r.switched);
   if (cs.ms === loc.ms && cs.xp === loc.xp) { toast('¡Sesión iniciada! Tu progreso ya está en la nube.', 'bee-wave'); if (r.switched) location.reload(); else hub(); return; }
   const when = new Date(cloud.at).toLocaleString('es-MX', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
   window.__gaCloud = cloud.state; window.__gaSw = r.switched;
   modal(`<div class="gam"><h2>¿Con qué progreso sigues?</h2><p class="mute">Tu cuenta ya tenía una partida guardada.</p>
    <div class="gaopts"><button class="gaopt" data-act="gacloud"><b>☁️ La de la nube</b><span>${cs.ms} misiones · ${cs.xp} XP · ${cs.honey} de miel</span><small>Guardada el ${when}</small></button>
    <button class="gaopt" data-act="galocal"><b>📱 La de este dispositivo</b><span>${loc.ms} misiones · ${loc.xp} XP · ${loc.honey} de miel</span><small>Reemplaza la de la nube</small></button></div></div>`);
   return;
  }
  await GA().cloudPut(S);
  toast(r.isNew ? '¡Listo! Tu progreso ya se guarda en la nube.' : '¡Sesión iniciada!', 'bee-wave');
  if (r.switched) location.reload(); else if (!$('#hub').hidden) hub(); else { S.onb = 1; S.seen = true; save(); hub('map'); }
 } catch (e) { toast('No se pudo iniciar sesión con Google. Intenta de nuevo.'); }
 finally { gaBusy = false; }
}
function gaApply(state, reload) {
 if (importCode('PANAL1.' + btoa(unescape(encodeURIComponent(JSON.stringify(state)))))) { toast('¡Progreso recuperado de la nube!', 'trophy'); if (reload) location.reload(); else hub('map'); }
 else toast('No pude leer el progreso de la nube.');
}
function gaSync() { // guarda en la nube unos segundos después de cada cambio
 if (!GA() || !GA().account) return;
 clearTimeout(gaT); gaT = setTimeout(() => GA().cloudPut(S).catch(() => {}), 15000);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && GA() && GA().account) { clearTimeout(gaT); GA().cloudBeacon(S); } });
function gaAct(a) {
 switch (a) {
  case 'gacloud': closeModal(); gaApply(window.__gaCloud, window.__gaSw); break;
  case 'galocal': closeModal(); GA().cloudPut(S).then(() => { toast('Guardamos este progreso en la nube.', 'bee-wave'); window.__gaSw ? location.reload() : hub(); }); break;
  case 'gaout': GA().logout(); toast('Sesión cerrada. Tu progreso sigue en este dispositivo.'); hub(); break;
  case 'gasave': GA().cloudPut(S).then(() => { toast('Guardado en la nube.', 'bee-wave'); hub(); }, () => toast('No se pudo guardar. Revisa tu conexión.')); break;
 }
}
function gaCard() { // tarjeta de Perfil
 const g = GA(); if (!g) return '';
 const a = g.account, kid = S.ageG === 'kid';
 if (a) {
  const t = a.sync ? new Date(a.sync).toLocaleString('es-MX', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'}) : '';
  return `<div class="card gacard on"><div class="gah"><span class="gag" aria-hidden="true">G</span><div><h3>Cuenta conectada</h3><p class="small">${esc(a.email || 'Google')}${t ? ` · guardado ${t}` : ''}</p></div></div>
   <p class="small mute">Tu progreso se guarda en la nube: entra con la misma cuenta en otro dispositivo y sigues donde te quedaste.</p>
   <div class="row"><button class="btn sm cy" data-act="gasave">Guardar ahora</button><button class="btn sm gh" data-act="gaout">Cerrar sesión</button></div></div>`;
 }
 return `<div class="card gacard"><h3>Guarda tu progreso</h3><p class="small">Entra con Google y juega en cualquier celular o computadora sin perder nada.${kid ? ' <b>Pide a un adulto</b> que inicie sesión con su cuenta.' : ''}</p><div class="gabtn"></div><p class="small mute">Solo usamos tu cuenta para guardar tu partida. No publicamos tu correo.</p></div>`;
}
function gaOb() { // tarjeta en "Jugador existente"
 if (!GA()) return '';
 return `<div class="ob-card gacard"><p><b>¿Jugaste con tu cuenta de Google?</b> Entra y recupera tu partida.</p><div class="gabtn"></div></div>`;
}

/* ================= Misión 3: Memoria ================= */
function memory(p) {
 const pl = P[p], pairs = shuf(pl.pairs.map((x, i) => [...x, i])).slice(0, 6);
 const cards = shuf(pairs.flatMap(pr => [{i: pr[2], t: pr[0], k: 't'}, {i: pr[2], t: pr[1], k: 'd'}]));
 let open = [], done = new Set(), moves = 0, lock = false; const t0 = Date.now();
 actShell(pl.n, 'Memoria del Panal');
 $('#actB').innerHTML = `<p class="hint">Voltea dos cartas: une cada concepto (dorado) con su definición (cian).</p><div class="mem">${cards.map((c, k) => `<button class="mc" data-k="${k}" aria-label="Carta ${k + 1}"><div class="f"><div class="s bk"><img src="${A('honey')}" alt=""></div><div class="s fr${c.k === 't' ? ' t' : ''}">${c.t}</div></div></button>`).join('')}</div>`;
 const info = () => $('#actInfo').innerHTML = `<span class="chip">Movimientos: ${moves}</span><span class="chip">Parejas: ${done.size}/6</span>`;
 info();
 const on = e => {
  const b = e.target.closest('.mc'); if (!b || lock) return;
  const k = +b.dataset.k; if (open.includes(k) || done.has(cards[k].i)) return;
  b.classList.add('op'); open.push(k); SFX.flip();
  if (open.length === 2) {
   moves++; const [a, c] = open;
   if (cards[a].i === cards[c].i && cards[a].k !== cards[c].k) {
    done.add(cards[a].i); [a, c].forEach(x => $(`.mc[data-k="${x}"]`).classList.add('ok')); open = []; SFX.ok();
    if (done.size === 6) { const st = moves <= 9 ? 3 : moves <= 13 ? 2 : 1; if (st === 3) S.st.mem3++; const sec = Math.round((Date.now() - t0) / 1000); setTimeout(() => finish({pass: true, stars: st, honey: 10 + 10 * st, title: '¡Memoria de panal!', stats: [['key', moves, 'movimientos'], ['star', `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`, 'tiempo']]}), 700); }
   } else { lock = true; setTimeout(() => { [a, c].forEach(x => $(`.mc[data-k="${x}"]`)?.classList.remove('op')); open = []; lock = false; }, 950); }
   info();
  }
 };
 $('#actB').addEventListener('click', on); stopAct = () => $('#actB').removeEventListener('click', on);
}

/* ================= Misión 4: Quiz relámpago ================= */
function quiz(p, daily) {
 const planets = daily ? P.map((_, i) => i).filter(planetOpen) : [p];
 const mk = () => shuf(planets.flatMap(pp => [...P[pp].q.map(q => ({q: q[0], o: shuf(q[1]), a: q[1][0], why: q[2]})), ...P[pp].tf.map(t => ({q: t[0], o: ['Verdadero', 'Falso'], a: t[1] ? 'Verdadero' : 'Falso', why: t[2]}))]));
 let tickS = 0, items = mk(), idx = 0, time = (hasPw('Turingia') ? 65 : 60) + (hasPw('Numeria') ? 5 : 0) + (S.boosts.time > 0 ? (S.boosts.time--, 5) : 0), score = 0, combo = 0, best = 0, busy = false, last = performance.now(), raf, ended = false;
 if (daily) cur = {p: 0, m: 3, daily: true};
 actShell(daily ? 'Reto diario · miel doble' : P[p].n, 'Quiz relámpago');
 const info = () => setInfo(`<span class="chip"><img src="${A('star')}" alt="">${score}</span><span class="chip">${Math.ceil(time)} s</span>`);
 const draw = (sel) => {
  const it = items[idx];
  $('#actB').innerHTML = `<div class="tbar"><i id="qzT" style="width:${Math.min(100, time / 60 * 100)}%"></i></div><div class="combo">${combo >= 2 ? `Combo ×${combo}` : ''}</div><div class="qbox" id="qzB"><h2>${it.q}</h2><div class="opts">${it.o.map((o, k) => `<button class="opt${sel != null ? (o === it.a ? ' good' : k === sel ? ' bad' : '') : ''}" data-k="${k}"${sel != null ? ' disabled' : ''}><kbd>${k + 1}</kbd>${o}</button>`).join('')}</div>${sel != null && it.o[sel] !== it.a ? `<div class="fb no"><b>−3 segundos</b>${it.why}</div>` : ''}</div>`;
  info();
 };
 const end = () => {
  if (ended) return; ended = true; cancelAnimationFrame(raf);
  const st = score >= 14 ? 3 : score >= 10 ? 2 : score >= 6 ? 1 : 0;
  S.st.quiz = Math.max(S.st.quiz, score); S.st.combo = Math.max(S.st.combo, best);
  (st > 0 && !daily ? r => nyxDuel(p, r) : finish)({pass: st > 0, stars: st, honey: score * 2 + best, title: st ? '¡Rayo de conocimiento!' : 'Se acabó el tiempo', msg: st ? '' : 'Necesitas 6 aciertos para pasar. ¡Inténtalo de nuevo!', stats: [['star', score, 'aciertos'], ['bolt', `×${best}`, 'mejor combo']]});
 };
 const next = () => { idx++; if (idx >= items.length) { items = mk(); idx = 0; } busy = false; draw(); };
 const answer = k => {
  if (busy || ended) return; busy = true;
  const it = items[idx], ok = it.o[k] === it.a;
  if (ok) { score++; combo++; best = Math.max(best, combo); SFX.ok(); draw(k); $('#qzB').classList.add('flash-ok'); setTimeout(next, 320); }
  else { combo = 0; time = Math.max(0, time - (hasPw('Escudia') ? 2 : 3)); SFX.bad(); draw(k); $('#qzB').classList.add('flash-no'); setTimeout(next, 1500); }
 };
 const loop = now => { time -= (now - last) / 1000; last = now; const t = $('#qzT'); if (t) t.style.width = Math.min(100, Math.max(0, time / 60 * 100)) + '%'; if (time <= 0) return end(); if (time < 5.5 && Math.ceil(time) !== tickS) { tickS = Math.ceil(time); SFX.tick(); } info(); raf = requestAnimationFrame(loop); };
 const on = e => { const b = e.target.closest('.opt'); if (b && !b.disabled) answer(+b.dataset.k); };
 const key = e => { if (/^[1-3]$/.test(e.key)) { const b = $(`.opt[data-k="${+e.key - 1}"]`); if (b && !b.disabled) answer(+e.key - 1); } };
 $('#actB').addEventListener('click', on); addEventListener('keydown', key);
 stopAct = () => { ended = true; cancelAnimationFrame(raf); $('#actB').removeEventListener('click', on); removeEventListener('keydown', key); };
 draw(); raf = requestAnimationFrame(loop);
}

/* ================= Misión 5: Ordena el flujo ================= */
function order(p) {
 const pl = P[p]; let si = 0, placed = 0, mist = 0, pool, lock = false;
 actShell(pl.n, 'Ordena el flujo');
 const setup = () => { const n = pl.ord[si][1].length; do pool = shuf([...Array(n).keys()]); while (pool.every((v, i) => v === i)); placed = 0; };
 const draw = () => {
  const [t, steps] = pl.ord[si];
  $('#actInfo').innerHTML = `<span class="chip">Flujo ${si + 1}/3</span><span class="chip">Errores: ${mist}</span>`;
  $('#actB').innerHTML = `<p class="hint">Toca los pasos en el orden correcto.</p><h2 class="ordt">${t}</h2><div class="slots">${steps.map((s, i) => `<div class="slot${i < placed ? ' f' : ''}"><b>${i + 1}</b>${i < placed ? s : ''}</div>`).join('')}</div><div class="pool">${pool.filter(i => i >= placed).map(i => `<button class="pc" data-k="${i}">${steps[i]}</button>`).join('')}</div>`;
 };
 const on = e => {
  const b = e.target.closest('.pc'); if (!b || lock) return;
  const k = +b.dataset.k;
  if (k === placed) { placed++; SFX.flip(); draw(); if (placed === pl.ord[si][1].length) { SFX.ok(); lock = true; setTimeout(() => { lock = false; si++; if (si >= pl.ord.length) { const st = mist === 0 ? 3 : mist <= 2 ? 2 : 1; if (!mist) S.st.ord0++; finish({pass: true, stars: st, honey: 10 + 10 * st, title: '¡Flujo perfecto!', stats: [['honey', 3, 'flujos'], ['heart', mist, 'errores']]}); } else { setup(); draw(); } }, 900); } }
  else { mist++; SFX.bad(); b.classList.remove('x'); void b.offsetWidth; b.classList.add('x'); $('#actInfo').innerHTML = `<span class="chip">Flujo ${si + 1}/3</span><span class="chip">Errores: ${mist}</span>`; }
 };
 setup(); draw();
 $('#actB').addEventListener('click', on); stopAct = () => $('#actB').removeEventListener('click', on);
}

/* ================= Misión 6: Caza de verdades ================= */
function hunt(p) {
 const pl = P[p]; let pool = shuf(pl.tf), pi = 0, time = 45, hMax = hasPw('Neuralia') ? 4 : 3, hearts = hMax, score = 0, wrong = 0, bubs = [], spawnT = .3, raf, last = performance.now(), ended = false;
 actShell(pl.n, 'Caza de verdades');
 $('#actB').innerHTML = `<p class="hint">Toca solo las burbujas con afirmaciones <b style="color:var(--ok)">verdaderas</b>. Las falsas te quitan un corazón.</p><div id="huntSt"></div>`;
 const st = $('#huntSt');
 const info = () => setInfo(`<span class="hearts">${Array.from({length: hMax}, (_, i) => `<img src="${A('heart')}" alt="" class="${i < hearts ? '' : 'off'}">`).join('')}</span><span class="chip"><img src="${A('star')}" alt="">${score}</span><span class="chip">${Math.ceil(time)} s</span>`);
 const spawn = () => {
  const W = st.clientWidth, Hh = st.clientHeight, w = Math.min(260, W * (W < 600 ? .46 : .3)), cols = Math.max(2, Math.floor(W / (w + 16)));
  const free = [...Array(cols).keys()].filter(c => !bubs.some(b => b.c === c && b.y > Hh - 170));
  if (!free.length) return;
  const c = pick(free), t = pool[pi++ % pool.length]; if (pi % pool.length === 0) pool = shuf(pl.tf);
  const el = document.createElement('button'); el.className = 'bub'; el.style.setProperty('--w', w + 'px'); el.textContent = t[0];
  const x = 8 + c * ((W - 16 - w) / Math.max(1, cols - 1));
  const b = {el, x, y: Hh + 10, c, t, v: Hh / rnd(8, 10.5), dead: false};
  el.style.transform = `translate(${x}px,${b.y}px)`; st.appendChild(el); bubs.push(b);
  el.addEventListener('click', () => tap(b));
 };
 const tap = b => {
  if (b.dead || ended) return; b.dead = true;
  if (b.t[1]) { score++; SFX.ok(); b.el.classList.add('ok'); }
  else { hearts--; wrong++; SFX.bad(); b.el.classList.add('no'); b.el.textContent = 'Falso: ' + b.t[2]; }
  setTimeout(() => b.el.classList.add('pop'), b.t[1] ? 150 : 1300); setTimeout(() => b.el.remove(), b.t[1] ? 500 : 1700);
  info(); if (hearts <= 0) setTimeout(end, 900);
 };
 const end = () => {
  if (ended) return; ended = true; cancelAnimationFrame(raf);
  const s = hearts <= 0 ? 0 : score >= 6 && wrong === 0 ? 3 : score >= 5 ? 2 : score >= 3 ? 1 : 0;
  if (s && wrong === 0) S.st.hunt0++;
  finish({pass: s > 0, stars: s, honey: score * 3 + (s ? 10 : 0), title: s ? '¡Cazadora de verdades!' : 'La caza terminó', msg: s ? '' : hearts <= 0 ? 'Reventaste demasiadas falsas. Lee con calma y vuelve a intentarlo.' : 'Necesitas al menos 3 verdades para pasar.', stats: [['star', score, 'verdades'], ['heart', wrong, 'falsas tocadas']]});
 };
 const loop = now => {
  const dt = Math.min(.05, (now - last) / 1000); last = now; time -= dt; spawnT -= dt;
  if (spawnT <= 0) { spawn(); spawnT = rnd(1.6, 2.3); }
  for (const b of bubs) { if (b.dead) continue; b.y -= b.v * dt; b.el.style.transform = `translate(${b.x}px,${b.y}px)`; if (b.y < -b.el.offsetHeight - 10) { b.dead = true; b.el.remove(); } }
  bubs = bubs.filter(b => !b.dead || b.el.isConnected);
  info();
  if (time <= 0) return end();
  raf = requestAnimationFrame(loop);
 };
 info(); raf = requestAnimationFrame(loop);
 stopAct = () => { ended = true; cancelAnimationFrame(raf); };
}

/* ================= Misiones 2 y 7: Vuelo y jefe ================= */
const IMG = {};
const cv = $('#cv'), cx = cv.getContext('2d');
let G = null, K = {up: false, down: false};
function preload(cb) {
 const names = ['bee-fly', 'bee-cheer', 'honey', 'bolt', 'heart', 'star', 'key'];
 let n = 0;
 ['bee-wave', 'bee-study', 'bee-rest', 'bee-think', 'rocket', 'lock', 'trophy', 'logo-game'].forEach(x => { const i = new Image(); i.src = A(x); });
 names.forEach(x => { const i = new Image(); i.onload = i.onerror = () => { n++; $('#load').textContent = n < names.length ? `Cargando ${n}/${names.length}` : ''; if (n === names.length) cb(); }; i.src = A(x); IMG[x] = i; });
}
function runPrep(p, boss) {
 const pw = P.map((pl, i) => power(i) ? pl.power[0] : null).filter(Boolean);
 const b = S.boosts;
 startRun(p, boss);
 $('#readyB').innerHTML = `<img class="b skin" src="${A(boss ? 'bee-think' : 'bee-fly')}" alt=""><h2>${boss ? `Jefe: ${P[p].boss}` : `${P[p].n}: ¿lista?`}</h2><p>${boss ? `Responde bien para dañar al jefe: necesitas ${G.need} de 8 fragmentos.`+' Cuidado con sus disparos.' : 'Recupera al menos 3 de 5 fragmentos para completar la misión.'} Arrastra el dedo o mueve el ratón para subir y bajar; con teclado usa flechas o W y S, y 1, 2 y 3 para cambiar de carril.</p>${pw.length ? `<div class="pwl">${pw.map(x => `<span>${x}</span>`).join('')}</div>` : ''}${b.heart || b.shield ? `<div class="row" style="justify-content:center">${b.heart ? `<label class="boost"><input type="checkbox" id="useH"><img src="${A('heart')}" alt="">Corazón extra (${b.heart})</label>` : ''}${b.shield ? `<label class="boost"><input type="checkbox" id="useS"><img src="${A('bolt')}" alt="">Escudo (${b.shield})</label>` : ''}</div>` : ''}<button class="btn" data-act="go">Despegar</button>`;
 { const eh = gqEqHtml(); if (eh) $('#readyB h2').insertAdjacentHTML('afterend', eh); }
}
function build(p, boss) {
 const dif = p * 5 / (NP - 1), pl = P[p], objs = [], gates = [], qs = shuf(pl.q).slice(0, boss ? 8 : 5), gap = boss ? 6.2 : 7; let x = 3;
 qs.forEach((q, i) => {
  const end = x + gap;
  for (let k = x; k < end - 2.4; k += rnd(1.1, 1.7)) {
   if (Math.random() < .42 + dif * .05 + (boss ? .08 : 0)) objs.push({type: 'bug', x: k + .4, y: rnd(.1, .9), r: .075, a: p > 0 || boss ? rnd(.04, .14 + dif * .02) : rnd(0, .06), f: rnd(1, 2.2), ph: rnd(0, 6)});
   else { const c = rnd(.2, .8); for (let j = 0; j < 5; j++) objs.push({type: 'honey', x: k + j * .2, y: clamp(c + Math.sin(j * .9 + k) * .12, .08, .92)}); }
  }
  if (i === 1) objs.push({type: 'bolt', x: end - 3.2, y: rnd(.25, .75)});
  if (i === 3 || (boss && i === 6)) objs.push({type: 'heart', x: end - 3.6, y: rnd(.25, .75)});
  const ord = shuf([0, 1, 2]);
  const g = {type: 'gate', x: end, i, q: q[0], ans: ord.map(j => q[1][j]), ok: ord.indexOf(0), why: q[2], right: q[1][0]};
  if (hasPw('Data Ocean')) g.radar = pick([0, 1, 2].filter(l => l !== g.ok));
  objs.push(g); gates.push(g); x = end + 1.3;
 });
 const portal = {type: 'portal', x: x + 3.5};
 objs.push(portal);
 return {objs, gates, len: portal.x, need: boss ? 6 : 3, total: qs.length};
}
function startRun(p, boss) {
 const b = build(p, boss), maxH = 3 + (hasPw('Agentis') ? 1 : 0) + (hasPw('Robotia') ? 1 : 0) + (gEq('vida') ? 1 : 0); if (boss && gEq('fuerza')) b.need--;
 G = {p, dif: Math.min(5, p * 5 / 8), boss, pl: P[p], ...b, cam: 0, t: 0, speed: 0, hearts: maxH, maxH, honey: 0, frag: 0, hits: 0, qi: 0, q: null, fbT: 0, bee: {y: .5, ty: .5, vy: 0, inv: 0, mood: 'fly', moodT: 0}, shield: hasPw('Genesis') ? 5 : 0, spd: gEq('rapidez') ? 1.3 : 1, pow: gEq('poder') ? 1 : 0, parts: [], paused: true, over: false, lane: -1, last: 0, raf: 0,
  trail: (TRAILS.find(t => t.id === S.trail) || TRAILS[0]).c, spr: skinSprites('bee-fly'), sprC: skinSprites('bee-cheer'),
  bossS: boss ? {y: .5, shotT: 2.5, hp: b.total, flash: 0, gone: false} : null,
  bg: Array.from({length: 90}, () => ({x: Math.random(), y: Math.random(), z: rnd(.15, 1), s: rnd(.5, 1.8)}))};
 show('game'); hud(); qpIdle(); resize();
 $('#readyOv').hidden = false; $('#pauseOv').hidden = true;
 cancelAnimationFrame(G.raf); G.raf = requestAnimationFrame(loop);
 stopAct = () => { if (G) { cancelAnimationFrame(G.raf); G = null; } };
}
function go() {
 if (!G) return;
 if ($('#useH')?.checked && S.boosts.heart > 0) { S.boosts.heart--; G.hearts++; G.maxH++; }
 if ($('#useS')?.checked && S.boosts.shield > 0) { S.boosts.shield--; G.shield = Math.max(G.shield, 8); }
 if (gEq('armadura')) G.shield = Math.max(G.shield, 6);
 save(); hud();
 $('#readyOv').hidden = true; G.paused = false; G.last = 0;
}
function resize() {
 const r = $('#stage').getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
 cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
 if (G) { G.W = cv.width; G.H = cv.height; G.U = Math.min(G.H * .86, G.W * .62); G.top = (G.H - G.U) / 2; G.vw = G.W / G.U; G.bx = Math.min(.42, G.vw * .18); }
}
new ResizeObserver(resize).observe($('#stage'));
function hud() {
 $('#hHearts').innerHTML = Array.from({length: G.maxH}, (_, i) => `<img src="${A('heart')}" alt="" class="${i < G.hearts ? '' : 'off'}">`).join('');
 $('#hHoney').textContent = G.honey;
 $('#hFrag').textContent = `${G.frag}/${G.total}`;
 const pw = $('#hPow'); if (pw) pw.hidden = !G.pow;
}
function qpIdle() {
 const qp = $('#qp'); qp.className = 'qp';
 qp.innerHTML = `<img class="skin" src="${A('bee-fly')}" alt=""><div class="qt"><small>${G.pl.n} · ${G.boss ? 'Jefe: ' + G.pl.boss : 'Vuelo de conocimiento'}</small><h2>${G.boss ? `Esquiva los disparos de ${G.pl.boss} y prepárate para la siguiente puerta.` : 'Junta miel y esquiva los bugs. La siguiente puerta de conocimiento se acerca.'}</h2></div>`;
}
function qpAsk(g) {
 const qp = $('#qp'); qp.className = 'qp'; G.lane = -1;
 qp.innerHTML = `<img class="skin" src="${A('bee-think')}" alt=""><div class="qt"><small>Pregunta ${g.i + 1} de ${G.total} · elige tu carril</small><h2>${g.q}</h2><ol>${g.ans.map((a, k) => `<li data-l="${k}" class="${g.radar === k ? 'x' : ''}"><b>${'ABC'[k]}</b>${['Arriba', 'Centro', 'Abajo'][k]}: ${a}</li>`).join('')}</ol></div>`;
}
function qpRes(g, ok) {
 const qp = $('#qp'); qp.className = 'qp ' + (ok ? 'ok' : 'bad');
 qp.innerHTML = `<img class="skin" src="${A(ok ? 'bee-cheer' : 'bee-think')}" alt=""><div class="qt"><small>${ok ? (G.boss ? '¡Golpe al jefe!' : '¡Fragmento recuperado!') : 'Fragmento perdido'}</small><h2>${ok ? g.right : 'La respuesta era: ' + g.right}</h2><p>${g.why}</p></div>`;
}
function burst(x, y, col, n = 14, sp = 1.2) { for (let i = 0; i < n; i++) { const a = rnd(0, 6.28), v = rnd(.3, sp); G.parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(.4, .9), col, s: rnd(.008, .02)}); } }
function damage(sx, y) {
 const g = G, b = g.bee;
 if (g.shield > 0) { burst(sx, y, '#22e4ff'); SFX.power(); return; }
 if (b.inv > 0) return;
 g.hearts--; g.hits++; b.inv = 1.6; burst(sx, y, '#ff5a7a', 18); SFX.hit(); hud();
 try { navigator.vibrate?.(80); } catch (e) {}
 if (g.hearts <= 0) endRun(false);
}
function update(dt) {
 const g = G, b = g.bee, asking = g.q && !g.q.done;
 g.speed += ((asking ? .34 : .6 + g.dif * .035 + (g.boss ? .05 : 0)) - g.speed) * Math.min(1, dt * 2.2);
 g.cam += g.speed * dt; g.t += dt;
 if (K.up) b.ty -= 1.25 * g.spd * dt; if (K.down) b.ty += 1.25 * g.spd * dt;
 b.ty = clamp(b.ty, .06, .94);
 const ny = b.y + (b.ty - b.y) * Math.min(1, dt * 9 * g.spd); b.vy = (ny - b.y) / dt; b.y = ny;
 b.inv = Math.max(0, b.inv - dt); g.shield = Math.max(0, g.shield - dt);
 if (b.moodT > 0 && (b.moodT -= dt) <= 0) b.mood = 'fly';
 const ng = g.gates[g.qi];
 if (ng && !g.q && ng.x - g.cam < g.vw + 3.4) { g.q = ng; qpAsk(ng); }
 if (asking) { const l = b.y < 1 / 3 ? 0 : b.y < 2 / 3 ? 1 : 2; if (l !== g.lane) { g.lane = l; $$('#qp li').forEach(e => e.classList.toggle('on', +e.dataset.l === l)); } }
 if (g.trail && Math.random() < .7) g.parts.push({x: g.bx - .1, y: b.y + rnd(-.02, .03), vx: -rnd(.3, .6), vy: rnd(-.05, .05), life: rnd(.3, .6), col: pick(g.trail), s: rnd(.006, .013), nog: 1});
 const B = g.bossS;
 if (B && !B.gone) {
  B.y = .5 + Math.sin(g.t * .7) * .32; B.flash = Math.max(0, B.flash - dt);
  if (g.len - g.cam < g.vw + .5) { B.gone = true; }
  else if ((B.shotT -= dt) <= 0) { B.shotT = (asking ? 3.4 : Math.max(1.3, 2.5 - g.dif * .18)); g.objs.push({type: 'shot', x: g.cam + g.vw - .35, y: B.y, vy: 0, r: .05, ph: rnd(0, 6)}); }
 }
 const bx = g.bx;
 for (const o of g.objs) {
  if (o.dead) continue;
  if (o.type === 'shot') { o.x -= .55 * dt; o.y += clamp(b.y - o.y, -.25, .25) * dt * .9; }
  const sx = o.x - g.cam;
  if (sx < -1.5) { o.dead = true; continue; }
  if (sx > g.vw + 1) continue;
  if (o.type === 'bug' || o.type === 'shot') {
   o.yy = o.type === 'bug' ? clamp(o.y + Math.sin(g.t * o.f + o.ph) * o.a, .05, .95) : o.y;
   if (Math.hypot(sx - bx, o.yy - b.y) < o.r + .055) { o.dead = true; damage(sx, o.yy); if (g.over) return; }
  } else if (o.type === 'honey' || o.type === 'bolt' || o.type === 'heart') {
   if (o.type === 'honey' && hasPw('Promptia')) { const d = Math.hypot(sx - bx, o.y - b.y); if (d < .6) { o.x -= (sx - bx) * dt * 5; o.y += (b.y - o.y) * dt * 5; } }
   if (Math.hypot(o.x - g.cam - bx, o.y - b.y) < .1) {
    o.dead = true;
    if (o.type === 'honey') { g.honey += hasPw('Automata') ? 2 : 1; SFX.honey(); burst(sx, o.y, '#ffc21a', 6, .6); }
    else if (o.type === 'bolt') { g.shield = Math.max(g.shield, 7); SFX.power(); toast('Escudo de energía: 7 segundos sin daño', 'bolt'); }
    else { g.hearts = Math.min(g.maxH, g.hearts + 1); SFX.power(); toast('+1 corazón', 'heart'); }
    hud();
   }
  } else if (o.type === 'gate' && !o.done && sx <= bx) {
   o.done = true; const l = b.y < 1 / 3 ? 0 : b.y < 2 / 3 ? 1 : 2, ok = l === o.ok; o.pick = l;
   if (ok) { g.frag++; b.mood = 'cheer'; b.moodT = 1.2; SFX.ok(); burst(bx, b.y, '#ffc21a', 26, 1.6); burst(bx, b.y, '#22e4ff', 16, 1.3); if (B) { B.hp -= gEq('fuerza') ? 1.25 : 1; B.flash = .6; } }
   else { SFX.bad(); burst(bx, b.y, '#ff5a7a', 12); }
   qpRes(o, ok); hud(); g.qi++; g.q = null; g.fbT = 3.2;
  } else if (o.type === 'portal' && sx <= bx) { endRun(true); return; }
 }
 if (g.fbT > 0 && (g.fbT -= dt) <= 0 && !g.q) qpIdle();
 for (const q of g.parts) { q.x += q.vx * dt - (q.nog ? 0 : g.speed * dt * .3); q.y += q.vy * dt; if (!q.nog) q.vy += .8 * dt; q.life -= dt; }
 g.parts = g.parts.filter(q => q.life > 0);
 $('#hProg').style.width = Math.min(100, g.cam / (g.len - g.bx) * 100) + '%';
}
function ground(g, layer) {
 const {pl, U, W, H} = g, par = layer ? .55 : 1, base = g.top + U + (layer ? -U * .02 : U * .04), off = g.cam * par;
 cx.beginPath(); cx.moveTo(0, H);
 const step = Math.max(4, W / 160);
 for (let px = 0; px <= W + step; px += step) {
  const u = px / U + off; let h;
  switch (pl.style) {
   case 'hills': h = Math.sin(u * 1.3) * .05 + Math.sin(u * .5 + 2) * .06; break;
   case 'spikes': { const f = (u * 1.6) % 1; h = (f < .5 ? f : 1 - f) * .22 + Math.sin(u * .4) * .04; break; }
   case 'waves': h = Math.sin(u * 2.4 + g.t * (layer ? 1.2 : 2)) * .025 + Math.sin(u * .9 - g.t) * .03; break;
   case 'towers': { const f = Math.floor(u * 2.2); h = ((f * 73) % 11) / 11 * .2 + .02; break; }
   case 'mesa': { const f = Math.floor(u * 1.4); h = ((f * 41) % 7) / 7 * .14 + .03 + Math.sin(u * 5) * .006; break; }
   case 'circuit': { const f = (u * 3) % 1, k = Math.floor(u * 3); h = ((k * 29) % 5) / 5 * .1 + .02 + (f > .45 && f < .55 ? .05 : 0); break; }
   case 'synapse': h = Math.abs(Math.sin(u * 1.7)) * .13 + .02; break;
   case 'crystals': { const f = (u * 2.3) % 1; h = (1 - Math.abs(f - .5) * 2) * (.08 + ((Math.floor(u * 2.3) * 37) % 7) / 7 * .14); break; }
   default: { const f = Math.floor(u * 3); h = ((f * 53) % 9) / 9 * .16 + .03 + (((u * 3) % 1) < .12 ? .02 : 0); }
  }
  cx.lineTo(px, base - h * U * (layer ? 1.6 : 1));
 }
 cx.lineTo(W, H); cx.closePath();
 cx.fillStyle = layer ? pl.gr2 : pl.gr; cx.fill();
 if (!layer) { cx.strokeStyle = pl.acc; cx.globalAlpha = .55; cx.lineWidth = Math.max(1.5, U * .006); cx.stroke(); cx.globalAlpha = 1; }
}
function draw() {
 const g = G; if (!g || !g.W) return;
 const {W, H, U, top, pl} = g, X = u => u * U, Y = v => top + v * U;
 const sky = cx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, pl.sky[0]); sky.addColorStop(1, pl.sky[1]);
 cx.fillStyle = sky; cx.fillRect(0, 0, W, H);
 for (const s of g.bg) { const x = ((s.x * W - g.cam * U * s.z * .15) % W + W) % W; cx.globalAlpha = .3 + s.z * .6; cx.fillStyle = '#fff'; cx.fillRect(x, s.y * H, s.s * (W / 900), s.s * (W / 900)); }
 cx.globalAlpha = 1;
 const px = W * .78 - (g.cam * U * .03) % (W * 1.6), pr = U * .34;
 const pg = cx.createRadialGradient(px - pr * .35, Y(.25) - pr * .35, pr * .1, px, Y(.25), pr); pg.addColorStop(0, pl.l); pg.addColorStop(.45, pl.b); pg.addColorStop(1, pl.d);
 cx.globalAlpha = .55; cx.fillStyle = pg; cx.beginPath(); cx.arc(px, Y(.25), pr, 0, 7); cx.fill(); cx.globalAlpha = 1;
 ground(g, 1);
 if (g.q && !g.q.done) for (let l = 0; l < 3; l++) { cx.fillStyle = l === g.lane ? 'rgba(34,228,255,.10)' : l % 2 ? 'rgba(255,255,255,.03)' : 'rgba(0,0,0,.08)'; cx.fillRect(0, Y(l / 3), W, U / 3); }
 const B = g.bossS;
 if (B && !B.gone) {
  const bxp = X(g.vw - .3), byp = Y(B.y);
  cx.save(); if (B.flash > 0) cx.globalAlpha = .5 + Math.sin(g.t * 40) * .5;
  bug(bxp, byp, U * .17, g.t * .6, true); cx.restore();
  const bw = U * .5, bh = U * .03, bxx = W - bw - U * .05, byy = fsz(U) + 16;
  cx.fillStyle = 'rgba(11,10,36,.8)'; rr(bxx - 6, byy - fsz(U) - 8, bw + 12, bh + fsz(U) + 16, 8); cx.fill();
  cx.fillStyle = '#fff'; cx.font = `800 ${fsz(U)}px Nunito, sans-serif`; cx.textBaseline = 'top'; cx.fillText(g.pl.boss, bxx, byy - fsz(U) - 3);
  cx.fillStyle = 'rgba(255,255,255,.15)'; cx.fillRect(bxx, byy + 2, bw, bh);
  cx.fillStyle = '#ff3d6a'; cx.fillRect(bxx, byy + 2, bw * Math.max(0, B.hp) / g.total, bh);
 }
 const bx = g.bx, b = g.bee;
 for (const o of g.objs) {
  if (o.dead && o.type !== 'gate') continue;
  const sx = o.x - g.cam; if (sx < -1.5 || sx > g.vw + 1.2) continue;
  const x = X(sx);
  if (o.type === 'honey') { const s = U * .085, bob = Math.sin(g.t * 4 + o.x * 3) * U * .008; cx.drawImage(IMG.honey, x - s / 2, Y(o.y) - s / 2 + bob, s, s * 1.1); }
  else if (o.type === 'bolt' || o.type === 'heart') { const s = U * .11, im = IMG[o.type]; cx.save(); cx.shadowColor = o.type === 'bolt' ? '#8b3dff' : '#ff3d6a'; cx.shadowBlur = U * .06; cx.drawImage(im, x - s / 2, Y(o.y) - s / 2 + Math.sin(g.t * 3) * U * .01, s, s * im.height / im.width); cx.restore(); }
  else if (o.type === 'bug' || o.type === 'shot') bug(x, Y(o.yy ?? o.y), U * o.r, g.t + o.ph);
  else if (o.type === 'gate') gate(o, x, Y, U);
  else if (o.type === 'portal') portal(x, Y(.5), U);
 }
 for (const q of g.parts) if (q.nog) { cx.globalAlpha = clamp(q.life * 1.8, 0, 1); cx.fillStyle = q.col; cx.beginPath(); cx.arc(X(q.x), Y(q.y), U * q.s, 0, 7); cx.fill(); }
 cx.globalAlpha = 1;
 const set = b.mood === 'cheer' ? g.sprC : g.spr, im = set[Math.floor(g.t * 4) % set.length], bw = U * (b.mood === 'cheer' ? .2 : .24), bh = bw * im.height / im.width;
 const by = Y(b.y) + Math.sin(g.t * 9) * U * .006;
 if (!(b.inv > 0 && Math.floor(b.inv * 12) % 2)) {
  cx.save(); cx.translate(X(bx), by); cx.rotate(clamp(b.vy * .25, -.35, .35));
  if (g.shield > 0) { cx.beginPath(); cx.arc(0, 0, bw * .62, 0, 7); cx.strokeStyle = `rgba(34,228,255,${.5 + Math.sin(g.t * 10) * .3})`; cx.lineWidth = U * .012; cx.shadowColor = '#22e4ff'; cx.shadowBlur = U * .05; cx.stroke(); cx.shadowBlur = 0; }
  cx.drawImage(im, -bw * .55, -bh * .5, bw, bh); cx.restore();
 }
 for (const q of g.parts) if (!q.nog) { cx.globalAlpha = clamp(q.life * 1.6, 0, 1); cx.fillStyle = q.col; cx.beginPath(); cx.arc(X(q.x), Y(q.y), U * q.s, 0, 7); cx.fill(); }
 cx.globalAlpha = 1;
 ground(g, 0);
}
const fsz = U => clamp(U * .038, 11, 19);
function bug(x, y, r, t, crown) {
 cx.save(); cx.translate(x, y); cx.rotate(t * .8);
 cx.shadowColor = '#ff3d6a'; cx.shadowBlur = r * .8;
 cx.fillStyle = crown ? '#c3164f' : '#ff2f6d'; cx.beginPath();
 for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, q = i % 2 ? r * .72 : r * 1.08; cx.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
 cx.closePath(); cx.fill(); cx.shadowBlur = 0;
 cx.rotate(-t * .8);
 cx.fillStyle = '#2a0a1e'; cx.beginPath(); cx.arc(0, 0, r * .55, 0, 7); cx.fill();
 cx.strokeStyle = '#ffd1e0'; cx.lineWidth = r * .14; cx.lineCap = 'round';
 [-1, 1].forEach(s => { cx.beginPath(); cx.moveTo(s * r * .32 - r * .1, -r * .2); cx.lineTo(s * r * .32 + r * .1, 0); cx.moveTo(s * r * .32 + r * .1, -r * .2); cx.lineTo(s * r * .32 - r * .1, 0); cx.stroke(); });
 cx.beginPath(); cx.moveTo(-r * .2, r * .26); cx.lineTo(-r * .07, r * .18); cx.lineTo(r * .07, r * .26); cx.lineTo(r * .2, r * .18); cx.stroke();
 if (crown) { cx.fillStyle = '#ffc21a'; cx.beginPath(); cx.moveTo(-r * .5, -r * .95); cx.lineTo(-r * .5, -r * 1.35); cx.lineTo(-r * .25, -r * 1.12); cx.lineTo(0, -r * 1.45); cx.lineTo(r * .25, -r * 1.12); cx.lineTo(r * .5, -r * 1.35); cx.lineTo(r * .5, -r * .95); cx.closePath(); cx.fill(); }
 cx.restore();
}
function gate(o, x, Y, U) {
 const g = G, rx = U * .05, ry = U * .145, fs = fsz(U);
 for (let l = 0; l < 3; l++) {
  const cy = Y(l / 3 + 1 / 6), rad = o.radar === l && !o.done;
  let col = rad ? 'rgba(255,255,255,.25)' : g.pl.acc;
  if (o.done) col = l === o.ok ? '#34f0b0' : l === o.pick ? '#ff5a7a' : 'rgba(255,255,255,.25)';
  cx.save(); cx.shadowColor = col; cx.shadowBlur = U * .04; cx.strokeStyle = col; cx.lineWidth = U * .014;
  if (rad) cx.setLineDash([U * .02, U * .02]);
  cx.beginPath(); cx.ellipse(x, cy, rx, ry, 0, 0, 7); cx.stroke(); cx.restore();
  const text = `${'ABC'[l]}  ${o.ans[l]}`, maxW = Math.min(U * 1.05, g.W * .5);
  cx.font = `800 ${fs}px Nunito, sans-serif`;
  const lines = wrap(text, maxW - fs * 1.4), lh = fs * 1.2, w = Math.min(maxW, Math.max(...lines.map(s => cx.measureText(s).width)) + fs * 1.4), h = lines.length * lh + fs * .8;
  const lx = x - rx - w - U * .03, ly = cy - h / 2;
  if (lx + w < -10) continue;
  cx.globalAlpha = rad ? .45 : 1;
  cx.fillStyle = o.done ? (l === o.ok ? 'rgba(15,74,60,.92)' : 'rgba(20,16,60,.75)') : 'rgba(20,16,60,.88)';
  cx.strokeStyle = o.done && l === o.ok ? '#34f0b0' : 'rgba(255,255,255,.25)'; cx.lineWidth = 1.5;
  rr(lx, ly, w, h, fs * .5); cx.fill(); cx.stroke();
  cx.textBaseline = 'middle';
  lines.forEach((s, i) => { const yy = ly + fs * .4 + lh * (i + .5); if (i === 0) { cx.fillStyle = '#ffc21a'; cx.fillText(s.slice(0, 1), lx + fs * .7, yy); cx.fillStyle = '#fff'; cx.fillText(s.slice(1), lx + fs * .7 + cx.measureText(s.slice(0, 1)).width, yy); } else { cx.fillStyle = '#fff'; cx.fillText(s, lx + fs * .7, yy); } });
  if (rad) { cx.strokeStyle = '#ff5a7a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(lx + 6, cy); cx.lineTo(lx + w - 6, cy); cx.stroke(); }
  cx.globalAlpha = 1;
 }
}
function wrap(t, mw) { const w = t.split(' '), out = []; let s = ''; for (const x of w) { const n = s ? s + ' ' + x : x; if (cx.measureText(n).width > mw && s) { out.push(s); s = x; } else s = n; } out.push(s); return out; }
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function portal(x, y, U) {
 const t = G.t;
 for (let i = 0; i < 4; i++) { cx.save(); cx.translate(x, y); cx.rotate(t * (i % 2 ? -1 : 1) * (1 + i * .3)); cx.strokeStyle = ['#22e4ff', '#8b3dff', '#ff3df2', '#ffc21a'][i]; cx.lineWidth = U * .018; cx.shadowColor = cx.strokeStyle; cx.shadowBlur = U * .06; cx.beginPath(); cx.ellipse(0, 0, U * (.14 + i * .03), U * (.36 - i * .03), 0, 0, 5.2); cx.stroke(); cx.restore(); }
 const k = IMG.key, s = U * .12; cx.drawImage(k, x - s / 2, y - s / 2, s, s * k.height / k.width);
}
function loop(ts) {
 if (!G) return;
 const dt = Math.min(.05, (ts - (G.last || ts)) / 1000); G.last = ts;
 if (!G.paused && !G.over) update(dt);
 if (G) { draw(); G.raf = requestAnimationFrame(loop); }
}
function pause(on) { if (!G || G.over) return; G.paused = on; $('#pauseOv').hidden = !on; }
function endRun(reached) {
 const g = G; if (g.over) return; g.over = true;
 const pass = reached && g.frag >= g.need, miss = g.total - g.frag;
 const st = !pass ? 0 : miss === 0 ? 3 : miss === 1 ? 2 : 1;
 if (pass) { S.st.flights++; if (!g.hits) S.st.clean++; }
 if (pass && g.bossS) { const B = g.bossS; burst(g.vw - .3, B.y, '#ffc21a', 40, 2); burst(g.vw - .3, B.y, '#ff3d6a', 30, 2); }
 setTimeout(() => {
  if (G) { cancelAnimationFrame(G.raf); G = null; }
  finish({pass, stars: st, honey: g.honey + (pass ? (g.boss ? 60 : 15) : 0), title: pass ? (g.boss ? `¡Venciste a ${g.pl.boss}!` : '¡Vuelo completado!') : (reached ? 'Portal cerrado' : 'Bee.AI necesita reparaciones'),
   msg: pass ? '' : reached ? `Recuperaste ${g.frag} de ${g.total} fragmentos; necesitas ${g.need}. Repasa la lección y vuelve a intentarlo.` : 'Los bugs te alcanzaron. Usa los rayos de escudo y mantente lejos de los disparos.',
   stats: [['star', `${g.frag}/${g.total}`, 'fragmentos'], ['honey', g.honey, 'miel'], ['heart', Math.max(0, g.hearts), 'corazones']]});
 }, pass ? 900 : 400);
}

/* ================= Controles ================= */
function aim(e) { if (!G || G.paused) return; const r = cv.getBoundingClientRect(), d = cv.width / r.width; G.bee.ty = clamp(((e.clientY - r.top) * d - G.top) / G.U, .06, .94); }
cv.addEventListener('pointerdown', e => { aim(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) aim(e); });
addEventListener('keydown', e => {
 if (!G) return;
 const k = e.key.toLowerCase();
 if (k === 'arrowup' || k === 'w') { K.up = true; e.preventDefault(); }
 else if (k === 'arrowdown' || k === 's') { K.down = true; e.preventDefault(); }
 else if (/^[123]$/.test(k) && !G.paused) G.bee.ty = (+k - 1) / 3 + 1 / 6;
 else if (k === 'e') gqPow();
 else if (k === 'escape' || k === 'p') pause(!G.paused && $('#readyOv').hidden);
 else if ((k === 'enter' || k === ' ') && !$('#readyOv').hidden) { e.preventDefault(); go(); }
});
addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (k === 'arrowup' || k === 'w') K.up = false; if (k === 'arrowdown' || k === 's') K.down = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && G && !G.paused && $('#readyOv').hidden) pause(true); });
function idle() { clearTimeout(idleT); idleT = setTimeout(() => { const b = $('#buddy'); if (b && !$('#hub').hidden) { b.src = A('bee-rest'); $('#buddyT').textContent = 'Bee.AI está descansando… toca para despertarla.'; } }, 25000); }
function finalScr() {
 $('#finIn').innerHTML = `<img src="${A('trophy')}" alt="Trofeo" style="width:min(210px,46vw);filter:drop-shadow(0 0 40px rgba(255,194,26,.6));animation:float 3s ease-in-out infinite">
  <h1>¡Venciste a Nyx y restauraste el Panal!</h1>
  <p>Viajaste desde los mitos antiguos y Alan Turing hasta la IA de hoy, dominaste el machine learning en la Academia del Panal Oscuro y derrotaste a Nyx en Dark Hive con tu pensamiento crítico. Ya sabes cómo aprende una máquina, cómo usarla, cómo protegerte y cómo crear con ella de forma responsable.</p>
  <img class="skin" src="${A('bee-cheer')}" alt="" style="width:150px">
  <div class="tiles"><div class="tile"><b><img src="${A('star')}" alt="">${totStars()}/${TOTS}</b><span>estrellas</span></div><div class="tile"><b><img src="${A('key')}" alt="">${nCards()}/${TOTC}</b><span>cartas</span></div><div class="tile"><b><img src="${A('trophy')}" alt="">${Object.keys(S.ach).length}/${ACH.length}</b><span>logros</span></div></div>
  <div class="card" style="max-width:520px"><h3>Tu siguiente misión</h3><p>Sigue por las ${TOTS} estrellas y el rango Reina del Panal, y lleva lo aprendido a la práctica.</p><div class="eco" style="justify-content:center"><span>Panal Game AI</span>→<span>Panal Academy</span>→<span>Panal Labs</span></div></div>
  <div class="row" style="justify-content:center"><button class="btn" data-act="tab" data-t="map">Volver al mapa</button></div>`;
 show('final');
}

/* ================= Bienvenida (onboarding) ================= */
const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const ONB_SKINS = ['orig', 'gold', 'rose', 'lime', 'ice', 'fire'];
const ONB_LINES = [
 ['bee-wave', '¡Hola! Soy Bee.AI, la guardiana del conocimiento del Panal.'],
 ['bee-think', '¿Sabías que este universo funcionaba gracias a una inteligencia colectiva?'],
 ['bee-rest', 'Un día se apagó… y sus nueve planetas quedaron desconectados.'],
 ['bee-fly', 'Para restaurarlo viajaremos juntos: desde el origen de la inteligencia artificial hasta los agentes de hoy.'],
 ['bee-study', 'Pero antes… ¡cuéntame un poco sobre ti!']
];
let ob = {step: 'age', i: 0, d: '', m: '', y: '', skin: 'orig'}, obType = null, obVo = null;
function obVoice(i) {
 try { if (obVo) obVo.pause(); } catch (e) {}
 if (S.mute) return;
 obVo = new Audio(`assets/vo-onb-${i}.mp3`);
 const a = musCur && AUD[musCur];
 if (a) fadeTo(a, .08);
 obVo.addEventListener('ended', () => { if (musCur && AUD[musCur]) fadeTo(AUD[musCur], .34); });
 const pr = obVo.play(); if (pr && pr.catch) pr.catch(() => {});
}
function obStop() { clearInterval(obType); obType = null; try { if (obVo) obVo.pause(); } catch (e) {} if (musCur && AUD[musCur]) fadeTo(AUD[musCur], .34); }
function obTypeIn(txt) {
 const el = $('#obSay'); if (!el) return;
 clearInterval(obType); let n = 0; el.textContent = ''; el.dataset.full = txt;
 obType = setInterval(() => { n += 2; el.textContent = txt.slice(0, n); if (n >= txt.length) { clearInterval(obType); obType = null; } }, 28);
}
const hasSave = () => nMs() > 0 || S.xp > 0;
function backupCode() { return 'PANAL1.' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }
function importCode(code) {
 try {
  const raw = String(code || '').trim().replace(/^PANAL1\./, '');
  const s = JSON.parse(decodeURIComponent(escape(atob(raw))));
  if (!s || typeof s !== 'object' || typeof s.ms !== 'object') throw 0;
  const base = fresh();
  S = Object.assign(base, s); S.st = Object.assign(fresh().st, s.st || {}); S.boosts = Object.assign({heart: 0, shield: 0}, s.boosts || {}); S.own = Object.assign({orig: 1, none: 1}, s.own || {}); S.dl = Object.assign({i: -1, last: ''}, s.dl || {});
  S.onb = 1; S.seen = true; applySkin(); save(); return true;
 } catch (e) { return false; }
}
let obCarT = null;
function onb(step) {
 clearInterval(obCarT);
 if (step) ob.step = step;
 obStop();
 const B = $('#onbB'), logo = '<img class="ob-logo" src="assets/logo-game.webp" alt="Panal Game AI">';
 const back = to => `<button class="ob-back" data-act="onb" data-to="${to}" aria-label="Atrás">←</button>`;
 $('#onb').dataset.s = ob.step;
 const sk = id => cssF(skinOf(id).ops);
 switch (ob.step) {
  case 'age': {
   const yr = new Date().getFullYear();
   B.innerHTML = `${logo}<div class="ob-mid"><h2>Introduce tu fecha de nacimiento.</h2>
    <div class="dob"><label><span class="sr">Día</span><select id="dobD"><option value="">DÍA</option>${Array.from({length: 31}, (_, i) => `<option${+ob.d === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>
    <label><span class="sr">Mes</span><select id="dobM"><option value="">MES</option>${MONTHS.map((m, i) => `<option value="${i + 1}"${+ob.m === i + 1 ? ' selected' : ''}>${m}</option>`).join('')}</select></label>
    <label class="y"><span class="sr">Año</span><select id="dobY"><option value="">AÑO</option>${Array.from({length: 100}, (_, i) => yr - i).map(y => `<option${+ob.y === y ? ' selected' : ''}>${y}</option>`).join('')}</select></label></div>
    <button class="obtn" data-act="obAge">ENVIAR</button>
    <p class="ob-note">Solo la usamos para adaptar el juego a tu edad. Tu fecha no se guarda.</p></div>
    <button class="ob-link" data-act="obPriv">Privacidad</button>`;
   ['D', 'M', 'Y'].forEach(k => $('#dob' + k).addEventListener('change', e => { ob[k.toLowerCase()] = e.target.value; }));
   break;
  }
  case 'menu': {
   const orb = [3, 9, 14, 17, 20, 1].map((pi, k) => { const q = P[pi]; return `<i class="ob-orb o${k}" style="--l:${q.l};--b:${q.b};--d:${q.d};--g:${q.g}"></i>`; }).join('');
   const feats = [
    ['rocket', '21 planetas + 1 secreto', 'De la prehistoria de la IA y Alan Turing hasta el machine learning y el reino de Nyx.', ''],
    ['nyx', 'Duelos de voz contra Nyx', 'Pasa el quiz contra reloj y defiende tus respuestas hablando con la Reina del Panal Oscuro.', 'nyxf'],
    ['cards/eclipse', 'Desafíos dorados', 'Nubes doradas secretas, 6 cartas legendarias y 8 armaduras para Bee.AI.', 'goldf'],
    ['bolt', 'Arcade del Panal', 'Ajedrez de Turing, plataformas, disparos, carreras y peleas contra los rivales de Nyx.', ''],
    ['bee-study', '22 clases en video', 'Bee.AI te explica cada planeta antes de jugar. ¡La primera ya está lista!', '']
   ];
   B.innerHTML = `<div class="ob-sky" aria-hidden="true"><i class="st1"></i><i class="st2"></i><i class="st3"></i><b class="hx h1">⬢</b><b class="hx h2">⬢</b><b class="hx h3">⬢</b><b class="hx h4">⬢</b><img class="ob-flyby skin" src="${A('bee-fly')}" alt=""></div>
    <div class="ob-hero2"><div class="ob-ring" aria-hidden="true">${orb}</div><img class="ob-logo big" src="assets/logo-game.webp" alt="Panal Game AI"></div>
    <p class="ob-tag">Explora el universo de la inteligencia artificial</p>
    <div class="ob-cta"><button class="obtn go" data-act="onb" data-to="welcome"><span>▶</span> NUEVO JUGADOR</button>
    <button class="obtn gh" data-act="onb" data-to="restore">JUGADOR EXISTENTE</button>
    <button class="ob-trailer" data-act="vid" data-id="x-trailer"><span>▶</span> Ver el tráiler</button></div>
    <div class="ob-stats"><span><b>147</b>misiones</span><span><b>22</b>clases</span><span><b>6</b>cartas</span><span><b>5</b>juegos arcade</span></div>
    <div class="ob-car" id="obCar">${feats.map(([ic, t, d, c]) => `<article class="ob-feat ${c}"><img src="${ic.includes('/') ? `assets/${ic}.webp` : A(ic)}" alt=""><div><h3>${t}</h3><p>${d}</p></div></article>`).join('')}</div>
    <div class="ob-dots">${feats.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    <div class="ob-nyx"><img src="${A('nyx')}" alt="Nyx"><p>«¿Para qué aprender a pensar si puedo pensar por ti?»<small>Nyx, la Reina del Panal Oscuro</small></p></div>
    <div class="ob-class"><div class="ob-sticker"><img class="skin" src="${A('bee-study')}" alt=""><b>¡PRIMERA<br>CLASE!</b></div><div><p class="ob-big">¡Mira a Bee.AI explicar el origen de la IA!</p><button class="obtn sm" data-act="vid" data-id="v1">▶ VER EL VIDEO</button></div></div>
    <button class="ob-link" data-act="obPriv">Privacidad</button>`;
   const car = $('#obCar'), dots = $$('.ob-dots i');
   const sync = () => { const i = Math.round(car.scrollLeft / (car.scrollWidth / dots.length)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); };
   car.addEventListener('scroll', sync, {passive: true});
   let hold = 0; car.addEventListener('pointerdown', () => hold = Date.now());
   obCarT = setInterval(() => { if (!car.isConnected) { clearInterval(obCarT); return; } if (Date.now() - hold < 6000) return; const w = car.scrollWidth / dots.length, i = (Math.round(car.scrollLeft / w) + 1) % dots.length; car.scrollTo({left: i * w, behavior: 'smooth'}); }, 3800);
   break;
  }
  case 'restore':
   B.innerHTML = `${logo}<div class="ob-mid"><h2>Recupera tu progreso</h2>
    ${hasSave() ? `<div class="ob-card"><p>Encontramos una partida en este dispositivo:</p><p><b>${RANKS[rank()][1]}</b> · ${nMs()} misiones · ${totStars()} estrellas</p><button class="obtn" data-act="obDone">CONTINUAR ESTA PARTIDA</button></div>` : ''}
    ${gaOb()}<div class="ob-card"><p>¿Jugabas en otro dispositivo? Pega tu código de respaldo. Lo encuentras en <b>Perfil → Respaldo</b>.</p>
    <label class="sr" for="bkIn">Código de respaldo</label><textarea id="bkIn" rows="3" placeholder="PANAL1.…"></textarea>
    <button class="obtn" data-act="obImport">RESTAURAR</button></div></div>${back('menu')}`;
   setTimeout(gaMount, 0); break;
  case 'welcome':
   B.innerHTML = `<div class="ob-scene" aria-hidden="true">${P.slice(0, 5).map((p, i) => `<span class="pl${p.ring ? ' ring' : ''} ob-pl${i}" style="${plStyle(p)}"></span>`).join('')}<img class="skin ob-hero" src="${A('bee-cheer')}" alt=""><img class="ob-h1" src="${A('honey')}" alt=""><img class="ob-h2" src="${A('honey')}" alt=""><img class="ob-h3" src="${A('star')}" alt=""></div>
    <img class="ob-logo sm" src="assets/logo-game.webp" alt="Panal Game AI"><h1 class="ob-t">¡Te damos la bienvenida!</h1><p class="ob-p">¡Tu aventura en Panal Game AI está a punto de comenzar!</p>
    <div class="ob-bottom"><button class="ob-link2" data-act="onb" data-to="restore">¿Tienes un código de respaldo?</button><button class="obtn" data-act="onb" data-to="privacy">CONTINUAR</button></div>${back('menu')}`;
   break;
  case 'privacy':
   B.innerHTML = `<div class="ob-white"><p>Panal Game AI guarda tu progreso <b>en este dispositivo</b>. No necesitas cuenta para jugar. Si apareces en el ranking, envías una opinión o entras con Google, guardamos solo lo necesario para eso.</p>
    <button class="obtn" data-act="onb" data-to="mentor">DE ACUERDO</button><button class="ob-link2 dk" data-act="obPriv">POLÍTICA DE PRIVACIDAD</button></div>`;
   break;
  case 'mentor': case 'final': {
   const fin = ob.step === 'final', L = fin ? ['bee-cheer', `¡Encantada de conocerte, ${S.name || 'piloto'}! Nuestra primera parada es Origen, la prehistoria de la inteligencia artificial. ¡Despeguemos!`] : ONB_LINES[ob.i];
   B.innerHTML = `<div class="ob-spot" aria-hidden="true"></div><div class="ob-stage" data-act="${fin ? 'noop' : 'obNext'}"><img class="skin ob-mentor" src="${A(L[0])}" alt="Bee.AI"><div class="ob-bubble"><p id="obSay" aria-live="polite"></p>${fin ? '' : `<span class="ob-tap">Toca para continuar ▸</span>`}</div></div>
    ${fin ? '<div class="ob-bottom"><button class="obtn" data-act="vid" data-id="v1">VER LA PRIMERA CLASE</button><button class="obtn gh" data-act="obDone">IR AL MAPA</button></div>' : `<button class="ob-skip" data-act="onb" data-to="look">Saltar</button>`}`;
   obTypeIn(L[1]); obVoice(fin ? 5 : ob.i);
   break;
  }
  case 'look':
   B.innerHTML = `<div class="ob-mid up"><h2 class="ob-h">ELIGE TU ABEJA</h2><p class="ob-sub">Puedes cambiarla más adelante en la Tienda.</p>
    <div class="ob-grid">${ONB_SKINS.map(id => `<button class="ob-av" data-act="obSkin" data-id="${id}" aria-label="${skinOf(id).n}"><img src="${A('bee-wave')}" alt="" style="filter:${sk(id)}"><span>${skinOf(id).n}</span></button>`).join('')}</div></div>`;
   break;
  case 'lookOk':
   B.innerHTML = `<div class="ob-mid up"><h2 class="ob-h">¿ASÍ TE GUSTA?</h2><img class="ob-pick" src="${A('bee-cheer')}" alt="${skinOf(ob.skin).n}" style="filter:${sk(ob.skin)}"><p class="ob-sub">${skinOf(ob.skin).n}</p>
    <button class="obtn" data-act="onb" data-to="name">¡SÍ, ME ENCANTA!</button><button class="obtn gh" data-act="onb" data-to="look">ELEGIR OTRA</button></div>`;
   break;
  case 'name':
   B.innerHTML = `<div class="ob-mid up"><img class="ob-pick sm" src="${A('bee-wave')}" alt="" style="filter:${sk(ob.skin)}"><h2 class="ob-h">¿CÓMO TE LLAMAMOS?</h2><p class="ob-sub">Bee.AI usará este nombre en el juego. Solo se guarda en este dispositivo.</p>
    <form id="obNameF" class="ob-form"><label class="sr" for="obName">Tu nombre de piloto</label><input id="obName" maxlength="16" autocomplete="nickname" placeholder="Tu nombre de piloto" value="${esc(S.name || '')}"><button class="obtn" type="submit">LISTO</button></form></div>${back('look')}`;
   $('#obNameF').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#obName').value.trim().replace(/\s+/g, ' ');
    if (!/^[\p{L}\p{N} ._-]{2,16}$/u.test(n)) { toast('Usa de 2 a 16 letras o números.'); return; }
    S.name = n; save(); onb('final');
   });
   break;
 }
 show('onb');
}
function onbDone() {
 S.onb = 1; S.seen = true;
 if (ob.skin && ONB_SKINS.includes(ob.skin) && ob.step === 'final') { S.own[ob.skin] = 1; S.skin = ob.skin; applySkin(); }
 save(); hub('map');
}
function privModal() {
 modal(`<h2>Privacidad</h2><div style="text-align:start;display:grid;gap:10px;max-width:520px">
  <p><b>Qué guardamos:</b> tu progreso del juego (misiones, estrellas, miel, logros, apariencia, nombre de piloto y tus notas de la Biblioteca).</p>
  <p><b>Dónde:</b> en el almacenamiento de este navegador o app.</p>
  <p><b>Ranking (opcional):</b> si eliges aparecer, se comparten tu nombre de piloto, tu apariencia y tus puntos. Puedes quitarte en la pestaña Ranking.</p>
  <p><b>Opiniones (opcional):</b> lo que escribes en el cuadro de opiniones lo lee solo el equipo de Panal Game AI, junto con tu nivel y planeta.</p>
  <p><b>Cuenta de Google (opcional):</b> solo en juego.panallabs.com.mx. Guardamos un identificador de tu cuenta, tu correo (que no se publica) y una copia de tu partida para que la recuperes en otro dispositivo. Al cerrar sesión, la copia local sigue en tu dispositivo.</p>
  <p><b>Avisos:</b> los recordatorios se programan en tu dispositivo; puedes apagarlos en la campana.</p>
  <p><b>Tu fecha de nacimiento</b> solo se usa para calcular tu rango de edad; la fecha en sí no se guarda.</p>
  <p><b>Enlaces externos:</b> las investigaciones de la Biblioteca abren sitios de otras organizaciones, con sus propias políticas.</p>
  <p><b>Borrar:</b> en Perfil → Reiniciar progreso borras lo de este dispositivo. Para borrar tu cuenta y tu partida en la nube, escríbenos desde la página de privacidad.</p>
  <p><a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad completa</a></p></div><button class="btn" data-act="close">Entendido</button>`);
}

document.addEventListener('click', e => {
 const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
 const a = b.dataset.act, k = +b.dataset.k;
 if (a !== 'reset' && $('#resetB')) $('#resetB').dataset.arm = '';
 unlockAudio();
 if (a === 'tab' || a === 'planet') SFX.whoosh(); else if (!['go', 'buy', 'claim', 'openchest', 'say', 'mute'].includes(a)) SFX.click();
 switch (a) {
  case 'play': if (S.onb) hub('map'); else onb('age'); break;
  case 'onbStart': ob = {step: 'age', i: 0, d: '', m: '', y: '', skin: S.skin || 'orig'}; onb('age'); break;
  case 'onb': onb(b.dataset.to); break;
  case 'obPriv': privModal(); break;
  case 'obAge': {
   const d = +ob.d, m = +ob.m, y = +ob.y;
   if (!d || !m || !y) { toast('Elige día, mes y año.'); break; }
   const bd = new Date(y, m - 1, d), now = new Date();
   if (bd.getMonth() !== m - 1 || bd > now) { toast('Revisa la fecha: no parece válida.'); break; }
   let age = now.getFullYear() - y; if (now < new Date(now.getFullYear(), m - 1, d)) age--;
   if (age < 4) { toast('Revisa la fecha: no parece válida.'); break; }
   S.ageG = age < 13 ? 'kid' : age < 18 ? 'teen' : 'adult'; save(); onb('menu'); break;
  }
  case 'obNext': if (obType) { clearInterval(obType); obType = null; $('#obSay').textContent = $('#obSay').dataset.full; break; } if (ob.i < ONB_LINES.length - 1) { ob.i++; onb('mentor'); } else onb('look'); break;
  case 'obSkin': ob.skin = b.dataset.id; onb('lookOk'); break;
  case 'obDone': onbDone(); break;
  case 'obImport': if (importCode($('#bkIn').value)) { toast('¡Progreso restaurado!', 'trophy'); hub('map'); } else toast('Ese código no es válido. Cópialo completo desde Perfil → Respaldo.'); break;
  case 'bkCopy': {
   const code = backupCode(), box = $('#bkOut'); if (box) { box.hidden = false; box.value = code; box.select(); }
   try { navigator.clipboard.writeText(code).then(() => toast('Código copiado. Guárdalo en un lugar seguro.', 'key'), () => toast('Selecciona el código y cópialo.')); } catch (er) { toast('Selecciona el código y cópialo.'); }
   break;
  }
  case 'story': story(0); break;
  case 'snext': storyI < STORY.length - 1 ? story(storyI + 1) : hub('map'); break;
  case 'sskip': hub('map'); break;
  case 'tab': if (b.dataset.t !== 'lib') libView = null; stopAct(); stopAct = () => {}; if (G) { cancelAnimationFrame(G.raf); G = null; } hub(b.dataset.t); break;
  case 'shoptab': shopTab = b.dataset.t; tabShop(); break;
  case 'planet': planet(k); break;
  case 'go-m': launch(k, +b.dataset.m); break;
  case 'retry': if (cur.gq) { hub('armory'); break; } cur.daily ? quiz(0, true) : launch(cur.p, cur.m); break;
  case 'leave': stopAct(); stopAct = () => {}; if (G) { cancelAnimationFrame(G.raf); G = null; } cur?.daily || cur?.gq ? hub('map') : planet(cur.p); break;
  case 'go': go(); break;
  case 'pause': pause(true); break;
  case 'resume': pause(false); break;
  case 'final': finalScr(); break;
  case 'daily': dailyModal(); break;
  case 'claim': claimDaily(); break;
  case 'bp': bpOpen(); break;
  case 'gacloud': case 'galocal': case 'gaout': case 'gasave': gaAct(a); break;
  case 'fbrate': case 'fbchip': case 'fbskip': case 'fbsend': case 'fbmine': case 'fbadmin': fbAct(a, b); break;
  case 'nt': case 'ntset': case 'ntread': case 'ntyes': case 'nton': case 'ntty': case 'nttest': case 'ntgo': ntAct(a, b); break;
  case 'bpclose': bpClose(); break;
  case 'bpshop': bpClose(); hub('shop'); break;
  case 'bptrain': case 'bpevo': case 'bpatk': case 'bpfav': case 'bpnick': bpAct(a); break;
  case 'close': $$('#modal video').forEach(v => v.pause()); vidOn = false; music(); closeModal(); if (!$('#hub').hidden) hub(); break;
  case 'openchest': openChest(); break;
  case 'dchal': if (S.dc !== day()) quiz(0, true); break;
  case 'buy': {
   const t = b.dataset.t, id = b.dataset.id, it = SHOPC[t] ? SHOPC[t].list().find(s => s.id === id) : BOOSTS.find(s => s.id === id);
   if (!it || it.pro || it.lock || !it.price || S.honey < it.price) break;
   S.honey -= it.price; SFX.coin();
   if (SHOPC[t]) { S.own[SHOPC[t].key(id)] = 1; if (t === 'skin') { S.skin = id; S.st.skinCh++; applySkin(); } else if (t === 'trail') S.trail = id; else S[t] = id; }
   else S.boosts[id] = (S.boosts[id] | 0) + 1;
   toast(`Compraste: ${it.n}`, 'honey'); checkAch(); save(); rkPush(); hub(); break;
  }
  case 'equip': { const t = b.dataset.t, id = b.dataset.id; if (t === 'skin') { S.skin = id; S.st.skinCh++; applySkin(); } else if (t === 'trail') S.trail = id; else if (t === 'acc') S.acc = id; else if (t === 'title') S.title = id; else if (t === 'frame') S.frame = id; checkAch(); save(); rkPush(); hub(); break; }
  case 'pro': proModal(b.dataset.t, b.dataset.id); break;
  case 'adok': S.honey += 5; save(); closeModal(); toast('+5 de miel. ¡Gracias!', 'honey'); if (!$('#hub').hidden) hub(); break;
  case 'cls': clsGame(+b.dataset.k); break;
 case 'arc': stopAct(); stopAct = () => {}; arcGame(k, b.dataset.id); break;
 case 'gq': gqModal(); break;
 case 'gqgo': gqStart(); break;
 case 'gceq': gceq(b.dataset.id, !!b.dataset.m); break;
 case 'gqpick': gqPick(); break;
 case 'gcdone': $('#modal').hidden = true; if (!$('#planet').hidden && cur && cur.p != null) planet(cur.p); break;
 case 'pow': gqPow(); break;
 case 'aurgo': $('#modal').hidden = true; try { gqVo && gqVo.pause(); } catch (e) {} stopAct(); stopAct = () => {}; planet(NP); break;
 case 'aurs': aurStory(k); break;
 case 'aurst': aurStory(0); break;
  case 'mute': S.mute = !S.mute; save(); hub(); break;
  case 'mus': S.musOff = !S.musOff; save(); music(); if ($('#hub').hidden) break; hub(); break;
  case 'say': speak(b.closest('.saybox')?.querySelector('.say-src')?.textContent || '', b); break;
  case 'vid': videoModal(b.dataset.id); break;
  case 'read': libView = b.dataset.id; tab = 'lib'; hub('lib'); break;
  case 'libback': libView = null; hub('lib'); break;
  case 'markread': libReward(b.dataset.id); break;
  case 'libdel': { const x = S.lib[k]; if (!x) break; if (x.arm) { S.lib.splice(k, 1); toast('Borrado de tu biblioteca'); } else { S.lib.forEach(y => delete y.arm); x.arm = 1; } save(); hub('lib'); break; }
  case 'wake': b.src = A('bee-wave'); $('#buddyT').textContent = '¡Aquí estoy! ¿Seguimos la misión?'; idle(); break;
  case 'reset':
   if (b.dataset.arm !== '1') { b.dataset.arm = '1'; b.textContent = 'Toca otra vez para borrar todo'; }
   else { S = fresh(); S.seen = true; applySkin(); save(); hub('map'); toast('Progreso reiniciado.'); }
   break;
 }
});
addEventListener('keydown', unlockAudio, {once: true});
document.addEventListener('pointerdown', () => { unlockAudio(); if (!$('#hub').hidden) idle(); });

/* ================= Inicio ================= */
$('#stars').innerHTML = Array.from({length: 70}, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;opacity:${rnd(.3, 1).toFixed(2)};animation-delay:${rnd(0, 3).toFixed(2)}s"></i>`).join('');
function start(d) {
 const base = fresh(), s = (d && d.S) || load() || {};
 S = Object.assign(base, s); S.st = Object.assign(fresh().st, s.st || {}); S.boosts = Object.assign({heart: 0, shield: 0}, s.boosts || {}); S.own = Object.assign({orig: 1, none: 1}, s.own || {}); S.dl = Object.assign({i: -1, last: ''}, s.dl || {});
 if (S.seen && !S.onb) S.onb = 1;
 H?.snapshot(() => ({S}));
 applySkin();
 $('#playBtn').textContent = S.onb ? 'Continuar aventura' : 'Jugar';
 $('#playBtn').disabled = true;
 preload(() => { $('#playBtn').disabled = false; });
}
H?.ready ? H.ready(start) : start(H?.data ?? {});
}
