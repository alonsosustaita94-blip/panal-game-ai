(() => {
 window.PGAMES = window.PGAMES || {};
 window.PGAMES['race'] = function (api) {
  'use strict';
  const P = api.planet || {};
  const COL = {
   l: P.l || '#d7ffd9', b: P.b || '#2fa86a', d: P.d || '#0e3326', acc: P.acc || '#5cff9d',
   g: P.g || 'rgba(47,168,106,.55)', sky0: (P.sky && P.sky[0]) || '#04140e', sky1: (P.sky && P.sky[1]) || '#0d3324',
   gr: P.gr || '#13563a', gr2: P.gr2 || '#0a3022'
  };
  const SFX = api.sfx || {};
  const sfx = (n) => { try { SFX[n] && SFX[n](); } catch (e) {} };
  const DIFF = Math.max(0, Math.min(5, +api.diff || 0));
  const GATECOL = ['#3fd8ff', '#ffc531', '#ff5cc8'];
  const LETTERS = ['A', 'B', 'C'];

  // ---------- images ----------
  const IMG = {};
  ['bee-fly', 'honey', 'bolt'].forEach(n => { const im = new Image(); im.src = api.img(n); IMG[n] = im; });
  const imgOk = (im) => im && im.complete && im.naturalWidth > 0;

  // ---------- helpers ----------
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeIn = (a, b, t) => a + (b - a) * t * t;
  const easeInOut = (a, b, t) => a + (b - a) * (-Math.cos(t * Math.PI) / 2 + 0.5);
  function hexToRgb(h) {
   h = String(h).trim();
   if (h[0] === '#') {
    if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    const n = parseInt(h.slice(1, 7), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
   }
   const m = h.match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2]] : [0, 0, 0];
  }
  function mix(a, b, t) {
   const A = hexToRgb(a), B = hexToRgb(b);
   return 'rgb(' + Math.round(lerp(A[0], B[0], t)) + ',' + Math.round(lerp(A[1], B[1], t)) + ',' + Math.round(lerp(A[2], B[2], t)) + ')';
  }
  function rgba(c, a) { const A = hexToRgb(c); return 'rgba(' + A[0] + ',' + A[1] + ',' + A[2] + ',' + a + ')'; }

  // ---------- DOM ----------
  const root = api.root;
  const wrap = document.createElement('div');
  wrap.className = 'arc-race';
  const style = document.createElement('style');
  style.textContent = `
.arc-race{position:relative;width:100%;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff}
.arc-race .ar-stage{position:relative;width:100%;overflow:hidden;border-radius:14px;background:${COL.sky0};touch-action:none}
.arc-race canvas{display:block;width:100%;height:100%;touch-action:none}
.arc-race .ar-hud{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:6px;align-items:flex-start;justify-content:space-between;pointer-events:none;z-index:3}
.arc-race .ar-chip{background:rgba(10,8,20,.62);border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:5px 10px;font-weight:700;font-size:15px;line-height:1.15;backdrop-filter:blur(3px);white-space:nowrap}
.arc-race .ar-chip small{font-size:11px;opacity:.75;font-weight:600;display:block;letter-spacing:.02em}
.arc-race .ar-pos b{font-size:26px;color:#ffc531}
.arc-race .ar-pos span{font-size:14px;opacity:.8}
.arc-race .ar-honey{display:flex;align-items:center;gap:5px;font-size:18px}
.arc-race .ar-honey img{width:20px;height:22px}
.arc-race .ar-auto{pointer-events:auto;cursor:pointer;font-size:12px;min-height:34px;color:#fff;font-family:inherit}
.arc-race .ar-auto.off{opacity:.6}
.arc-race .ar-hudl,.arc-race .ar-hudr{display:flex;gap:6px;align-items:flex-start}
.arc-race .ar-q{position:absolute;left:50%;transform:translateX(-50%);top:64px;width:min(94%,760px);z-index:4;pointer-events:none;
 background:rgba(14,8,30,.86);border:2px solid ${COL.acc};box-shadow:0 0 18px ${COL.g};border-radius:14px;padding:9px 13px;display:none}
.arc-race .ar-q.show{display:block;animation:arqIn .25s ease-out}
@keyframes arqIn{from{opacity:0;transform:translate(-50%,-10px)}to{opacity:1;transform:translate(-50%,0)}}
.arc-race .ar-q .qh{font-size:12px;font-weight:800;color:${COL.acc};letter-spacing:.06em;text-transform:uppercase;margin-bottom:3px}
.arc-race .ar-q .qt{font-size:18px;font-weight:700;line-height:1.25;margin-bottom:7px}
.arc-race .ar-q .qo{display:flex;flex-wrap:wrap;gap:6px}
.arc-race .ar-q .op{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.08);border-radius:9px;padding:4px 9px 4px 4px;font-size:16px;font-weight:600;flex:1 1 auto}
.arc-race .ar-q .op i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:7px;color:#140a22;font-weight:900;flex:none}
.arc-race .ar-q.ok{border-color:#5cff9d;box-shadow:0 0 22px rgba(92,255,157,.6)}
.arc-race .ar-q.bad{border-color:#ff5c7a;box-shadow:0 0 22px rgba(255,92,122,.6)}
.arc-race .ar-q .res{font-size:20px;font-weight:900;margin-bottom:3px}
.arc-race .ar-q .why{font-size:16px;line-height:1.3;opacity:.95}
.arc-race .ar-q .bar{height:4px;border-radius:3px;background:${COL.acc};margin-top:7px;transform-origin:left}
.arc-race .ar-big{position:absolute;left:0;right:0;top:38%;text-align:center;font-size:84px;font-weight:900;z-index:5;pointer-events:none;
 color:#ffc531;text-shadow:0 0 18px rgba(255,197,49,.8),0 4px 0 #6b3d00;display:none}
.arc-race .ar-big.show{display:block;animation:arBig .7s ease-out}
@keyframes arBig{from{transform:scale(1.8);opacity:0}to{transform:scale(1);opacity:1}}
.arc-race .ar-toast{position:absolute;left:50%;top:44%;transform:translateX(-50%);font-size:22px;font-weight:900;z-index:5;pointer-events:none;color:#fff;text-shadow:0 2px 6px #000;opacity:0;transition:opacity .2s}
.arc-race .ar-ctrl{position:absolute;left:0;right:0;bottom:8px;display:flex;align-items:flex-end;justify-content:space-between;padding:0 8px;z-index:3;pointer-events:none}
.arc-race .ar-btn{pointer-events:auto;touch-action:none;border:2px solid rgba(255,255,255,.35);background:rgba(10,8,20,.45);color:#fff;border-radius:18px;font-size:34px;font-weight:900;
 width:84px;height:84px;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:inherit}
.arc-race .ar-btn.on{background:rgba(255,197,49,.45);border-color:#ffc531}
.arc-race .ar-steer{display:none}
@media (pointer:coarse){.arc-race .ar-steer{display:flex}}
.arc-race .ar-col{display:flex;flex-direction:column;align-items:flex-start;gap:8px;pointer-events:none}
.arc-race .ar-colr{align-items:flex-end}
.arc-race .ar-speed{background:rgba(10,8,20,.62);border-radius:10px;padding:3px 10px;font-weight:800;font-size:15px;display:flex;align-items:center;gap:7px}
.arc-race .ar-gauge{width:38px;height:20px;border-radius:38px 38px 0 0;background:conic-gradient(from -90deg at 50% 100%,#ffc531 0deg,#ffc531 var(--a,0deg),rgba(255,255,255,.15) var(--a,0deg),rgba(255,255,255,.15) 180deg,transparent 180deg);position:relative}
.arc-race .ar-gauge:after{content:"";position:absolute;left:8px;right:8px;bottom:0;height:12px;border-radius:12px 12px 0 0;background:rgba(10,8,20,.9)}
.arc-race .ar-turbo{pointer-events:auto;touch-action:none;min-width:130px;height:58px;border-radius:16px;border:2px solid rgba(255,255,255,.3);background:rgba(10,8,20,.6);color:#fff;
 font-weight:900;font-size:16px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-family:inherit;-webkit-tap-highlight-color:transparent}
.arc-race .ar-turbo.ready{border-color:#3fd8ff;box-shadow:0 0 14px rgba(63,216,255,.7);background:rgba(20,60,90,.7)}
.arc-race .ar-cells{display:flex;gap:4px}
.arc-race .ar-cells span{width:30px;height:8px;border-radius:4px;background:rgba(255,255,255,.18);overflow:hidden;position:relative}
.arc-race .ar-cells span b{position:absolute;left:0;top:0;bottom:0;background:#3fd8ff;width:0}
.arc-race .ar-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:8;background:rgba(6,4,14,.55);backdrop-filter:blur(2px)}
.arc-race .ar-card .in{background:rgba(18,10,36,.95);border:2px solid ${COL.acc};border-radius:18px;padding:18px 20px;max-width:460px;width:88%;text-align:center;box-shadow:0 0 26px ${COL.g}}
.arc-race .ar-card h2{margin:4px 0 8px;font-size:26px;color:#ffc531}
.arc-race .ar-card p{margin:6px 0;font-size:15px;line-height:1.4;opacity:.95}
.arc-race .ar-card img{width:110px;height:auto}
.arc-race .ar-card button{margin-top:12px;font-size:20px;font-weight:900;padding:12px 30px;min-height:52px;border-radius:14px;border:none;cursor:pointer;background:#ffc531;color:#2a1500;font-family:inherit;box-shadow:0 4px 0 #a06c00}
.arc-race .ar-card kbd{background:rgba(255,255,255,.15);border-radius:5px;padding:1px 5px;font-family:inherit;font-weight:700}
@media (max-width:560px){
 .arc-race .ar-q{top:58px;padding:7px 10px}
 .arc-race .ar-q .qt{font-size:16px}
 .arc-race .ar-q .op{font-size:15px}
 .arc-race .ar-chip{font-size:13px;padding:4px 8px}
 .arc-race .ar-pos b{font-size:22px}
 .arc-race .ar-btn{width:76px;height:76px}
 .arc-race .ar-turbo{min-width:104px;height:54px;font-size:15px}
 .arc-race .ar-cells span{width:24px}
 .arc-race .ar-big{font-size:64px}
}`;
  wrap.innerHTML = `
<div class="ar-stage">
 <canvas></canvas>
 <div class="ar-hud">
  <div class="ar-hudl">
   <div class="ar-chip ar-pos"><small>Posición</small><b>6º</b><span>/6</span></div>
   <div class="ar-chip ar-lap"><small>Vuelta</small><span class="lv">1/3</span></div>
  </div>
  <div class="ar-hudr">
   <button class="ar-chip ar-auto" type="button">Acelerar: auto</button>
   <div class="ar-chip ar-honey"><img alt="" src="${api.img('honey')}"><span>0</span></div>
  </div>
 </div>
 <div class="ar-q"></div>
 <div class="ar-big"></div>
 <div class="ar-toast"></div>
 <div class="ar-ctrl">
  <div class="ar-col">
   <div class="ar-speed"><div class="ar-gauge"></div><span class="sv">0</span><small>km/h</small></div>
   <button class="ar-btn ar-steer ar-left" type="button" aria-label="Izquierda">◀</button>
  </div>
  <div class="ar-col ar-colr">
   <button class="ar-turbo" type="button"><span class="tl">Turbo</span><div class="ar-cells"><span><b></b></span><span><b></b></span><span><b></b></span></div></button>
   <button class="ar-btn ar-steer ar-right" type="button" aria-label="Derecha">▶</button>
  </div>
 </div>
 <div class="ar-card"><div class="in">
  <img alt="" src="${api.img('bee-fly')}" style="filter:${api.skin || 'none'}">
  <h2>Gran Premio del Panal</h2>
  <p>Conduce el kart de Bee.AI contra 5 agentes de Nyx. Tres vueltas: ¡llega entre los <b>3 primeros</b>!</p>
  <p><kbd>←</kbd><kbd>→</kbd> o <kbd>A</kbd><kbd>D</kbd> giras (acelera solo), <kbd>↓</kbd> frenas, <kbd>Espacio</kbd> turbo. En el celular toca ◀ ▶ y Turbo.</p>
  <p>En las <b>Puertas del conocimiento</b> cruza por el carril de la respuesta correcta.</p>
  <button type="button" class="go">¡Jugar!</button>
 </div></div>
</div>`;
  wrap.prepend(style);
  root.appendChild(wrap);

  const $ = (s) => wrap.querySelector(s);
  const stage = $('.ar-stage'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const elPos = $('.ar-pos b'), elLap = $('.ar-lap .lv'), elHoney = $('.ar-honey span');
  const elQ = $('.ar-q'), elBig = $('.ar-big'), elToast = $('.ar-toast');
  const elSpeed = $('.sv'), elGauge = $('.ar-gauge'), elTurbo = $('.ar-turbo'), elCells = wrap.querySelectorAll('.ar-cells b');
  const elCard = $('.ar-card'), elAuto = $('.ar-auto');

  // ---------- sizing ----------
  let W = 800, H = 450, dpr = 1, kx = 400, ky = 225, horizonY = 225;
  function resize() {
   const w = Math.max(280, stage.clientWidth || root.clientWidth || 800);
   const vh = window.innerHeight || 800;
   let h = w < 600 ? w * 1.3 : w * 9 / 16;
   h = Math.min(h, vh * 0.7);
   h = Math.max(h, 240);
   W = w; H = Math.round(h);
   stage.style.height = H + 'px';
   dpr = Math.min(2, window.devicePixelRatio || 1);
   canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
   horizonY = H * (W < 600 ? 0.47 : 0.5);
   ky = H - horizonY;
   kx = Math.max(W / 2, H * 0.42);
  }

  // ---------- track ----------
  const segL = 200, roadW = 2000, rumbleLen = 3, lanes = 3;
  const camH = 1000, camDepth = 1 / Math.tan((100 / 2) * Math.PI / 180);
  const playerZ = camH * camDepth;
  const drawDist = 210;
  const segs = [];
  const gateSegs = [];
  function lastY() { return segs.length ? segs[segs.length - 1].p2.world.y : 0; }
  function addSeg(curve, y) {
   const n = segs.length;
   segs.push({
    i: n, curve, sprites: [], cars: [], dark: Math.floor(n / rumbleLen) % 2 === 1,
    p1: { world: { y: lastY(), z: n * segL }, camera: {}, screen: {} },
    p2: { world: { y: y, z: (n + 1) * segL }, camera: {}, screen: {} }, clip: 0, vis: false
   });
  }
  function addRoad(enter, hold, leave, curve, hill) {
   const sy = lastY(), ey = sy + hill * segL, tot = enter + hold + leave;
   for (let n = 0; n < enter; n++) addSeg(easeIn(0, curve, n / enter), easeInOut(sy, ey, n / tot));
   for (let n = 0; n < hold; n++) addSeg(curve, easeInOut(sy, ey, (enter + n) / tot));
   for (let n = 0; n < leave; n++) addSeg(easeInOut(curve, 0, n / leave), easeInOut(sy, ey, (enter + hold + n) / tot));
  }
  function addGateStraight(len, hill) { gateSegs.push(segs.length + Math.round(len * 0.8)); addRoad(10, len - 20, 10, 0, hill || 0); }
  // Track layout
  addRoad(10, 70, 10, 0, 0);
  addRoad(25, 40, 25, 0, 12);
  addRoad(40, 50, 40, 3, 0);
  addRoad(25, 30, 25, 0, -10);
  addGateStraight(150, 6);
  addRoad(30, 40, 30, -3, 10);
  addRoad(20, 25, 20, 2.5, -8);
  addRoad(20, 25, 20, -2.5, 0);
  addRoad(40, 60, 40, 3.5, 16);
  addGateStraight(150, -14);
  addRoad(30, 60, 30, -4, 0);
  addRoad(25, 30, 25, 0, 14);
  addRoad(25, 40, 25, 2.5, -6);
  addRoad(20, 20, 20, -2, 0);
  addGateStraight(150, 0);
  addRoad(40, 60, 40, 3, -10);
  addRoad(30, 40, 30, -2, 0);
  { const y = lastY(); addRoad(40, 40, 40, 1.5, -y / segL); }
  addRoad(10, 30, 10, 0, 0);
  const N = segs.length, trackLen = N * segL;
  const maxSpeed = trackLen / 36; // ~40 s per lap at a good pace
  const accel = maxSpeed / 4.5, brake = -maxSpeed, decel = -maxSpeed / 5, offDecel = -maxSpeed / 1.6, offLimit = maxSpeed / 3.2;
  const centrifugal = 0.24;

  // gate zones
  gateSegs.forEach((gs, gi) => {
   for (let k = gs - 70; k <= gs; k++) segs[k].gate = gi;
   segs[gs].arch = gi;
  });
  // decorations
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const decoTypes = ['tower', 'crystal', 'pylon', 'tower', 'crystal'];
  for (let n = 12; n < N; n += 6 + Math.floor(rnd() * 5)) {
   const side = rnd() < 0.5 ? -1 : 1;
   const t = decoTypes[Math.floor(rnd() * decoTypes.length)];
   segs[n].sprites.push({ t, off: side * (1.35 + rnd() * 1.6), s: 0.8 + rnd() * 0.6 });
   if (rnd() < 0.45) segs[n].sprites.push({ t: decoTypes[Math.floor(rnd() * decoTypes.length)], off: -side * (1.4 + rnd() * 2), s: 0.7 + rnd() * 0.6 });
  }
  for (let n = 40; n < N; n += 260) segs[n].sprites.push({ t: 'sign', off: (n / 260) % 2 ? 1.6 : -1.6, s: 1 });
  // honey pickups
  const honeyGroups = [120, 300, 520, 780, 980, 1240, 1450, 1700];
  honeyGroups.forEach((st, gi) => {
   if (st + 30 >= N) return;
   const off0 = [-0.55, 0.5, 0, -0.3, 0.6, -0.6, 0.3, 0][gi % 8];
   for (let k = 0; k < 5; k++) {
    const s = segs[st + k * 5];
    if (s.gate !== undefined) continue;
    s.sprites.push({ t: 'honey', off: clamp(off0 + Math.sin(k * 0.9) * 0.25, -0.8, 0.8), taken: -1 });
   }
  });

  // ---------- state ----------
  const LAPS = 3;
  let state = 'intro'; // intro, count, race, done
  let paused = false, ended = false, stopped = false;
  let raf = 0, last = 0, countT = 0, doneT = 0;
  const player = { dist: 0, x: 0, speed: 0, spin: 0, bump: 0, turbo: 0, meter: 0, steer: 0 };
  let position = 0; // camera z
  let honey = 0, right = 0, asked = 0, place = 6, finalPlace = 6;
  let bgOff = 0, bgOff2 = 0, playerY = 0, shake = 0, autoAcc = true;
  const keys = { left: false, right: false, up: false, down: false };
  const touch = { left: false, right: false };

  const RIVAL_COLORS = [['#6b2bb0', '#ff3fd0'], ['#4a1f8f', '#c13fff'], ['#7a1f8a', '#ff4fa0'], ['#3c1a78', '#9b5cff'], ['#5e1460', '#ff3f8a']];
  const rivals = [];
  const grid = [[3, -0.45], [3, 0.45], [6, -0.45], [6, 0.45], [9, 0]];
  const baseF = [0.92, 0.89, 0.86, 0.83, 0.8];
  for (let k = 0; k < 5; k++) {
   rivals.push({
    start: playerZ + grid[k][0] * segL * 2.2, dist: 0, x: grid[k][1], speed: 0,
    f: (baseF[k] + DIFF * 0.01), bias: (k % 2 ? 0.25 : -0.25) * (k / 4 + 0.4), col: RIVAL_COLORS[k], phase: k * 1.7
   });
  }
  // Rivals get a small grid head-start; place them ahead: reorder so the fastest starts in front
  rivals.sort((a, b) => b.start - a.start);

  // question gate events
  const QS = (api.qs && api.qs.length) ? api.qs : [{ t: '¿La IA aprende de datos?', o: ['Verdadero', 'Falso'], a: 0, why: 'La IA aprende patrones a partir de datos.' }];
  const events = [];
  let qi = 0;
  for (let lap = 0; lap < LAPS; lap++) {
   gateSegs.forEach((gs, gi) => {
    events.push({ d: lap * trackLen + gs * segL - playerZ, gi, q: QS[qi++ % QS.length], shown: false, done: false });
   });
  }
  let evIdx = 0;
  let resultT = 0;
  function gateLanes(gi) {
   for (let i = evIdx; i < events.length; i++) if (events[i].gi === gi) return Math.min(3, events[i].q.o.length);
   return 0;
  }
  function laneCenters(n) { return n === 2 ? [-0.5, 0.5] : [-2 / 3, 0, 2 / 3]; }
  function laneOf(x, n) { return n === 2 ? (x < 0 ? 0 : 1) : (x < -1 / 3 ? 0 : x < 1 / 3 ? 1 : 2); }

  // ---------- HUD ----------
  function showQuestion(ev) {
   const q = ev.q, n = Math.min(3, q.o.length);
   let ops = '';
   for (let i = 0; i < n; i++) ops += `<div class="op"><i style="background:${GATECOL[i]}">${LETTERS[i]}</i><span>${q.o[i]}</span></div>`;
   elQ.className = 'ar-q show';
   elQ.innerHTML = `<div class="qh">⬡ Puerta del conocimiento · cruza por tu respuesta</div><div class="qt">${q.t}</div><div class="qo">${ops}</div>`;
   sfx('whoosh');
  }
  function showResult(ok, ev) {
   const q = ev.q;
   const cor = `${LETTERS[q.a] || ''}) ${q.o[q.a] || ''}`;
   elQ.className = 'ar-q show ' + (ok ? 'ok' : 'bad');
   elQ.innerHTML = ok
    ? `<div class="res">¡Correcto! +5 miel y turbo cargado ⚡</div><div class="why">${q.why || ''}</div>`
    : `<div class="res">¡Ups! Era ${cor}</div><div class="why">${q.why || ''}</div>`;
   resultT = 2.8;
  }
  let toastT = 0;
  function toast(t) { elToast.textContent = t; elToast.style.opacity = 1; toastT = 1.1; }
  let lastHud = '';
  function updHud() {
   const lap = Math.min(LAPS, Math.floor(player.dist / trackLen) + 1);
   const sp = Math.round(player.speed / maxSpeed * 180);
   const key = place + '|' + lap + '|' + honey + '|' + sp + '|' + player.meter.toFixed(2) + '|' + (player.turbo > 0);
   if (key === lastHud) return; lastHud = key;
   elPos.textContent = place + 'º';
   elLap.textContent = lap + '/' + LAPS;
   elHoney.textContent = honey;
   elSpeed.textContent = sp;
   elGauge.style.setProperty('--a', Math.round(clamp(sp / 250, 0, 1) * 180) + 'deg');
   for (let i = 0; i < 3; i++) elCells[i].style.width = (clamp(player.meter - i, 0, 1) * 100) + '%';
   elTurbo.classList.toggle('ready', player.meter >= 1 && player.turbo <= 0);
  }
  let bigT = 0;
  function big(t, dur) { elBig.textContent = t; elBig.className = 'ar-big'; void elBig.offsetWidth; elBig.className = 'ar-big show'; bigT = dur || 0.8; }

  // ---------- input ----------
  const listeners = [];
  function on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); listeners.push([t, ev, fn, opt]); }
  function keyset(e, v) {
   const k = e.key;
   let used = true;
   if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.left = v;
   else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.right = v;
   else if (k === 'ArrowUp' || k === 'w' || k === 'W') keys.up = v;
   else if (k === 'ArrowDown' || k === 's' || k === 'S') keys.down = v;
   else if (k === ' ' || k === 'Spacebar') { if (v && !e.repeat) useTurbo(); }
   else used = false;
   if (used && (state === 'count' || state === 'race')) e.preventDefault();
  }
  on(window, 'keydown', (e) => keyset(e, true));
  on(window, 'keyup', (e) => keyset(e, false));
  on(window, 'blur', () => { keys.left = keys.right = keys.up = keys.down = false; touch.left = touch.right = false; });
  function holdBtn(el, name) {
   const down = (e) => { e.preventDefault(); touch[name] = true; el.classList.add('on'); try { el.setPointerCapture(e.pointerId); } catch (x) {} };
   const up = () => { touch[name] = false; el.classList.remove('on'); };
   on(el, 'pointerdown', down); on(el, 'pointerup', up); on(el, 'pointercancel', up); on(el, 'lostpointercapture', up);
   on(el, 'contextmenu', (e) => e.preventDefault());
  }
  holdBtn($('.ar-left'), 'left');
  holdBtn($('.ar-right'), 'right');
  on(elTurbo, 'pointerdown', (e) => { e.preventDefault(); useTurbo(); });
  on(elAuto, 'click', () => { autoAcc = !autoAcc; elAuto.textContent = autoAcc ? 'Acelerar: auto' : 'Acelerar: ↑'; elAuto.classList.toggle('off', !autoAcc); sfx('click'); });
  on(document, 'visibilitychange', () => { if (document.hidden && (state === 'count' || state === 'race')) pause(); });
  on(window, 'resize', resize);

  function useTurbo() {
   if (state !== 'race' || player.meter < 1 || player.turbo > 0 || player.spin > 0) return;
   player.meter -= 1; player.turbo = 1.6; sfx('power'); toast('¡Turbo!');
  }
  function pause() {
   paused = true;
   elCard.style.display = 'flex';
   elCard.querySelector('.in').innerHTML = `<h2>Pausa</h2><p>La carrera está en pausa.</p><button type="button" class="go">Continuar</button>`;
  }
  on(elCard, 'click', (e) => {
   if (!e.target.closest('.go')) return;
   sfx('click');
   elCard.style.display = 'none';
   if (state === 'intro') { state = 'count'; countT = 0; lastCount = -1; }
   paused = false; last = 0;
  });

  // ---------- update ----------
  let lastCount = -1;
  function findSeg(z) { return segs[Math.floor(z / segL) % N]; }
  function progOf(r) { return r.start + r.dist; }
  function playerProg() { return playerZ + player.dist; }

  function update(dt) {
   if (state === 'count') {
    countT += dt;
    const c = Math.floor(countT / 0.85);
    if (c !== lastCount) {
     lastCount = c;
     if (c < 3) { big(String(3 - c), 0.84); sfx('tick'); }
     else if (c === 3) { big('¡Ya!'); sfx('whoosh'); state = 'race'; }
    }
    updateRivals(0); computePlace();
    return;
   }
   if (state === 'done') {
    doneT += dt;
    player.speed = Math.max(0, player.speed - maxSpeed * 0.6 * dt);
    moveRivals(dt);
    position = (position + player.speed * dt) % trackLen;
    if (doneT > 1.1 && !ended) finish();
    return;
   }
   if (state !== 'race') return;
   // time slow while a question is open
   const cur = events[evIdx];
   const ts = (cur && cur.shown && !cur.done) ? 0.8 : 1;
   dt *= ts;

   const pSeg = findSeg(position + playerZ);
   const sp = player.speed / maxSpeed;
   const dx = dt * 2.6 * Math.min(1, sp + 0.15);
   const L = keys.left || touch.left, R = keys.right || touch.right;
   if (player.spin > 0) {
    player.spin -= dt;
    player.speed = lerp(player.speed, maxSpeed * 0.28, Math.min(1, dt * 3));
   } else {
    if (L && !R) player.x -= dx; else if (R && !L) player.x += dx;
    player.steer = lerp(player.steer, (R ? 1 : 0) - (L ? 1 : 0), Math.min(1, dt * 10));
    let top = maxSpeed;
    if (player.turbo > 0) { player.turbo -= dt; top = maxSpeed * 1.4; player.speed += accel * 2.2 * dt; }
    else if (keys.down) player.speed += brake * dt;
    else if (autoAcc || keys.up) player.speed += accel * dt;
    else player.speed += decel * dt;
    if (player.speed > top) player.speed = Math.max(top, player.speed - maxSpeed * 0.6 * dt);
   }
   player.x -= dx * sp * pSeg.curve * centrifugal;
   const off = Math.abs(player.x) > 1;
   if (off && player.speed > offLimit) player.speed += offDecel * dt;
   player.x = clamp(player.x, -2.4, 2.4);
   player.speed = clamp(player.speed, 0, maxSpeed * 1.4);
   if (player.bump > 0) player.bump -= dt;
   shake = off ? 1 : Math.max(0, shake - dt * 4);

   const mv = player.speed * dt;
   player.dist += mv;
   position = (position + mv) % trackLen;
   bgOff += pSeg.curve * (mv / segL) * 0.0012;
   bgOff2 += pSeg.curve * (mv / segL) * 0.0026;

   // honey pickups
   const ps = findSeg(position + playerZ);
   const lapNo = Math.floor(player.dist / trackLen);
   for (const s of [ps, segs[(ps.i + 1) % N]]) {
    for (const sp2 of s.sprites) {
     if (sp2.t === 'honey' && sp2.taken !== lapNo && Math.abs(sp2.off - player.x) < 0.24) {
      sp2.taken = lapNo;
      if (honey < 60) honey++;
      player.meter = Math.min(3, player.meter + 0.12);
      sfx('honey');
     }
    }
   }

   moveRivals(dt);
   collide();

   // gates
   if (cur) {
    const toGate = cur.d - player.dist;
    const trig = 3.4 * Math.max(player.speed, maxSpeed * 0.7);
    if (!cur.shown && toGate < trig) { cur.shown = true; asked++; showQuestion(cur); }
    if (toGate <= 0) {
     cur.done = true;
     const n = Math.min(3, cur.q.o.length);
     const choice = laneOf(player.x, n);
     const ok = choice === cur.q.a;
     if (ok) {
      right++; honey = Math.min(60, honey + 5); player.meter = 3; sfx('ok'); toast('¡Correcto!');
     } else {
      player.spin = 1.5; sfx('bad'); toast('¡Trompo!');
     }
     showResult(ok, cur);
     evIdx++;
    }
   }

   computePlace();
   if (player.dist >= LAPS * trackLen) {
    finalPlace = place; state = 'done'; doneT = 0;
    big(finalPlace <= 3 ? `¡${finalPlace}º lugar!` : `${finalPlace}º lugar`, 5);
    sfx(finalPlace <= 3 ? 'win' : 'lose');
   }
  }

  function updateRivals() {}
  function moveRivals(dt) {
   const pp = playerProg();
   for (const r of rivals) {
    const z = progOf(r) % trackLen;
    const s = findSeg(z);
    const ahead = segs[(s.i + 25) % N];
    let target = r.f * maxSpeed * (1 - Math.min(0.1, Math.abs(s.curve) * 0.018));
    const gap = progOf(r) - pp;
    if (gap > trackLen * 0.22) target *= 0.93; else if (gap < -trackLen * 0.18) target *= 1.07;
    target *= 1 + 0.025 * Math.sin(r.dist / 9000 + r.phase);
    if (r.bumpT > 0) { r.bumpT -= dt; target *= 0.7; }
    r.speed = lerp(r.speed, target, Math.min(1, dt * 0.8));
    // racing line
    let lineX = clamp(-ahead.curve * 0.14 + r.bias, -0.7, 0.7);
    // avoid player if close ahead
    const dz = pp - progOf(r);
    if (dz > 0 && dz < segL * 10 && Math.abs(player.x - r.x) < 0.35) {
     lineX = player.x > r.x ? clamp(player.x - 0.5, -0.85, 0.85) : clamp(player.x + 0.5, -0.85, 0.85);
     if (dz < segL * 3 && r.speed > player.speed) r.speed = lerp(r.speed, player.speed, Math.min(1, dt * 4));
    }
    r.x = lerp(r.x, lineX, Math.min(1, dt * 1.2));
    r.dist += r.speed * dt;
   }
  }
  function collide() {
   const pp = playerProg();
   for (const r of rivals) {
    const dz = progOf(r) - pp;
    if (dz > -segL * 0.6 && dz < segL * 1.3 && Math.abs(r.x - player.x) < 0.24 && player.bump <= 0) {
     if (dz > 0 && player.speed > r.speed * 0.95) {
      player.speed = r.speed * 0.75;
      player.x += (player.x < r.x ? -0.18 : 0.18);
      r.bumpT = 0.6;
     } else {
      player.x += (player.x < r.x ? -0.2 : 0.2);
      player.speed *= 0.85;
     }
     player.bump = 0.6; shake = 1; sfx('hit'); toast('¡Choque!');
    }
   }
  }
  function computePlace() {
   const pp = playerProg();
   let c = 1; for (const r of rivals) if (progOf(r) > pp) c++;
   place = c;
  }
  function finish() {
   if (ended) return;
   ended = true;
   const pos = finalPlace;
   const win = pos <= 3;
   const score = (7 - pos) * 200 + honey * 10 + right * 100;
   const res = {
    win, score: Math.round(score), honey: Math.min(60, honey),
    stats: [['trophy', pos + 'º', 'Posición'], ['star', right + '/' + Math.max(asked, right), 'Respuestas correctas'], ['honey', Math.min(60, honey), 'Miel']],
    msg: win ? `¡Llegaste en ${pos}º lugar y venciste a los agentes de Nyx!` : `Llegaste en ${pos}º lugar; necesitas quedar entre los 3 primeros.`
   };
   cancelAnimationFrame(raf); raf = 0;
   try { api.end(res); } catch (e) {}
  }

  // ---------- render ----------
  function project(p, cx, cy, cz) {
   p.camera.x = (p.world.x || 0) - cx; p.camera.y = p.world.y - cy; p.camera.z = p.world.z - cz;
   const s = p.screen.scale = camDepth / p.camera.z;
   p.screen.x = W / 2 + s * p.camera.x * kx;
   p.screen.y = horizonY - s * p.camera.y * ky;
   p.screen.w = s * roadW * kx;
  }
  function poly(x1, y1, x2, y2, x3, y3, x4, y4, c) {
   ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.lineTo(x4, y4); ctx.closePath(); ctx.fill();
  }
  const C = {
   road1: mix('#2a2733', COL.d, 0.35), road2: mix('#24212c', COL.d, 0.4),
   grass1: COL.gr, grass2: COL.gr2, rum1: '#ffc531', rum2: mix(COL.d, '#000', 0.2), lane: rgba(COL.l, 0.55)
  };
  function drawBg() {
   const g = ctx.createLinearGradient(0, 0, 0, horizonY + 10);
   g.addColorStop(0, COL.sky0); g.addColorStop(1, COL.sky1);
   ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
   // stars
   ctx.fillStyle = rgba(COL.l, 0.5);
   for (let i = 0; i < 40; i++) {
    const sx = ((i * 97.3 + bgOff * W * 0.3) % W + W) % W, sy = (i * 53.7) % (horizonY * 0.8);
    ctx.fillRect(sx, sy, 1.5, 1.5);
   }
   // big planet
   const px = ((W * 0.72 - bgOff * W * 0.5) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3, py = horizonY * 0.32, pr = Math.min(W, H) * 0.09;
   const pg = ctx.createRadialGradient(px - pr * 0.3, py - pr * 0.3, pr * 0.1, px, py, pr);
   pg.addColorStop(0, COL.l); pg.addColorStop(1, COL.b);
   ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
   ctx.strokeStyle = rgba(COL.acc, 0.5); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, py, pr * 1.7, pr * 0.35, -0.3, 0, Math.PI * 2); ctx.stroke();
   const yShift = clamp(playerY / 60, -40, 40);
   hills(bgOff, horizonY + yShift * 0.4, H * 0.14, mix(COL.sky1, COL.d, 0.55), 3, 0.5);
   hills(bgOff2, horizonY + yShift, H * 0.09, mix(COL.gr2, COL.d, 0.4), 5, 1.3);
  }
  function hills(off, base, amp, col, freq, ph) {
   ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, base + 40);
   const step = Math.max(6, W / 90);
   for (let x = 0; x <= W + step; x += step) {
    const t = x / W + off;
    let v = 0.5 + 0.3 * Math.sin(t * Math.PI * 2 * freq + ph) + 0.2 * Math.sin(t * Math.PI * 2 * freq * 2.3 + ph * 2);
    v = Math.round(v * 5) / 5; // stepped, circuit-like plateaus
    ctx.lineTo(x, base - v * amp);
   }
   ctx.lineTo(W, base + 40); ctx.closePath(); ctx.fill();
   ctx.fillStyle = col;
   ctx.fillRect(0, base, W, H - base);
  }
  function drawSegment(seg) {
   const p1 = seg.p1.screen, p2 = seg.p2.screen;
   const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y, w2 = p2.w;
   ctx.fillStyle = seg.dark ? C.grass2 : C.grass1;
   ctx.fillRect(0, y2, W, y1 - y2 + 1);
   const r1 = w1 / 6, r2 = w2 / 6;
   const rc = seg.dark ? C.rum2 : C.rum1;
   poly(x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, rc);
   poly(x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, rc);
   const isStart = seg.i >= 4 && seg.i <= 6;
   if (isStart) {
    // checkered start/finish line
    const cells = 10;
    for (let c = 0; c < cells; c++) {
     const a = c / cells, b = (c + 1) / cells;
     poly(x1 - w1 + 2 * w1 * a, y1, x1 - w1 + 2 * w1 * b, y1, x2 - w2 + 2 * w2 * b, y2, x2 - w2 + 2 * w2 * a, y2, ((c + seg.i) % 2) ? '#fff6dc' : '#1a1420');
    }
   } else {
    poly(x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, seg.dark ? C.road2 : C.road1);
   }
   if (seg.gate !== undefined) {
    const n = gateLanes(seg.gate);
    if (n) {
     const cs = laneCenters(n);
     const half = n === 2 ? 0.5 : 1 / 3;
     for (let k = 0; k < n; k++) {
      const a = cs[k] - half, b = cs[k] + half;
      poly(x1 + w1 * a, y1, x1 + w1 * b, y1, x2 + w2 * b, y2, x2 + w2 * a, y2, rgba(GATECOL[k], seg.dark ? 0.16 : 0.26));
     }
     const lw1 = w1 / 40, lw2 = w2 / 40;
     for (let k = 1; k < n; k++) {
      const bx = cs[k] - half;
      poly(x1 + w1 * bx - lw1, y1, x1 + w1 * bx + lw1, y1, x2 + w2 * bx + lw2, y2, x2 + w2 * bx - lw2, y2, '#ffffff');
     }
     return fog(seg, y1, y2);
    }
   }
   if (!seg.dark && !isStart) {
    const l1 = w1 / 32, l2 = w2 / 32;
    for (let k = 1; k < lanes; k++) {
     const lx1 = x1 - w1 + (2 * w1 / lanes) * k, lx2 = x2 - w2 + (2 * w2 / lanes) * k;
     poly(lx1 - l1 / 2, y1, lx1 + l1 / 2, y1, lx2 + l2 / 2, y2, lx2 - l2 / 2, y2, C.lane);
    }
   }
   fog(seg, y1, y2);
  }
  function fog(seg, y1, y2) {
   if (seg.fog < 0.98) {
    ctx.globalAlpha = 1 - seg.fog; ctx.fillStyle = COL.sky1; ctx.fillRect(0, y2, W, y1 - y2 + 1); ctx.globalAlpha = 1;
   }
  }

  // ---- sprites ----
  function drawDeco(sp, x, y, sc) {
   const u = sc * kx; // pixels per world unit
   const s = sp.s || 1;
   if (sp.t === 'tower') {
    const w = 520 * s * u, h = 1500 * s * u;
    if (w < 1) return;
    const hx = w / 2;
    ctx.fillStyle = mix(COL.d, '#000', 0.15); ctx.fillRect(x - hx, y - h, hx * 0.5, h);
    ctx.fillStyle = COL.d; ctx.fillRect(x - hx * 0.5, y - h, hx, h);
    ctx.fillStyle = mix(COL.d, '#000', 0.35); ctx.fillRect(x + hx * 0.5, y - h, hx * 0.5, h);
    // hex cap
    ctx.fillStyle = COL.b; ctx.beginPath();
    ctx.moveTo(x - hx, y - h); ctx.lineTo(x - hx * 0.5, y - h - hx * 0.3); ctx.lineTo(x + hx * 0.5, y - h - hx * 0.3);
    ctx.lineTo(x + hx, y - h); ctx.lineTo(x + hx * 0.5, y - h + hx * 0.3); ctx.lineTo(x - hx * 0.5, y - h + hx * 0.3); ctx.closePath(); ctx.fill();
    if (w > 6) {
     ctx.fillStyle = COL.acc;
     const rows = 5;
     for (let r = 0; r < rows; r++) {
      const yy = y - h + h * (0.2 + r * 0.15);
      ctx.fillRect(x - hx * 0.35, yy, hx * 0.7, Math.max(1, h * 0.025));
     }
    }
   } else if (sp.t === 'crystal') {
    const w = 380 * s * u, h = 900 * s * u;
    if (w < 1) return;
    ctx.fillStyle = rgba(COL.acc, 0.85);
    ctx.beginPath(); ctx.moveTo(x - w * 0.5, y); ctx.lineTo(x - w * 0.15, y - h); ctx.lineTo(x + w * 0.1, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(COL.l, 0.8);
    ctx.beginPath(); ctx.moveTo(x - w * 0.05, y); ctx.lineTo(x + w * 0.25, y - h * 0.7); ctx.lineTo(x + w * 0.5, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = rgba(COL.b, 0.9);
    ctx.beginPath(); ctx.moveTo(x - w * 0.3, y); ctx.lineTo(x - w * 0.05, y - h * 0.45); ctx.lineTo(x + w * 0.2, y); ctx.closePath(); ctx.fill();
   } else if (sp.t === 'pylon') {
    const w = 140 * s * u, h = 1300 * s * u;
    if (w < 0.5) return;
    ctx.fillStyle = mix(COL.d, '#888', 0.25); ctx.fillRect(x - w / 2, y - h, w, h);
    ctx.fillRect(x - w * 2, y - h, w * 4, Math.max(1, w * 0.6));
    ctx.fillStyle = COL.acc;
    const r = Math.max(1, w * 0.9);
    [[-2, 0], [2, 0], [0, 0.35], [0, 0.65]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.arc(x + ox * w, y - h + oy * h, r, 0, Math.PI * 2); ctx.fill(); });
   } else if (sp.t === 'sign') {
    const w = 1300 * u, h = 520 * u, pole = 700 * u;
    if (w < 2) return;
    ctx.fillStyle = '#2a2230'; ctx.fillRect(x - w * 0.35, y - pole, w * 0.05, pole); ctx.fillRect(x + w * 0.3, y - pole, w * 0.05, pole);
    ctx.fillStyle = '#ffc531'; ctx.fillRect(x - w / 2, y - pole - h, w, h);
    ctx.fillStyle = '#2a1500'; ctx.fillRect(x - w / 2 + w * 0.03, y - pole - h + h * 0.08, w * 0.94, h * 0.84);
    if (w > 30) {
     ctx.fillStyle = '#ffc531'; ctx.font = `900 ${Math.round(h * 0.42)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
     ctx.fillText('GP DEL PANAL', x, y - pole - h / 2);
    }
   } else if (sp.t === 'honey') {
    const lapNo = Math.floor(player.dist / trackLen);
    if (sp.taken === lapNo) return;
    const w = 300 * u, h = w * 198 / 180;
    if (w < 2) return;
    const bob = Math.sin(perfNow / 200 + x) * h * 0.08;
    if (imgOk(IMG.honey)) ctx.drawImage(IMG.honey, x - w / 2, y - h * 1.25 + bob, w, h);
    else { ctx.fillStyle = '#ffc531'; ctx.beginPath(); ctx.arc(x, y - h * 0.7 + bob, w / 2, 0, Math.PI * 2); ctx.fill(); }
   }
  }
  function drawArch(seg) {
   const n = gateLanes(seg.arch);
   if (!n) return;
   const p = seg.p1.screen, u = p.scale * kx;
   const archH = 1500 * u;
   if (archH < 3) return;
   const cs = laneCenters(n), half = n === 2 ? 0.5 : 1 / 3;
   const xs = []; for (let k = 0; k <= n; k++) xs.push(p.x + p.w * (cs[0] - half + k * 2 * half));
   const pw = Math.max(1.5, 70 * u);
   const yTop = p.y - archH;
   ctx.save();
   ctx.shadowColor = COL.acc; ctx.shadowBlur = Math.min(24, archH * 0.08);
   const tintA = 0.18 * clamp(1.6 - archH / (H * 0.5), 0, 1);
   if (tintA > 0.01) for (let k = 0; k < n; k++) {
    ctx.fillStyle = rgba(GATECOL[k], tintA);
    ctx.fillRect(xs[k], yTop, xs[k + 1] - xs[k], archH);
   }
   ctx.fillStyle = '#ffffff';
   for (let k = 0; k <= n; k++) ctx.fillRect(xs[k] - pw / 2, yTop, pw, archH);
   ctx.fillRect(xs[0] - pw / 2, yTop - pw, xs[n] - xs[0] + pw, pw * 1.6);
   ctx.restore();
   // letter panels
   const bw = Math.min((xs[1] - xs[0]) * 0.55, archH * 0.45);
   for (let k = 0; k < n; k++) {
    const cx = (xs[k] + xs[k + 1]) / 2;
    ctx.fillStyle = GATECOL[k];
    hexPath(cx, yTop + bw * 0.45, bw * 0.5); ctx.fill();
    if (bw > 10) {
     ctx.fillStyle = '#140a22'; ctx.font = `900 ${Math.round(bw * 0.55)}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
     ctx.fillText(LETTERS[k], cx, yTop + bw * 0.48);
    }
   }
  }
  function hexPath(cx, cy, r) {
   ctx.beginPath();
   for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
   ctx.closePath();
  }
  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawKart(x, y, w, o) {
   if (w < 3) return;
   ctx.save();
   ctx.translate(x, y);
   ctx.fillStyle = 'rgba(0,0,0,.35)';
   ctx.beginPath(); ctx.ellipse(0, 0, w * 0.55, w * 0.08, 0, 0, Math.PI * 2); ctx.fill();
   if (o.spin) ctx.rotate(Math.sin(o.spin * 14) * 0.5);
   else ctx.rotate((o.steer || 0) * 0.05);
   const body = o.rival ? o.col[0] : '#ffc531', trim = o.rival ? o.col[1] : '#c98a00';
   // wheels
   ctx.fillStyle = '#17121c';
   rrect(-w * 0.5, -w * 0.3, w * 0.22, w * 0.3, w * 0.04); ctx.fill();
   rrect(w * 0.28, -w * 0.3, w * 0.22, w * 0.3, w * 0.04); ctx.fill();
   if (w > 20) {
    ctx.fillStyle = '#3a3242';
    for (let i = 0; i < 3; i++) { ctx.fillRect(-w * 0.48, -w * 0.26 + i * w * 0.09, w * 0.18, w * 0.025); ctx.fillRect(w * 0.3, -w * 0.26 + i * w * 0.09, w * 0.18, w * 0.025); }
   }
   // body
   ctx.fillStyle = body;
   ctx.beginPath(); ctx.moveTo(-w * 0.34, -w * 0.06); ctx.lineTo(w * 0.34, -w * 0.06); ctx.lineTo(w * 0.27, -w * 0.4); ctx.lineTo(-w * 0.27, -w * 0.4); ctx.closePath(); ctx.fill();
   if (w > 24) {
    ctx.strokeStyle = trim; ctx.lineWidth = Math.max(1, w * 0.015);
    for (let i = -1; i <= 1; i++) { hexPath(i * w * 0.13, -w * 0.2, w * 0.065); ctx.stroke(); }
   }
   // bumper + lights
   ctx.fillStyle = trim; rrect(-w * 0.38, -w * 0.12, w * 0.76, w * 0.08, w * 0.03); ctx.fill();
   ctx.fillStyle = o.rival ? '#ff2d55' : '#ff7a1a';
   ctx.fillRect(-w * 0.32, -w * 0.11, w * 0.1, w * 0.05); ctx.fillRect(w * 0.22, -w * 0.11, w * 0.1, w * 0.05);
   // exhaust & turbo flame
   ctx.fillStyle = '#2a2230'; ctx.beginPath(); ctx.arc(0, -w * 0.08, w * 0.045, 0, Math.PI * 2); ctx.fill();
   if (o.turbo) {
    const fl = w * (0.18 + Math.random() * 0.12);
    ctx.fillStyle = '#3fd8ff'; ctx.beginPath(); ctx.moveTo(-w * 0.05, -w * 0.08); ctx.lineTo(w * 0.05, -w * 0.08); ctx.lineTo(0, -w * 0.08 + fl); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-w * 0.025, -w * 0.08); ctx.lineTo(w * 0.025, -w * 0.08); ctx.lineTo(0, -w * 0.08 + fl * 0.5); ctx.closePath(); ctx.fill();
   }
   // spoiler
   ctx.fillStyle = o.rival ? '#1b0b2e' : '#2a1500';
   ctx.fillRect(-w * 0.2, -w * 0.5, w * 0.03, w * 0.12); ctx.fillRect(w * 0.17, -w * 0.5, w * 0.03, w * 0.12);
   ctx.fillStyle = o.rival ? trim : '#2a1500';
   rrect(-w * 0.42, -w * 0.53, w * 0.84, w * 0.07, w * 0.03); ctx.fill();
   // driver
   if (o.rival) {
    const hy = -w * 0.68, hr = w * 0.16;
    ctx.fillStyle = '#1b0b2e'; ctx.beginPath(); ctx.arc(0, hy, hr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = trim; ctx.lineWidth = Math.max(1, w * 0.02);
    ctx.beginPath(); ctx.moveTo(-hr * 0.5, hy - hr * 0.8); ctx.lineTo(-hr * 0.9, hy - hr * 1.6); ctx.moveTo(hr * 0.5, hy - hr * 0.8); ctx.lineTo(hr * 0.9, hy - hr * 1.6); ctx.stroke();
    ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(-hr * 0.9, hy - hr * 1.6, Math.max(1, hr * 0.15), 0, Math.PI * 2); ctx.arc(hr * 0.9, hy - hr * 1.6, Math.max(1, hr * 0.15), 0, Math.PI * 2); ctx.fill();
    ctx.save();
    if (w > 30) { ctx.shadowColor = '#ff0033'; ctx.shadowBlur = w * 0.08; }
    ctx.fillStyle = '#ff2040';
    ctx.beginPath(); ctx.ellipse(-hr * 0.38, hy, hr * 0.22, hr * 0.13, 0.25, 0, Math.PI * 2); ctx.ellipse(hr * 0.38, hy, hr * 0.22, hr * 0.13, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
   } else {
    const im = IMG['bee-fly'];
    const bw = w * 0.62, bh = bw * 297 / 380;
    if (imgOk(im)) {
     ctx.filter = api.skin || 'none';
     ctx.drawImage(im, -bw * 0.5, -w * 0.36 - bh * 0.92, bw, bh);
     ctx.filter = 'none';
    } else { ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.arc(0, -w * 0.62, w * 0.15, 0, Math.PI * 2); ctx.fill(); }
   }
   ctx.restore();
  }
  function drawSpritesOf(seg) {
   const p = seg.p1.screen;
   if (seg.p1.camera.z <= camDepth) return;
   const needClip = seg.clip < H;
   if (needClip) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, seg.clip); ctx.clip(); }
   ctx.globalAlpha = clamp(0.25 + seg.fog, 0, 1);
   for (const sp of seg.sprites) {
    const x = p.x + p.scale * sp.off * roadW * kx;
    if (x < -W || x > W * 2) continue;
    drawDeco(sp, x, p.y, p.scale);
   }
   if (seg.arch !== undefined) drawArch(seg);
   for (const c of seg.cars) {
    const pct = (c.z % segL) / segL;
    const s = lerp(seg.p1.screen.scale, seg.p2.screen.scale, pct);
    const x = lerp(seg.p1.screen.x, seg.p2.screen.x, pct) + s * c.r.x * roadW * kx;
    const y = lerp(seg.p1.screen.y, seg.p2.screen.y, pct);
    drawKart(x, y, 380 * s * kx, { rival: true, col: c.r.col, steer: 0 });
   }
   ctx.globalAlpha = 1;
   if (needClip) ctx.restore();
  }

  let perfNow = 0;
  function render() {
   ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
   const sh = shake > 0 && state === 'race' ? (Math.random() - 0.5) * 3 * shake * Math.min(1, player.speed / maxSpeed) : 0;
   ctx.translate(0, sh);
   const base = findSeg(position);
   const basePct = (position % segL) / segL;
   const pSeg = findSeg(position + playerZ);
   const pPct = ((position + playerZ) % segL) / segL;
   playerY = lerp(pSeg.p1.world.y, pSeg.p2.world.y, pPct);
   drawBg();
   for (const s of segs) s.cars.length = 0;
   for (const r of rivals) {
    const z = progOf(r) % trackLen;
    const s = findSeg(z); s.cars.push({ r, z });
   }
   let maxy = H, x = 0, dx = -(base.curve * basePct);
   const vis = [];
   for (let n = 0; n < drawDist; n++) {
    const seg = segs[(base.i + n) % N];
    const looped = seg.i < base.i;
    seg.fog = Math.exp(-(n / drawDist) * (n / drawDist) * 4.5);
    seg.clip = maxy;
    const cz = position - (looped ? trackLen : 0);
    project(seg.p1, player.x * roadW - x, playerY + camH, cz);
    project(seg.p2, player.x * roadW - x - dx, playerY + camH, cz);
    x += dx; dx += seg.curve;
    seg.vis = false;
    if (seg.p1.camera.z <= camDepth || seg.p2.screen.y >= seg.p1.screen.y || seg.p2.screen.y >= maxy) { vis.push(seg); continue; }
    seg.vis = true;
    vis.push(seg);
    maxy = seg.p2.screen.y;
   }
   for (let i = vis.length - 1; i >= 0; i--) if (vis[i].vis) drawSegment(vis[i]);
   for (let i = vis.length - 1; i > 0; i--) drawSpritesOf(vis[i]);
   // player kart
   const kw = 380 * (1 / camH) * kx;
   const bounce = (Math.abs(player.x) > 1 && player.speed > 0) ? Math.sin(perfNow / 40) * 2 : Math.sin(perfNow / 90) * 0.6 * (player.speed / maxSpeed);
   if (player.turbo > 0) speedLines();
   drawKart(W / 2, H - 6 + bounce, kw, { rival: false, steer: player.steer, spin: player.spin > 0 ? player.spin : 0, turbo: player.turbo > 0 });
   if (player.spin > 0) {
    ctx.fillStyle = 'rgba(255,92,122,' + (0.12 * Math.min(1, player.spin)) + ')'; ctx.fillRect(0, 0, W, H);
   }
  }
  function speedLines() {
   ctx.strokeStyle = 'rgba(200,240,255,.45)'; ctx.lineWidth = 2;
   ctx.beginPath();
   for (let i = 0; i < 14; i++) {
    const a = Math.random() * Math.PI * 2, r1 = Math.min(W, H) * (0.35 + Math.random() * 0.2), r2 = r1 + 40 + Math.random() * 60;
    const cx = W / 2, cy = horizonY;
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.7); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.7);
   }
   ctx.stroke();
  }

  // ---------- loop ----------
  function frame(t) {
   if (stopped) return;
   raf = requestAnimationFrame(frame);
   perfNow = t;
   let dt = last ? (t - last) / 1000 : 0; last = t;
   dt = Math.min(0.05, Math.max(0, dt));
   if (!paused && !ended) {
    update(dt);
    if (resultT > 0) { resultT -= dt; if (resultT <= 0) elQ.className = 'ar-q'; }
    if (bigT > 0) { bigT -= dt; if (bigT <= 0) elBig.className = 'ar-big'; }
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) elToast.style.opacity = 0; }
   }
   render();
   updHud();
  }

  // debug hooks
  if (api.debug) {
   window.__arcWin = () => { if (ended) return; finalPlace = 1; state = 'done'; finish(); };
   window.__arcLose = () => { if (ended) return; finalPlace = 6; state = 'done'; finish(); };
   window.__arcState = () => ({ state, place, lap: Math.floor(player.dist / trackLen) + 1, dist: player.dist, trackLen, maxSpeed, x: player.x, honey, right, asked, N, toGate: events[evIdx] ? events[evIdx].d - player.dist : 0, tgt: (events[evIdx] && events[evIdx].shown) ? laneCenters(Math.min(3, events[evIdx].q.o.length))[events[evIdx].q.a] : 0 });
   window.__arcTp = (d) => { player.dist = d; position = (d) % trackLen; for (const r of rivals) r.dist = d; };
  }

  resize();
  raf = requestAnimationFrame(frame);

  return {
   stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf); raf = 0;
    for (const [t, ev, fn, opt] of listeners) t.removeEventListener(ev, fn, opt);
    listeners.length = 0;
    if (api.debug) { delete window.__arcWin; delete window.__arcLose; delete window.__arcState; delete window.__arcTp; }
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
   }
  };
 };
})();
