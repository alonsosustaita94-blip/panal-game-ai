(() => {
 window.PGAMES = window.PGAMES || {};
 window.PGAMES['fight'] = function (api) {
  const P = api.planet || {}, DIFF0 = Math.max(0, Math.min(5, +api.diff || 0));
  const SFX = new Proxy({}, {get: (_, k) => () => { try { api.sfx && api.sfx[k] && api.sfx[k](); } catch (e) {} }});
  const ACC = P.acc || '#ff4fd8', PL = P.l || '#ffe9ff', PB = P.b || '#a53bd6';
  const SKY = P.sky || ['#0a0414', '#1c0a2e'];
  const dec = s => { const t = document.createElement('textarea'); t.innerHTML = s; return t.value; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));

  // ---------- images ----------
  const IM = {};
  ['bee-fly', 'nyx', 'bee-cheer', 'honey', 'bolt', 'star'].forEach(n => { const i = new Image(); i.src = api.img(n); IM[n] = i; });
  const ok = i => i && i.complete && i.naturalWidth > 0;

  // ---------- DOM ----------
  const root = api.root;
  const W = document.createElement('div'); W.className = 'arc-fight';
  const st = document.createElement('style');
  st.textContent = `
.arc-fight{position:relative;width:100%;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#fff;background:#07020d;border-radius:14px;overflow:hidden}
.arc-fight canvas{display:block;width:100%;touch-action:none}
.arc-fight .fpad{display:none;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px 10px;background:linear-gradient(#12051f,#07020d);touch-action:none}
.arc-fight.touch .fpad{display:flex}
.arc-fight .fpad .grp{display:grid;gap:6px}
.arc-fight .fpad .mv{grid-template-columns:repeat(3,52px);grid-template-rows:52px 52px}
.arc-fight .fpad .ac{grid-template-columns:repeat(2,auto);grid-template-rows:52px 52px}
.arc-fight .fb{min-width:52px;min-height:52px;border-radius:14px;border:2px solid rgba(255,79,216,.55);background:rgba(60,14,80,.75);color:#fff;font-size:20px;font-weight:700;touch-action:none;display:flex;align-items:center;justify-content:center;padding:0 10px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.arc-fight .fb.on{background:rgba(255,79,216,.55);transform:scale(.95)}
.arc-fight .fb.t{font-size:15px}
.arc-fight .fb.sp{grid-column:1/3;border-color:#ffd24a;color:#ffe9a6}
.arc-fight .fb.sp.full{background:rgba(255,190,40,.45);box-shadow:0 0 14px #ffc93a}
.arc-fight .ov{position:absolute;inset:0;display:flex;padding:10px!important;background:rgba(6,1,12,.78);z-index:5;padding:12px;overflow:auto}
.arc-fight .ov>*{margin:auto}
.arc-fight .card{max-width:520px;width:100%;background:linear-gradient(160deg,#25093a,#12051f);border:2px solid rgba(255,79,216,.6);border-radius:18px;padding:18px 18px 16px;box-shadow:0 0 30px rgba(255,79,216,.35);text-align:center}
.arc-fight .card h2{margin:4px 0 8px;font-size:24px;color:#ffd6f6;text-shadow:0 0 12px #ff4fd8}
.arc-fight .card p{margin:6px 0;font-size:15px;line-height:1.4;color:#f1dcff}
.arc-fight .card .imgs{display:flex;justify-content:center;align-items:flex-end;gap:14px}
.arc-fight .card .imgs img{height:86px}
.arc-fight .btnp{margin-top:12px;min-height:50px;padding:0 28px;border-radius:999px;border:0;background:linear-gradient(#ff6ce0,#b11d9c);color:#fff;font-size:19px;font-weight:800;cursor:pointer;box-shadow:0 0 16px rgba(255,79,216,.6)}
.arc-fight .q{max-width:600px;width:100%;background:linear-gradient(160deg,#2a0a40,#0f0418);border:2px solid #ff4fd8;border-radius:18px;padding:14px 16px;box-shadow:0 0 34px rgba(255,79,216,.45)}
.arc-fight .qh{display:flex;align-items:center;gap:10px;margin-bottom:8px}
.arc-fight .qh img{width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 0 8px #ff4fd8)}
.arc-fight .qh small{display:block;color:#ff9be9;font-size:13px;letter-spacing:.04em;text-transform:uppercase;font-weight:700}
.arc-fight .qh b{font-size:15px;color:#f3dcff}
.arc-fight .qt{font-size:19px;font-weight:700;line-height:1.35;margin:6px 0 10px;color:#fff}
.arc-fight .qbar{height:8px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin-bottom:10px}
.arc-fight .qbar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff4fd8,#9b5cff)}
.arc-fight .qo{display:grid;gap:8px}
.arc-fight .qo button{min-height:50px;border-radius:12px;border:2px solid rgba(255,79,216,.5);background:rgba(70,16,100,.7);color:#fff;font-size:17px;font-weight:600;text-align:left;padding:8px 12px;cursor:pointer}
.arc-fight .qo button:hover{background:rgba(120,30,150,.8)}
.arc-fight .qo button.good{background:#1f7a4a;border-color:#5cff9d}
.arc-fight .qo button.bad{background:#7a1f3c;border-color:#ff6b8a}
.arc-fight .qo button:disabled{cursor:default}
.arc-fight .qr{margin-top:10px;font-size:16px;line-height:1.4;color:#f6e6ff}
.arc-fight .qr b.g{color:#7dffb0}.arc-fight .qr b.b{color:#ff8fb0}
.arc-fight .qr .btnp{min-height:48px;font-size:17px;margin-top:10px}
@media (max-width:520px){.arc-fight .qt{font-size:17px}.arc-fight .qo button{font-size:16px}.arc-fight .card h2{font-size:21px}.arc-fight .card .imgs img{height:66px}}
`;
  W.appendChild(st);
  const cv = document.createElement('canvas'); W.appendChild(cv);
  const ctx = cv.getContext('2d');
  const pad = document.createElement('div'); pad.className = 'fpad';
  pad.innerHTML = `<div class="grp mv"><span></span><button class="fb" data-h="up" aria-label="Saltar">▲</button><span></span><button class="fb" data-h="left" aria-label="Izquierda">◀</button><button class="fb" data-h="down" aria-label="Bloquear">🛡</button><button class="fb" data-h="right" aria-label="Derecha">▶</button></div>
<div class="grp ac"><button class="fb t" data-p="J">Golpe</button><button class="fb t" data-p="K">Fuerte</button><button class="fb t sp" data-p="L">Especial</button></div>`;
  W.appendChild(pad);
  const ov = document.createElement('div'); ov.className = 'ov'; W.appendChild(ov);
  root.appendChild(W);
  const isTouch = (window.matchMedia && matchMedia('(pointer:coarse)').matches) || ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
  if (isTouch) W.classList.add('touch');
  const spBtn = pad.querySelector('.sp');

  // ---------- listeners registry ----------
  const L = [];
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); L.push([t, ev, fn, o]); };

  // ---------- sizing ----------
  let LW = 800, LH = 450, SC = 1, DPR = 1, FLOOR = 400, bg = null;
  function resize() {
   const cw = Math.max(260, W.clientWidth || root.clientWidth || 800);
   const padH = W.classList.contains('touch') ? 130 : 0;
   let ch = cw >= 700 ? cw * 9 / 16 : cw * 1.15;
   ch = Math.min(ch, Math.max(260, window.innerHeight * 0.72 - padH));
   ch = Math.round(ch);
   LW = cw >= 700 ? 800 : Math.max(420, Math.min(560, cw * 1.15)); SC = cw / LW; LH = ch / SC; FLOOR = LH - 46;
   DPR = Math.min(2, window.devicePixelRatio || 1);
   cv.style.height = ch + 'px';
   cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
   buildBg();
   if (bee) { bee.y = Math.min(bee.y, FLOOR); if (!bee.vy) bee.y = FLOOR; }
   if (foe) { foe.y = FLOOR; }
  }
  function hexPath(c, x, y, r) { c.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + Math.PI / 6; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } c.closePath(); }
  function buildBg() {
   bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
   const c = bg.getContext('2d'); c.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0);
   const g = c.createLinearGradient(0, 0, 0, LH); g.addColorStop(0, '#07010f'); g.addColorStop(.55, SKY[0]); g.addColorStop(1, '#1a0629');
   c.fillStyle = g; c.fillRect(0, 0, LW, LH);
   // hex wall
   const r = 26, hw = r * Math.sqrt(3);
   for (let row = -1; row * r * 1.5 < FLOOR + 20; row++) for (let col = -1; col * hw < LW + hw; col++) {
    const x = col * hw + (row % 2 ? hw / 2 : 0), y = row * r * 1.5;
    hexPath(c, x, y, r - 2);
    const d = Math.hypot(x - LW / 2, y - FLOOR * .45) / LW;
    c.fillStyle = `rgba(${40 + (row * 7 + col * 13) % 20},8,60,${.35 + .2 * Math.max(0, .6 - d)})`; c.fill();
    c.strokeStyle = `rgba(190,60,255,${.12 + .25 * Math.max(0, .55 - d)})`; c.lineWidth = 1.2; c.stroke();
   }
   // glow center
   const rg = c.createRadialGradient(LW / 2, FLOOR - 150, 10, LW / 2, FLOOR - 150, LW * .55);
   rg.addColorStop(0, hexA(F ? F.col : '#ff4fd8', .35)); rg.addColorStop(.5, 'rgba(120,40,200,.15)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
   c.fillStyle = rg; c.fillRect(0, 0, LW, LH);
   // throne silhouette
   c.save(); c.translate(LW / 2, FLOOR); c.fillStyle = 'rgba(15,2,25,.9)'; c.strokeStyle = 'rgba(255,79,216,.55)'; c.lineWidth = 2;
   c.beginPath(); c.moveTo(-70, 0); c.lineTo(-70, -110); c.lineTo(-95, -150); c.lineTo(-50, -170); c.lineTo(-30, -215); c.lineTo(0, -240); c.lineTo(30, -215); c.lineTo(50, -170); c.lineTo(95, -150); c.lineTo(70, -110); c.lineTo(70, 0); c.closePath(); c.fill(); c.stroke();
   hexPath(c, 0, -175, 22); c.strokeStyle = F ? F.col : ACC; c.globalAlpha = .7; c.stroke(); c.globalAlpha = 1;
   c.restore();
   // pillars
   for (const px of [LW * .1, LW * .9]) {
    c.fillStyle = 'rgba(25,5,40,.95)'; c.fillRect(px - 16, 0, 32, FLOOR);
    c.fillStyle = 'rgba(255,79,216,.45)'; c.fillRect(px - 2, 0, 4, FLOOR);
    c.fillStyle = ACC; c.globalAlpha = .5; c.fillRect(px - 16, FLOOR - 8, 32, 3); c.globalAlpha = 1;
   }
   // floor
   const fg = c.createLinearGradient(0, FLOOR, 0, LH); fg.addColorStop(0, '#2a0b3e'); fg.addColorStop(1, '#0b0213');
   c.fillStyle = fg; c.fillRect(0, FLOOR, LW, LH - FLOOR);
   c.strokeStyle = ACC; c.globalAlpha = .8; c.lineWidth = 2; c.beginPath(); c.moveTo(0, FLOOR); c.lineTo(LW, FLOOR); c.stroke(); c.globalAlpha = 1;
   c.strokeStyle = 'rgba(255,79,216,.22)'; c.lineWidth = 1;
   for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(LW / 2 + i * 40, FLOOR); c.lineTo(LW / 2 + i * 110, LH); c.stroke(); }
   for (let k = 1; k < 4; k++) { const y = FLOOR + (LH - FLOOR) * (k * k) / 10; c.beginPath(); c.moveTo(0, y); c.lineTo(LW, y); c.stroke(); }
  }

  // ---------- input ----------
  const hold = {left: 0, right: 0, up: 0, down: 0};
  let presses = [];
  const KEYS = {ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', Space: 'up', ArrowDown: 'down', KeyS: 'down'};
  const ACT = {KeyJ: 'J', KeyK: 'K', KeyL: 'L'};
  on(window, 'keydown', e => {
   if (mode === 'q') { const n = {Digit1: 0, Digit2: 1, Digit3: 2, Numpad1: 0, Numpad2: 1, Numpad3: 2}[e.code]; if (n != null) { answerQ(n); e.preventDefault(); } return; }
   if (mode === 'start' || mode === 'over') return;
   const h = KEYS[e.code];
   if (h) { if (h === 'up' && !hold.up) presses.push('U'); hold[h] = 1; e.preventDefault(); }
   const a = ACT[e.code]; if (a && !e.repeat) { presses.push(a); e.preventDefault(); }
  });
  on(window, 'keyup', e => { const h = KEYS[e.code]; if (h) hold[h] = 0; });
  on(window, 'blur', () => { for (const k in hold) hold[k] = 0; });
  pad.querySelectorAll('.fb').forEach(b => {
   const h = b.dataset.h, p = b.dataset.p;
   const dn = e => { e.preventDefault(); W.classList.add('touch'); b.classList.add('on'); if (h) { if (h === 'up') presses.push('U'); hold[h] = 1; } if (p) presses.push(p); try { b.setPointerCapture(e.pointerId); } catch (_) {} };
   const up = e => { b.classList.remove('on'); if (h) hold[h] = 0; };
   on(b, 'pointerdown', dn); on(b, 'pointerup', up); on(b, 'pointercancel', up); on(b, 'lostpointercapture', up);
   on(b, 'contextmenu', e => e.preventDefault());
  });
  on(document, 'visibilitychange', () => { if (document.hidden && mode !== 'start' && mode !== 'over' && !paused) pause(); });

  // ---------- extra css ----------
  st.textContent += `
.arc-fight .qh canvas{width:56px;height:56px;flex:none;filter:drop-shadow(0 0 8px rgba(255,79,216,.7))}
.arc-fight .card canvas.pt{width:92px;height:92px}
.arc-fight .card .tw{display:flex;flex-wrap:wrap;justify-content:center;gap:4px;margin:6px 0}
.arc-fight .card .tw div{display:flex;flex-direction:column;align-items:center;font-size:11px;color:#e9d2ff;width:70px}
.arc-fight .card .tw canvas{width:56px;height:56px}
@media (max-width:520px){.arc-fight .card canvas.pt{width:70px;height:70px}}
`;
  function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }

  // ---------- rivals ----------
  const FOES = {
   nyx: {
    name: 'Nyx', full: 'Nyx, la reina oscura', base: 3, col: '#ff4fd8', col2: '#9b5cff', bar: '#c43be0', hw: 36, hh: 120, dh: 150, spd: 110,
    taunts: ['¿Para qué aprender a pensar si puedo pensar por ti?', 'Tu mente es mía', 'Ríndete, abejita'],
    hurt: ['¡Ay! Eso no estaba en mis datos', '¡Imposible!', 'Grr… insolente'],
    rwin: '¡Ja, ja! Tu mente es mía', rlose: '¡Esto no ha terminado!',
    vs: 'Mi trono se construyó con mentes que dejaron de pensar.',
    qMid: '¡Nyx se tambalea e intenta confundirte!',
    win: '¡Venciste a Nyx en su propio trono pensando con tu cabeza!',
    lose: 'Nyx ganó esta vez; bloquea sus ataques y piensa antes de responder para vencerla.',
    sup: 'Cetro del conocimiento prohibido',
    moves: {
     slash: {t: 'melee', w: [.46, .04, .24], a: .13, r: .45, rng: 104, dmg: 7.5, kb: 190, stun: .38},
     orb: {t: 'proj', w: [.5, .03, .32], r: .45, shots: D => [{kind: 'orb', spd: 250 + 25 * D, rad: 16, y: -52, dmg: 8}]},
     tele: {t: 'blink', fl: .65, where: 'behind', then: 'slash', cd: [6.5, .4]},
     super: {t: 'wave', w: [1, 0, 1], r: .8, spd: 520, h: 44, dmg: 20, armor: 1, cd: [11, .5]}
    },
    ai(d, r, can, D) { const A = .5 + .08 * D; if (d < 110) return r < A ? 'slash' : r < A + .2 ? 'out' : can('tele') ? 'tele' : 'in'; if (d < 280) return r < .3 ? 'orb' : r < .45 && can('tele') ? 'tele' : 'in'; return r < .5 ? 'orb' : r < .62 && can('tele') ? 'tele' : 'in'; },
    draw: (c, n, t) => drawQueen(c, n, t, false)
   },
   glitch: {
    name: 'Glitch', full: 'Glitch, el bug gigante', base: 1, col: '#39ff88', col2: '#ff3366', bar: '#2fd17a', hw: 50, hh: 78, dh: 100, spd: 165,
    taunts: ['Err0r 404: tu victoria no existe', 'Soy el fallo que nadie probó', 'Bzzt… ¡te voy a corromper!'],
    hurt: ['¡Excepción no controlada!', '¡Reiniciando… no!', 'Bzzt… ¡ay!'],
    rwin: '¡Bzzt! Sistema colapsado', rlose: 'Reintentando… reintentando…',
    vs: 'Un solo error en el código y todo el sistema tiembla.',
    qMid: '¡Glitch falla y escupe datos corruptos!',
    win: '¡Depuraste a Glitch: los errores de software se vencen probando y revisando con calma!',
    lose: 'Glitch te corrompió; revisa con calma, como cuando buscas errores en un programa.',
    moves: {
     bite: {t: 'melee', w: [.26, .015, .16], a: .1, r: .32, rng: 80, dmg: 5, kb: 120, stun: .3, lunge: 240},
     dash: {t: 'dash', n: [2, 3], spd: 470, dur: .16},
     blink: {t: 'blink', fl: .4, where: 'random', then: 'bite', cd: [3.2, .2]},
     spit: {t: 'proj', w: [.34, .01, .22], r: .35, shots: D => [-36, -58, -80].map(y => ({kind: 'pix', spd: 360 + 20 * D, rad: 7, y, dmg: 3}))}
    },
    ai(d, r, can) { if (d < 95) return r < .55 ? 'bite' : r < .75 ? 'dash' : 'out'; if (d < 250) return r < .3 ? 'dash' : r < .5 && can('blink') ? 'blink' : r < .7 ? 'spit' : 'in'; return r < .35 ? 'spit' : r < .55 && can('blink') ? 'blink' : 'dash'; },
    draw: (c, n, t) => drawGlitch(c, n, t)
   },
   spam: {
    name: 'Spamtron', full: 'Spamtron', base: 1, col: '#4f7dff', col2: '#ffcc33', bar: '#4f7dff', hw: 42, hh: 128, dh: 150, spd: 72,
    taunts: ['¡Felicidades! Ganaste un premio… haz clic aquí', '¡Tu cuenta será bloqueada! Responde ya', 'Oferta única: dame tu contraseña'],
    hurt: ['¡Mensaje rebotado!', '¡Marcado como spam!', '¡Mi bandeja se desborda!'],
    rwin: '¡Otro clic para mi colección!', rlose: 'Reenviando… a todos tus contactos…',
    vs: 'Mi bandeja está llena de premios falsos… todos para ti.',
    qMid: '¡Spamtron se sobrecarga y te manda un mensaje sospechoso!',
    win: '¡Venciste a Spamtron: no caíste en el correo basura ni en sus estafas!',
    lose: 'Spamtron te aplastó; desconfía de los premios fáciles y de los mensajes con prisa.',
    moves: {
     punch: {t: 'melee', w: [.52, .03, .34], a: .14, r: .5, rng: 108, dmg: 9, kb: 260, stun: .45, heavy: 1},
     env: {t: 'proj', w: [.45, .02, .32], r: .45, shots: D => [0, 1, 2].map(i => ({kind: 'env', spd: 150 + i * 75 + 8 * D, vy: -(330 + i * 50), g: 800, rad: 11, y: -100, dmg: 4.5}))},
     slam: {t: 'wave', w: [.9, .04, .62], r: .6, spd: 400, h: 34, dmg: 10, both: 1, unb: 1, warn: '¡Salta!', cd: [4.5, .2]},
     rush: {t: 'rush', w: [.62, .03, .42], r: .5, spd: 360, sd: 20, dur: 1.0, dmg: 11, unb: 1, armor: 1, warn: '¡Salta!', cd: [5, .3]}
    },
    ai(d, r, can) { if (d < 112) return r < .45 ? 'punch' : r < .65 && can('slam') ? 'slam' : 'out'; if (d < 300) return r < .35 ? 'env' : r < .55 && can('rush') ? 'rush' : r < .7 && can('slam') ? 'slam' : 'in'; return r < .55 ? 'env' : r < .75 && can('rush') ? 'rush' : 'in'; },
    draw: (c, n, t) => drawSpam(c, n, t)
   },
   deepfake: {
    name: 'Deepfake', full: 'Deepfake, la copia oscura', base: 2, col: '#33e0ff', col2: '#ff2a6d', bar: '#2bb6d6', hw: 30, hh: 86, dh: 110, spd: 140,
    taunts: ['Yo soy la verdadera Bee.AI', 'Si se ve real, debe ser real… ¿o no?', 'Copio tu cara, tu voz y tus golpes'],
    hurt: ['¡Mi imagen se distorsiona!', '¡Detectaste un píxel falso!', '¡No mires tan de cerca!'],
    rwin: 'Nadie notó la diferencia', rlose: 'Ajustando mi disfraz…',
    vs: '¿Cuál de las dos es la verdadera? Nadie lo sabrá.',
    qMid: '¡Deepfake parpadea e intenta engañarte!',
    win: '¡Desenmascaraste a Deepfake: el contenido falso se vence verificando los detalles!',
    lose: 'Deepfake te engañó; fíjate en los detalles para distinguir lo real de lo falso.',
    moves: {
     copy: {t: 'copy'},
     claw: {t: 'melee', w: [.36, .02, .22], a: .11, r: .35, rng: 86, dmg: 6, kb: 150, stun: .32},
     shot: {t: 'proj', w: [.4, .02, .26], r: .4, shots: D => [{kind: 'dbuzz', spd: 330 + 20 * D, rad: 12, y: -55, dmg: 6}]},
     clone: {t: 'clone', w: [.45, 0, .45], r: .2, cd: [9, .5]}
    },
    ai(d, r, can, D, n) { if (!n.clone && can('clone') && r < .3) return 'clone'; const r2 = Math.random(); if (d < 110) return r2 < .45 ? 'copy' : r2 < .72 ? 'claw' : 'out'; return r2 < .4 ? 'shot' : r2 < .55 && bee.lastAtk === 'L' ? 'copy' : 'in'; },
    draw: (c, n, t) => drawFake(c, n, t, true)
   },
   sesgo: {
    name: 'Sesgo', full: 'Sesgo, el juez inclinado', base: 3, col: '#d4af37', col2: '#5fd4ff', bar: '#d4af37', hw: 34, hh: 132, dh: 170, spd: 95,
    taunts: ['Mis datos dicen que pierdes, y mis datos nunca fallan', 'Solo escucho a quienes se parecen a mí', 'La balanza siempre se inclina a mi favor'],
    hurt: ['¡Objeción!', '¡Esos datos no estaban en mi muestra!', '¡Mi balanza se desequilibra!'],
    rwin: 'Veredicto: culpable de pensar', rlose: 'Exijo revisar los datos…',
    vs: 'Juzgo con datos incompletos… y siempre tengo razón.',
    qMid: '¡Sesgo pierde el equilibrio e intenta inclinar tu juicio!',
    win: '¡Equilibraste la balanza: venciste a Sesgo revisando que los datos sean justos y completos!',
    lose: 'Sesgo inclinó la balanza; recuerda que los datos incompletos llevan a juicios injustos.',
    moves: {
     heavy: {t: 'proj', w: [.5, .02, .34], r: .45, shots: D => [{kind: 'hob', spd: 170 + 12 * D, rad: 22, y: -50, dmg: 10, heavy: 1}]},
     light: {t: 'proj', w: [.32, .01, .2], r: .3, shots: D => [{kind: 'lob', spd: 430 + 20 * D, rad: 9, y: -92, dmg: 5}]},
     pull: {t: 'pull', w: [.35, 0, .35], dur: 1.1, force: 150, then: 'gavel', cd: [6, .4]},
     gavel: {t: 'melee', gb: 1, warn: '!', w: [.74, .03, .52], a: .14, r: .55, rng: 116, dmg: 11, kb: 300, stun: .5, kd: 1, heavy: 1}
    },
    ai(d, r, can) { if (d < 120) return r < .35 ? 'gavel' : r < .6 ? 'out' : r < .8 ? 'light' : 'heavy'; return r < .35 ? 'heavy' : r < .65 ? 'light' : r < .85 && can('pull') ? 'pull' : (d < 220 ? 'out' : null); },
    draw: (c, n, t) => drawJudge(c, n, t)
   },
   eco: {
    name: 'El Eco de Nyx', full: 'El Eco de Nyx', base: 5, col: '#ffd36b', col2: '#b47cff', bar: '#d8a8ff', hw: 36, hh: 120, dh: 150, spd: 130,
    taunts: ['Soy lo que queda cuando nadie pregunta', 'Nací de respuestas que nadie verificó', 'Cada atajo que tomas me hace más fuerte'],
    hurt: ['Tu luz… me deshace', '¿Preguntas? Odio las preguntas', '¡No mires mi origen!'],
    rwin: 'Repite conmigo… sin pensar', rlose: 'Un eco nunca se apaga del todo…',
    vs: 'Antes de Nyx hubo un eco: mentes que repetían sin pensar.',
    qMid: '¡El Eco se desvanece y te susurra dudas!',
    win: '¡Disipaste al Eco de Nyx: descubriste que nació de repetir sin pensar!',
    lose: 'El Eco de Nyx te venció; cuestionar y verificar es la luz que lo deshace.',
    sup: 'Resonancia del olvido', supEvery: 1, reflect: .45,
    moves: {
     slash: {t: 'melee', w: [.34, .025, .2], a: .12, r: .38, rng: 104, dmg: 7, kb: 190, stun: .36},
     orb2: {t: 'proj', w: [.42, .02, .28], r: .4, shots: D => [{kind: 'orb', spd: 300 + 20 * D, rad: 15, y: -52, dmg: 6}, {kind: 'orb', spd: 240 + 20 * D, rad: 15, y: -96, dmg: 6}]},
     tele: {t: 'blink', fl: .5, where: 'behind', then: 'slash', cd: [4, .3]},
     super: {t: 'wave', w: [1, 0, 1], r: .8, spd: 560, h: 44, dmg: 18, armor: 1, cd: [9, .4]}
    },
    ai(d, r, can) { if (d < 110) return r < .6 ? 'slash' : can('tele') ? 'tele' : 'out'; return r < .45 ? 'orb2' : r < .7 && can('tele') ? 'tele' : 'in'; },
    draw: (c, n, t) => drawQueen(c, n, t, true)
   }
  };
  const IDS = Object.keys(FOES);
  const TOWER = api.mode === 'tower';
  let LIST = TOWER ? (Array.isArray(api.foes) && api.foes.length ? api.foes : ['glitch', 'spam', 'deepfake', 'sesgo', 'nyx', 'eco']) : [api.foe || 'nyx'];
  LIST = LIST.filter(id => FOES[id]); if (!LIST.length) LIST = ['nyx'];

  // ---------- state ----------
  let mode = 'start', paused = false, modeT = 0, round = 1, beeWins = 0, nyxWins = 0, timer = 60;
  let rightAns = 0, dmgDealt = 0, maxCombo = 0, combo = 0, comboT = 0, midAsked = false, qi = 0;
  let hitstop = 0, shake = 0, banner = null, bubble = null, tauntT = 6, floatTxt = [], parts = [], projs = [], ended = false;
  let rafId = 0, last = 0, q = null, overT = 0, matchWin = false, tapped = false;
  let fi = 0, F = null, DIFF = 0, DM = 1, fightsWon = 0, roundsTotal = 0, carryHp = null, lastBeeHp = 100;
  let nyxBonus = 0, beeBonusNext = 0, pendMeter = false;
  const mkF = (x, isBee) => ({x, y: FLOOR, vy: 0, kx: 0, face: isBee ? 1 : -1, hp: 100, st: 'idle', t: 0, inv: 0, flash: 0, atk: null, buf: null, lean: 0, sq: 0, alpha: 1, cd: {}, think: 1});
  let bee = null, foe = null, meter = 0, chain = [];
  const ATK = {
   J: {s: .06, a: .09, r: .15, dmg: 4, rng: 74, kb: 80, stun: .28},
   K: {s: .2, a: .1, r: .3, dmg: 9, rng: 90, kb: 240, stun: .4, heavy: 1},
   F: {s: .1, a: .12, r: .35, dmg: 13, rng: 96, kb: 330, stun: .5, heavy: 1, kd: 1},
   L: {s: .22, a: 0, r: .35, dmg: 0}
  };
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function startFight() {
   F = FOES[LIST[fi]];
   DIFF = Math.max(0, Math.min(5, F.base + DIFF0 * .5)); DM = .85 + .07 * DIFF;
   beeWins = 0; nyxWins = 0; round = 1; midAsked = false; meter = 0; nyxBonus = 0; beeBonusNext = 0; pendMeter = false;
   buildBg(); resetRound();
   mode = 'vs'; modeT = 0; tapped = false; presses = []; banner = null; bubble = null;
   SFX.boss();
  }
  function resetRound() {
   const lastAtk = bee ? bee.lastAtk : null;
   bee = mkF(LW * .28, 1); foe = mkF(LW * .72, 0); bee.lastAtk = lastAtk;
   let bh = 100; if (round === 1 && carryHp != null) { bh = carryHp; carryHp = null; }
   bee.hp = bh + beeBonusNext; foe.hp = 100 + nyxBonus;
   beeBonusNext = 0; nyxBonus = 0;
   if (pendMeter) { meter = 100; pendMeter = false; }
   projs = []; parts = []; floatTxt = []; combo = 0; timer = 60; bubble = null; tauntT = 5 + Math.random() * 4;
   foe.think = 1.2; foe.cd = {tele: 3, blink: 2, super: 4, clone: 3, pull: 3, rush: 2.5, slam: 2}; chain = []; foe.clone = null;
   for (const k in hold) hold[k] = 0; presses = [];
  }

  // ---------- helpers ----------
  const rnd = (a, b) => a + Math.random() * (b - a);
  function burst(x, y, col, n, sp, sz) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = rnd(sp * .3, sp); parts.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: rnd(.3, .7), max: .7, col, sz: rnd(sz * .5, sz)}); } }
  function ftxt(x, y, s, col) { floatTxt.push({x, y, s, col, t: 0}); }
  function say(s, d) { bubble = {s, t: d || 2.4}; }
  function setBanner(s, sub, d, col) { banner = {s, sub, t: 0, d: d || 1.6, col: col || '#fff'}; }

  function beeBox() { return {x1: bee.x - 30, x2: bee.x + 30, y1: bee.y - (bee.st === 'block' ? 72 : 86), y2: bee.y}; }
  function foeBox() { return {x1: foe.x - F.hw, x2: foe.x + F.hw, y1: foe.y - F.hh, y2: foe.y}; }
  function cloneBox() { const c = foe.clone; return {x1: c.x - F.hw, x2: c.x + F.hw, y1: FLOOR - F.hh, y2: FLOOR}; }
  const ov2 = (a, b) => a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
  function popClone() { const c = foe.clone; if (!c) return; burst(c.x, FLOOR - 50, F.col, 22, 300, 5); burst(c.x, FLOOR - 50, F.col2, 10, 200, 4); ftxt(c.x, FLOOR - 120, '¡Era falso!', '#9ff3ff'); foe.clone = null; SFX.click(); }

  function damage(tgt, isBee, d, srcX) {
   if (tgt.inv > 0 || tgt.st === 'down' || mode !== 'fight') return false;
   const dir = Math.sign(tgt.x - srcX) || (isBee ? -1 : 1);
   const tryBlock = isBee ? (tgt.st === 'block') : (tgt.st === 'guard');
   const blocking = tryBlock && !d.unb && !d.gb;
   let dmg = d.dmg;
   if (blocking) {
    dmg *= .2; tgt.kx = dir * d.kb * .45; tgt.flash = .06;
    burst(tgt.x - dir * 26, tgt.y - 55, isBee ? '#ffd24a' : F.col2, 10, 220, 4);
    ftxt(tgt.x, tgt.y - 130, 'Bloqueo', isBee ? '#ffe9a6' : '#e0b3ff'); SFX.click(); hitstop = .04; shake = Math.max(shake, 3);
   } else {
    if (tryBlock && d.gb) { ftxt(tgt.x, tgt.y - 140, '¡Guardia rota!', '#ff8f8f'); }
    tgt.kx = dir * d.kb; tgt.flash = .12;
    const armored = !isBee && tgt.st === 'mv' && tgt.M && tgt.M.armor;
    if (armored) { tgt.kx *= .15; }
    else if (d.kd) { tgt.st = 'down'; tgt.t = .85; tgt.atk = null; tgt.vy = -260; tgt.y = Math.min(tgt.y, FLOOR - 1); }
    else { tgt.st = 'hit'; tgt.t = d.stun; tgt.atk = null; }
    burst(tgt.x - dir * 10, tgt.y - 60, isBee ? F.col2 : '#ffc93a', d.heavy ? 22 : 12, d.heavy ? 380 : 260, d.heavy ? 6 : 4);
    burst(tgt.x - dir * 10, tgt.y - 60, '#ffffff', 5, 200, 3);
    hitstop = d.heavy ? .1 : .06; shake = Math.max(shake, d.heavy ? 10 : 5);
    SFX.hit();
   }
   dmg = Math.round(dmg * 10) / 10;
   tgt.hp = Math.max(0, tgt.hp - dmg);
   ftxt(tgt.x + rnd(-10, 10), tgt.y - 110, '-' + Math.max(1, Math.round(dmg)), isBee ? '#ff8fd8' : '#ffe066');
   if (isBee) { meter = Math.min(100, meter + dmg * 1.6); combo = 0; }
   else {
    dmgDealt += dmg; meter = Math.min(100, meter + dmg * 2.4);
    if (!blocking) {
     tgt.hc = (tgt.hc || 0) + 1; tgt.hcT = 1.6;
     if (tgt.hc >= 7 - Math.floor(DIFF / 2) && tgt.st === 'hit') { tgt.hc = 0; tgt.st = 'burst'; tgt.t = 0; tgt.done = false; tgt.inv = .5; }
     combo = comboT > 0 ? combo + 1 : 1; comboT = 1.0; maxCombo = Math.max(maxCombo, combo); if (combo >= 2) ftxt(foe.x, foe.y - F.hh - 30, combo + ' golpes', '#7dffea');
    }
    if (Math.random() < .25 && !bubble) say(pick(F.hurt), 1.6);
   }
   if (tgt.hp <= 0) roundOver(isBee ? 'nyx' : 'bee', 'ko');
   return true;
  }

  // ---------- Bee ----------
  function startAtk(k) {
   const now = elapsed;
   if (k === 'L') {
    if (meter < 100) { ftxt(bee.x, bee.y - 120, 'Falta energía especial', '#ffe9a6'); return; }
    meter = 0; bee.st = 'atk'; bee.atk = {k: 'L', t: 0, done: false}; bee.lastAtk = 'L'; SFX.power(); return;
   }
   let kind = k;
   chain = chain.filter(c => now - c.t < 2);
   chain.push({k, t: now});
   const n = chain.length;
   if (k === 'K' && n >= 3 && chain[n - 2].k === 'J' && chain[n - 3].k === 'J' && now - chain[n - 2].t <= .6 && chain[n - 2].t - chain[n - 3].t <= .6) { kind = 'F'; chain = []; }
   bee.st = 'atk'; bee.atk = {k: kind, t: 0, done: false}; bee.buf = null; bee.lastAtk = kind;
   SFX.whoosh();
  }
  function updBee(dt) {
   const b = bee, G = 1800;
   b.inv = Math.max(0, b.inv - dt); b.flash -= dt;
   if (b.y < FLOOR || b.vy < 0) { b.vy += G * dt; b.y += b.vy * dt; if (b.y >= FLOOR) { b.y = FLOOR; b.vy = 0; b.sq = .25; } }
   b.x += b.kx * dt; b.kx *= Math.pow(.004, dt);
   b.sq = Math.max(0, b.sq - dt);
   const ground = b.y >= FLOOR - .5;
   if (b.st === 'hit' || b.st === 'down') {
    b.t -= dt; if (b.t <= 0 && (b.st === 'hit' || ground)) { if (b.st === 'down') b.inv = .9; b.st = 'idle'; }
   } else if (b.st === 'atk') {
    const A = b.atk, d = ATK[A.k]; A.t += dt;
    for (const p of presses) if (p === 'J' || p === 'K') b.buf = p;
    if (A.k === 'L') {
     if (!A.done && A.t >= d.s) { A.done = true; projs.push({x: b.x + b.face * 40, y: b.y - 55, vx: b.face * 560, vy: 0, r: 18, own: 'bee', dmg: 16, kind: 'honey', life: 2}); shake = 4; }
    } else if (!A.done && A.t >= d.s && A.t <= d.s + d.a) {
     const hb = {x1: Math.min(b.x, b.x + b.face * d.rng), x2: Math.max(b.x, b.x + b.face * d.rng), y1: b.y - 84, y2: b.y - 18};
     if (ov2(hb, foeBox())) { A.done = true; damage(foe, false, d, b.x); }
     else if (foe.clone && ov2(hb, cloneBox())) { A.done = true; popClone(); }
    }
    if (b.st === 'atk') {
     if (b.buf && (A.t >= d.s + d.a)) { const k = b.buf; b.buf = null; startAtk(k); }
     else if (A.t >= d.s + d.a + d.r) { b.st = 'idle'; b.atk = null; }
    }
   } else {
    if (hold.down && ground) { b.st = 'block'; }
    else {
     b.st = 'idle';
     const mv = (hold.right ? 1 : 0) - (hold.left ? 1 : 0);
     b.x += mv * 230 * dt; if (mv) b.st = 'walk';
    }
    for (const p of presses) {
     if (p === 'U' && ground && b.st !== 'block') { b.vy = -640; b.y -= 1; SFX.whoosh(); b.sq = 0; }
     else if (p === 'J' || p === 'K' || p === 'L') { if (b.st === 'block' && p !== 'L') continue; startAtk(p); break; }
    }
   }
   if (b.st !== 'atk' && b.st !== 'down') {
    let tx = foe.x; if (foe.clone && Math.abs(foe.clone.x - b.x) < Math.abs(foe.x - b.x)) tx = foe.clone.x;
    b.face = tx >= b.x ? 1 : -1;
   }
   b.x = Math.max(48, Math.min(LW - 48, b.x));
   b.lean += ((b.st === 'atk' ? .22 : b.st === 'walk' ? .08 : b.st === 'hit' ? -.3 : 0) - b.lean) * Math.min(1, dt * 14);
  }

  // ---------- rival AI ----------
  function endMove() { const n = foe; n.st = 'idle'; n.mv = null; n.M = null; n.think = Math.max(.1, rnd(.3, .8) * (1.1 - .1 * DIFF)); }
  function foeDo(name) {
   const n = foe, M = F.moves[name]; if (!M) return;
   n.st = 'mv'; n.mv = name; n.M = M; n.t = 0; n.done = false; n.sw = 0;
   n.wind = M.w ? Math.max(M.w[2], M.w[0] - M.w[1] * DIFF) : 0;
   if (M.cd) n.cd[name] = Math.max(1.5, M.cd[0] - M.cd[1] * DIFF) * rnd(.85, 1.15);
   if (M.t === 'wave' && !M.unb) { say('¡' + F.sup + '!', 1.4); SFX.boss(); }
   if (M.warn && M.warn.length > 1) say(M.warn, .9);
   if (M.t === 'blink') SFX.whoosh();
   if (M.t === 'dash') { n.dn = M.n[0] + Math.floor(Math.random() * (M.n[1] - M.n[0] + 1)); n.dt = 0; }
   if (M.t === 'copy') {
    const k = bee.lastAtk; if (!k) { foeDo('claw'); return; }
    if (k === 'L') { n.M = {t: 'proj', r: .4, shots: () => [{kind: 'dhoney', spd: 470, rad: 16, y: -55, dmg: 12, kd: 1}]}; n.wind = .42; }
    else { const a = ATK[k]; n.M = {t: 'melee', a: a.a + .03, r: a.r + .18, rng: a.rng, dmg: a.dmg * .85, kb: a.kb, stun: a.stun, kd: a.kd, heavy: a.heavy}; n.wind = a.s + .22; }
    n.mv = 'copy'; say('Copiado: ' + {J: 'golpe rápido', K: 'golpe fuerte', F: 'tu combo', L: 'Rayo de miel'}[k], 1.3);
   }
  }
  function updFoe(dt) {
   const n = foe;
   n.inv = Math.max(0, n.inv - dt); n.flash -= dt;
   if (n.y < FLOOR || n.vy < 0) { n.vy += 1800 * dt; n.y += n.vy * dt; if (n.y >= FLOOR) { n.y = FLOOR; n.vy = 0; } }
   n.x += n.kx * dt; n.kx *= Math.pow(.004, dt);
   for (const k in n.cd) n.cd[k] -= dt;
   n.think -= dt; n.hcT = (n.hcT || 0) - dt; if (n.hcT <= 0) n.hc = 0;
   const dx = bee.x - n.x, dist = Math.abs(dx);
   const free = n.st === 'idle' || n.st === 'walk';
   if (free) n.face = dx >= 0 ? 1 : -1;
   n.alpha = 1;
   switch (n.st) {
    case 'hit': n.t -= dt; if (n.t <= 0) { n.st = 'idle'; n.think = Math.max(.15, .5 - .06 * DIFF); } break;
    case 'down': n.t -= dt; if (n.t <= 0 && n.y >= FLOOR - .5) { n.st = 'idle'; n.inv = .7; n.think = .4; } break;
    case 'burst':
     n.t += dt; n.inv = Math.max(n.inv, .2);
     if (!n.done && n.t >= .12) { n.done = true; burst(n.x, n.y - 60, F.col, 30, 420, 5); shake = 8; SFX.power(); say('¡Basta! ¡Aléjate!', 1.4); if (dist < 150) damage(bee, true, {dmg: 3 * DM, kb: 420, stun: .35}, n.x); }
     if (n.t >= .5) { n.st = 'idle'; n.done = false; n.think = .3; }
     break;
    case 'guard': n.t -= dt; if (n.t <= 0) { n.st = 'idle'; n.think = .2; } break;
    case 'mv': runMove(n, dt, dx, dist); break;
    case 'walk':
     n.t -= dt; n.x += n.dir * (F.spd + 14 * DIFF) * dt * (LIST[fi] === 'glitch' ? (1 + Math.sin(elapsed * 23) * .6) : 1);
     if (n.t <= 0 || (n.dir === Math.sign(dx) && dist < F.hw + 50)) { n.st = 'idle'; n.think = Math.min(n.think, .12); }
     if (free && n.think > 0) break;
    // fallthrough
    case 'idle':
     if (n.think <= 0) {
      const r = Math.random();
      n.think = (1.05 - .1 * DIFF) * rnd(.7, 1.3);
      let a;
      if (F.moves.super && (round === 3 || F.supEvery) && !(n.cd.super > 0) && r < .4) a = 'super';
      else a = F.ai(dist, Math.random(), k => !(n.cd[k] > 0), DIFF, n);
      if (a === 'in' || a === 'out') { n.st = 'walk'; n.dir = (a === 'in' ? 1 : -1) * (Math.sign(dx) || 1); n.t = rnd(.4, 1.0); }
      else if (a) foeDo(a);
     }
     break;
   }
   // reactive guard
   if ((n.st === 'idle' || n.st === 'walk') && bee.st === 'atk' && bee.atk && bee.atk.t < .03 && dist < 120 && Math.random() < .05 + .04 * DIFF) { n.st = 'guard'; n.t = .45; }
   n.x = Math.max(74, Math.min(LW - 74, n.x));
   // clone
   const c = n.clone;
   if (c) {
    c.t -= dt; const cdx = bee.x - c.x; c.face = cdx >= 0 ? 1 : -1;
    if (Math.abs(cdx) > 95) c.x += Math.sign(cdx) * 90 * dt;
    c.sw -= dt; if (c.sw < -1.4) c.sw = .35;
    if (c.t <= 0) popClone();
   }
   // push apart
   const md = F.hw + 22;
   if (Math.abs(bee.x - n.x) < md && bee.y > FLOOR - 70 && !(n.st === 'mv' && n.M && (n.M.t === 'blink' || n.M.t === 'rush'))) {
    const s = Math.sign(bee.x - n.x) || 1, o = (md - Math.abs(bee.x - n.x)) / 2;
    bee.x += s * o; n.x -= s * o;
    if (bee.x < 48 || bee.x > LW - 48) { bee.x = Math.max(48, Math.min(LW - 48, bee.x)); n.x = bee.x - s * md; }
   }
   const ph = phase(n);
   n.lean += ((ph === 'act' ? .2 : ph === 'wind' ? -.12 : n.st === 'hit' ? -.25 : 0) - n.lean) * Math.min(1, dt * 12);
  }
  function phase(n) {
   if (n.st !== 'mv' || !n.M) return null;
   const M = n.M;
   if (M.t === 'melee') return n.t < n.wind ? 'wind' : n.t < n.wind + M.a ? 'act' : 'rec';
   if (M.t === 'proj' || M.t === 'wave' || M.t === 'clone' || M.t === 'pull') return n.t < n.wind ? 'wind' : 'rec';
   if (M.t === 'rush') return n.t < n.wind ? 'wind' : n.t < n.wind + M.dur ? 'act' : 'rec';
   return null;
  }
  function runMove(n, dt, dx, dist) {
   const M = n.M; n.t += dt;
   switch (M.t) {
    case 'melee':
     if (n.t >= n.wind && n.t <= n.wind + M.a) {
      if (M.lunge) n.x += n.face * M.lunge * dt;
      if (!n.sw) { n.sw = 1; SFX.whoosh(); }
      if (!n.done) {
       const hb = {x1: Math.min(n.x, n.x + n.face * M.rng), x2: Math.max(n.x, n.x + n.face * M.rng), y1: n.y - Math.min(F.hh, 112), y2: n.y - 12};
       if (ov2(hb, beeBox())) { n.done = true; damage(bee, true, {dmg: M.dmg * DM, kb: M.kb, stun: M.stun, kd: M.kd, heavy: M.heavy, gb: M.gb}, n.x); }
      }
      if (M.gb && !n.sh) { n.sh = 1; shake = 9; burst(n.x + n.face * 80, FLOOR - 4, F.col, 18, 260, 5); }
     }
     if (n.t >= n.wind + M.a + M.r) { n.sh = 0; endMove(); }
     break;
    case 'proj':
     if (!n.done && n.t >= n.wind) {
      n.done = true;
      for (const s of M.shots(DIFF)) projs.push({x: n.x + n.face * 44, y: n.y + s.y, vx: n.face * s.spd, vy: s.vy || 0, g: s.g || 0, r: s.rad, own: 'foe', dmg: s.dmg * DM, kind: s.kind, life: 4, kd: s.kd, heavy: s.heavy});
      SFX.power();
     }
     if (n.t >= n.wind + M.r) endMove();
     break;
    case 'blink':
     n.alpha = (Math.floor(n.t * 22) % 2) ? .25 : .9;
     if (Math.random() < .6) parts.push({x: n.x + rnd(-30, 30), y: n.y - rnd(0, F.hh), vx: rnd(-30, 30), vy: -rnd(40, 120), life: .5, max: .5, col: F.col2, sz: rnd(2, 5)});
     if (n.t >= M.fl) {
      let nx;
      if (M.where === 'behind' || Math.random() < .4) { nx = bee.x - bee.face * 85; if (nx < 60 || nx > LW - 60) nx = bee.x + bee.face * 85; }
      else { nx = rnd(70, LW - 70); if (Math.abs(nx - bee.x) < 110) nx = bee.x + (nx > bee.x ? 110 : -110); }
      burst(n.x, n.y - 50, F.col2, 16, 220, 4);
      n.x = Math.max(74, Math.min(LW - 74, nx)); n.face = bee.x >= n.x ? 1 : -1;
      burst(n.x, n.y - 50, F.col, 16, 220, 4);
      foeDo(M.then); n.wind = Math.max(.3, n.wind);
     }
     break;
    case 'wave':
     if (Math.random() < .8) parts.push({x: n.x + rnd(-50, 50), y: n.y - rnd(0, 150), vx: rnd(-20, 20), vy: -rnd(60, 160), life: .6, max: .6, col: Math.random() < .5 ? F.col : F.col2, sz: rnd(2, 6)});
     if (!n.done) shake = Math.max(shake, n.t * 3);
     if (!n.done && n.t >= n.wind) {
      n.done = true; shake = 12; SFX.boss();
      for (const d of M.both ? [-1, 1] : [n.face]) projs.push({x: n.x + d * 50, y: FLOOR, vx: d * M.spd, vy: 0, r: 0, w: 46, h: M.h, own: 'foe', dmg: M.dmg * DM, kind: M.unb ? 'shock' : 'wave', unb: M.unb, kd: 1, heavy: 1, life: 3});
     }
     if (n.t >= n.wind + M.r) endMove();
     break;
    case 'dash':
     n.dt -= dt;
     if (n.dt <= 0) {
      if (n.dn-- <= 0) { endMove(); n.think = .05; break; }
      n.dt = M.dur; const s = Math.sign(dx) || 1; n.ddir = Math.random() < .7 ? s : -s; n.face = s;
      burst(n.x, n.y - 40, F.col2, 6, 160, 4);
     }
     n.x += n.ddir * M.spd * dt;
     if (Math.random() < .7) parts.push({x: n.x - n.ddir * 40, y: n.y - rnd(10, 70), vx: 0, vy: 0, life: .25, max: .25, col: Math.random() < .5 ? F.col : F.col2, sz: 6});
     break;
    case 'rush':
     if (n.t >= n.wind && n.t < n.wind + M.dur) {
      n.x += n.face * (M.spd + M.sd * DIFF) * dt;
      if (Math.random() < .8) parts.push({x: n.x - n.face * 40, y: FLOOR - rnd(0, 20), vx: -n.face * 80, vy: -rnd(20, 80), life: .4, max: .4, col: '#c9d4ff', sz: rnd(3, 6)});
      if (!n.done) {
       const hb = {x1: n.x - F.hw - 8, x2: n.x + F.hw + 8, y1: n.y - 90, y2: n.y};
       if (ov2(hb, beeBox())) { n.done = true; damage(bee, true, {dmg: M.dmg * DM, kb: 360, stun: .5, kd: 1, heavy: 1, unb: 1}, n.x); ftxt(bee.x, bee.y - 140, '¡Atrapada!', '#ffcc33'); }
      }
      if (n.x <= 53 || n.x >= LW - 53 || (n.face * (n.x - bee.x) > 150)) n.t = n.wind + M.dur;
     }
     if (n.t >= n.wind + M.dur + M.r) endMove();
     break;
    case 'pull':
     if (n.t >= n.wind && n.t < n.wind + M.dur) {
      const d = Math.sign(n.x - bee.x) || 1;
      if (Math.abs(n.x - bee.x) > 100 && bee.st !== 'down') bee.x += d * (M.force + 12 * DIFF) * dt;
      if (Math.random() < .6) parts.push({x: bee.x - d * rnd(20, 60), y: bee.y - rnd(10, 80), vx: d * 160, vy: 0, life: .35, max: .35, col: F.col, sz: 3});
     }
     if (n.t >= n.wind + M.dur) foeDo(M.then);
     break;
    case 'clone':
     if (!n.done && n.t >= n.wind) {
      n.done = true;
      let cx = bee.x + (bee.x - n.x); if (cx < 70 || cx > LW - 70) cx = rnd(70, LW - 70);
      if (Math.abs(cx - n.x) < 80) cx = n.x + (cx > n.x ? 120 : -120);
      cx = Math.max(60, Math.min(LW - 60, cx));
      if (Math.random() < .5) { const tmp = n.x; n.x = cx; cx = tmp; }
      n.clone = {x: cx, t: 7, face: -1, sw: 0};
      burst(n.x, n.y - 50, F.col, 18, 240, 4); burst(cx, FLOOR - 50, F.col, 18, 240, 4);
      SFX.whoosh(); say('¿Cuál es la verdadera?', 1.5);
     }
     if (n.t >= n.wind + M.r) endMove();
     break;
    default: endMove();
   }
  }

  function updProjs(dt) {
   for (const p of projs) {
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    if (p.kind === 'env') { p.rot = (p.rot || 0) + dt * 8; if (p.y >= FLOOR - 6) { p.life = 0; burst(p.x, FLOOR - 6, '#ffffff', 6, 120, 3); } }
    if ((p.kind === 'honey' || p.kind === 'rhoney') && Math.random() < .7) parts.push({x: p.x, y: p.y + rnd(-8, 8), vx: -p.vx * .1, vy: rnd(-30, 30), life: .35, max: .35, col: p.kind === 'honey' ? '#ffc93a' : '#b47cff', sz: rnd(2, 5)});
    if ((p.kind === 'orb' || p.kind === 'dbuzz' || p.kind === 'hob' || p.kind === 'dhoney') && Math.random() < .5) parts.push({x: p.x, y: p.y + rnd(-6, 6), vx: -p.vx * .1, vy: rnd(-20, 20), life: .4, max: .4, col: F.col2, sz: rnd(2, 4)});
    if ((p.kind === 'wave' || p.kind === 'shock') && Math.random() < .9) parts.push({x: p.x + rnd(-20, 20), y: FLOOR - rnd(0, 40), vx: 0, vy: -rnd(60, 160), life: .4, max: .4, col: p.kind === 'shock' ? F.col2 : F.col, sz: rnd(2, 6)});
    if (p.x < -60 || p.x > LW + 60) p.life = 0;
    if (p.life <= 0) continue;
    if (p.own === 'bee') {
     if (F.reflect && !p.rf && Math.abs(p.x - foe.x) < 120 && (foe.st === 'idle' || foe.st === 'walk')) {
      p.rf = 1;
      if (Math.random() < F.reflect) { p.vx = -p.vx * .9; p.own = 'foe'; p.kind = 'rhoney'; p.dmg = 12 * DM; p.kd = 1; say('¡Reflejo!', 1); burst(p.x, p.y, F.col, 16, 260, 4); SFX.power(); continue; }
     }
     const nb = foeBox();
     if (p.x + p.r > nb.x1 && p.x - p.r < nb.x2 && p.y > nb.y1 && p.y < nb.y2) { p.life = 0; damage(foe, false, {dmg: p.dmg, kb: 300, stun: .6, heavy: 1, kd: 1}, p.x - p.vx); burst(p.x, p.y, '#ffc93a', 26, 420, 6); }
     else if (foe.clone) { const cb = cloneBox(); if (p.x + p.r > cb.x1 && p.x - p.r < cb.x2 && p.y > cb.y1 && p.y < cb.y2) { p.life = 0; popClone(); } }
    } else {
     const bb = beeBox();
     const wv = p.kind === 'wave' || p.kind === 'shock';
     const hit = wv ? (p.x + p.w / 2 > bb.x1 && p.x - p.w / 2 < bb.x2 && FLOOR - p.h < bb.y2) : (p.x + p.r > bb.x1 && p.x - p.r < bb.x2 && p.y + p.r > bb.y1 && p.y - p.r < bb.y2);
     if (hit) { p.life = 0; damage(bee, true, {dmg: p.dmg, kb: p.kd ? 340 : 200, stun: p.kd ? .6 : .4, heavy: p.heavy || p.kd, kd: p.kd, unb: p.unb}, p.x - p.vx); }
    }
   }
   // Bee's honey cancels small foe projectiles
   for (const a of projs) if (a.own === 'bee' && a.life > 0) for (const b of projs) if (b.own === 'foe' && b.life > 0 && b.kind !== 'wave' && b.kind !== 'shock' && Math.abs(a.x - b.x) < 30 && Math.abs(a.y - b.y) < 30) { b.life = 0; burst(b.x, b.y, '#fff', 18, 300, 4); SFX.hit(); }
   projs = projs.filter(p => p.life > 0);
  }

  // ---------- round flow ----------
  function roundOver(who, why) {
   if (mode !== 'fight') return;
   if (who === 'bee') { beeWins++; roundsTotal++; } else nyxWins++;
   mode = 'rend'; modeT = 0; hitstop = why === 'ko' ? .35 : 0; shake = why === 'ko' ? 14 : shake;
   const loser = who === 'bee' ? foe : bee;
   if (why === 'ko') { loser.st = 'down'; loser.t = 9; loser.vy = -300; loser.y = Math.min(loser.y, FLOOR - 1); }
   if (foe.clone) popClone();
   setBanner(why === 'ko' ? '¡Fuera de combate!' : '¡Tiempo!', who === 'bee' ? 'Bee.AI gana la ronda' : F.name + ' gana la ronda', 2.2, who === 'bee' ? '#ffe066' : '#ff8fd8');
   if (who === 'bee') { SFX.ok(); say(F.rlose, 2); } else { SFX.bad(); say(F.rwin, 2); }
  }
  function afterRoundEnd() {
   if (beeWins >= 2 || nyxWins >= 2) { matchEnd(beeWins >= 2); return; }
   round++;
   openQ('between');
  }
  function startRound() {
   resetRound(); mode = 'intro'; modeT = 0;
   setBanner('Ronda ' + round, round === 3 ? '¡Ronda decisiva!' : '¡A zumbar!', 1.6, '#fff');
   SFX.tick();
  }
  function matchEnd(win) {
   if (mode === 'over') return;
   mode = 'over'; overT = 0; matchWin = win; banner = null; lastBeeHp = bee ? bee.hp : 100;
   if (win) fightsWon++;
   const more = win && TOWER && fi < LIST.length - 1;
   setBanner(win ? '¡Victoria!' : F.name + ' gana', win ? (more ? 'Siguiente piso de la Torre…' : 'Venciste a ' + F.name) : 'Inténtalo de nuevo', 1.4, win ? '#ffe066' : '#ff8fd8');
   if (win) { if (foe) { foe.st = 'down'; foe.t = 9; } say(pick(F.hurt), 2); } else say(F.rwin, 2);
  }
  function afterMatch() {
   if (matchWin && TOWER && fi < LIST.length - 1) {
    carryHp = Math.max(25, Math.min(100, lastBeeHp + 25)); fi++; startFight();
   } else finish();
  }
  function finish() {
   if (ended) return; ended = true;
   const allWin = matchWin && fightsWon >= LIST.length;
   const honey = Math.min(60, 10 + 10 * roundsTotal + 5 * rightAns);
   const score = Math.round(dmgDealt) + 300 * roundsTotal + 100 * rightAns + 1000 * fightsWon;
   let stats, msg;
   if (TOWER) {
    stats = [['trophy', fightsWon + '/' + LIST.length, 'rivales vencidos'], ['star', rightAns, 'respuestas correctas'], ['bolt', maxCombo, 'combo máximo']];
    msg = allWin ? '¡Conquistaste la Torre del Panal Oscuro y venciste a todos los rivales de Nyx!' : `${F.lose.replace(/;.*$/, '')} en el combate ${fi + 1} de ${LIST.length} de la Torre del Panal Oscuro.`;
   } else {
    stats = [['trophy', roundsTotal, 'rondas ganadas'], ['star', rightAns, 'respuestas correctas'], ['bolt', maxCombo, 'combo máximo']];
    msg = allWin ? F.win : F.lose;
   }
   cancelAnimationFrame(rafId); rafId = 0;
   try { api.end({win: allWin, score, honey, stats, msg}); } catch (e) {}
  }

  // ---------- questions ----------
  function portrait(cv2, id, big) {
   const c = cv2.getContext('2d'), Fo = FOES[id], s = cv2.width;
   c.clearRect(0, 0, s, s); c.save();
   const sc = s * .86 / Fo.dh; c.translate(s / 2, s * .95); c.scale(sc, sc);
   Fo.draw(c, {st: 'idle', face: -1, t: 0, flash: 0, alpha: 1, mv: null, M: null, wind: 0}, 0);
   c.restore();
  }
  function openQ(kind) {
   const qq = api.qs && api.qs.length ? api.qs[qi++ % api.qs.length] : null;
   if (!qq) { if (kind === 'between') startRound(); else mode = 'fight'; return; }
   mode = 'q'; for (const k in hold) hold[k] = 0; presses = [];
   q = {d: qq, kind, t: 10, answered: false, rt: 0};
   ov.style.display = 'flex';
   ov.innerHTML = `<div class="q" role="dialog" aria-label="Momento de pensamiento crítico"><div class="qh"><canvas width="112" height="112"></canvas><div><small>Momento de pensamiento crítico</small><b>${kind === 'between' ? 'Antes de la ronda ' + round + ', ' + F.name + ' te pone a prueba:' : F.qMid}</b></div></div>
<div class="qt">${qq.t}</div><div class="qbar"><i></i></div><div class="qo">${qq.o.map((o, i) => `<button data-i="${i}">${i + 1}. ${o}</button>`).join('')}</div><div class="qr"></div></div>`;
   portrait(ov.querySelector('.qh canvas'), LIST[fi]);
   ov.querySelectorAll('.qo button').forEach(b => on(b, 'click', () => answerQ(+b.dataset.i)));
   fitOv();
   SFX.boss();
  }
  function answerQ(i) {
   if (!q || q.answered) return;
   if (i != null && (i < 0 || i >= q.d.o.length)) return;
   q.answered = true; q.rt = 0;
   const good = i === q.d.a;
   ov.querySelectorAll('.qo button').forEach((b, j) => { b.disabled = true; if (j === q.d.a) b.classList.add('good'); else if (j === i) b.classList.add('bad'); });
   const r = ov.querySelector('.qr');
   const mid = q.kind === 'mid';
   if (good) {
    rightAns++; SFX.ok();
    r.innerHTML = `<b class="g">¡Correcto! Pensaste con criterio propio.</b> Tu medidor especial se llena y recuperas 15% de vida.<br>${q.d.why ? 'Por qué: ' + q.d.why : ''}`;
    if (mid) { meter = 100; bee.hp = Math.min(Math.max(bee.hp, 100), bee.hp + 15); ftxt(bee.x, bee.y - 130, '+15%', '#7dffb0'); }
    else { pendMeter = true; beeBonusNext = 15; }
   } else {
    SFX.bad();
    r.innerHTML = `<b class="b">${i == null ? '¡Se acabó el tiempo!' : 'Incorrecto.'}</b> ${F.name} se ríe y recupera 15% de vida. La respuesta era: <b>${q.d.o[q.d.a]}</b>.<br>${q.d.why ? 'Por qué: ' + q.d.why : ''}`;
    if (mid) { foe.hp = Math.min(100, foe.hp + 15); ftxt(foe.x, foe.y - F.hh - 20, '+15%', '#ff8fd8'); }
    else nyxBonus = 15;
    say('¡Ja, ja, ja! ¿Ves? Mejor deja que yo piense', 2.4);
   }
   r.insertAdjacentHTML('beforeend', '<div><button class="btnp">Continuar</button></div>');
   on(r.querySelector('.btnp'), 'click', closeQ);
   fitOv();
  }
  function fitOv() { const c = ov.firstElementChild; if (!c) return; const need = c.offsetHeight + 20; W.style.minHeight = need > W.clientHeight ? need + 'px' : W.style.minHeight; }
  function closeQ() {
   if (!q) return;
   const kind = q.kind; q = null; ov.style.display = 'none'; ov.innerHTML = ''; W.style.minHeight = '';
   if (kind === 'between') startRound(); else { mode = 'fight'; if (bubble && bubble.s.startsWith('¡Ja')) bubble.t = 1.8; }
  }

  // ---------- pause / start ----------
  function pause() {
   paused = true; for (const k in hold) hold[k] = 0;
   const pv = document.createElement('div'); pv.className = 'ov pz';
   pv.innerHTML = `<div class="card"><h2>Pausa</h2><p>El duelo te espera.</p><button class="btnp">Continuar</button></div>`;
   W.appendChild(pv);
   on(pv.querySelector('.btnp'), 'click', () => { pv.remove(); paused = false; last = performance.now(); });
  }
  function showStart() {
   ov.style.display = 'flex';
   const f0 = FOES[LIST[0]];
   const top = TOWER
    ? `<h2>Torre del Panal Oscuro</h2><p>Vence a ${LIST.length} rivales seguidos, cada uno al mejor de 3 rondas. Entre combates recuperas 25% de vida.</p><div class="tw">${LIST.map((id, i) => `<div><canvas width="112" height="112" data-f="${id}"></canvas>${i + 1}. ${esc(FOES[id].name)}</div>`).join('')}</div>`
    : `<div class="imgs"><img src="${api.img('bee-fly')}" alt="" style="filter:${api.skin && api.skin !== 'none' ? esc(api.skin) : 'none'}"><span style="font-size:26px;font-weight:900;color:#ff9be9;align-self:center">VS</span><canvas class="pt" width="184" height="184" data-f="${LIST[0]}"></canvas></div><h2>Duelo en el Panal Oscuro</h2><p>Rival: <b>${esc(f0.full)}</b>. Gana 2 de 3 rondas.</p>`;
   ov.innerHTML = `<div class="card">${top}
<p><b>Teclado:</b> ←/→ moverte, ↑ saltar, ↓ bloquear, J golpe, K fuerte, L especial. Combo: J, J, K.</p>
<p><b>Táctil:</b> usa los botones de abajo. Responde bien en los momentos de pensamiento crítico para cargar tu especial.</p>
<button class="btnp">¡Jugar!</button></div>`;
   const paint = () => ov.querySelectorAll('canvas[data-f]').forEach(c => portrait(c, c.dataset.f));
   paint(); setTimeout(() => { if (mode === 'start') paint(); }, 400);
   on(ov.querySelector('.btnp'), 'click', () => { ov.style.display = 'none'; ov.innerHTML = ''; W.style.minHeight = ''; SFX.click(); fi = 0; startFight(); });
   fitOv();
  }
  on(cv, 'pointerdown', () => { tapped = true; });

  // ---------- loop ----------
  let elapsed = 0;
  function frame(now) {
   rafId = requestAnimationFrame(frame);
   const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
   if (paused) { draw(); return; }
   elapsed += dt;
   update(dt);
   draw();
  }
  function update(dt) {
   if (banner) { banner.t += dt; if (banner.t > banner.d) banner = null; }
   if (bubble) { bubble.t -= dt; if (bubble.t <= 0) bubble = null; }
   for (const f of floatTxt) f.t += dt; floatTxt = floatTxt.filter(f => f.t < 1);
   for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.vx *= .97; p.life -= dt; } parts = parts.filter(p => p.life > 0);
   if (parts.length > 400) parts.splice(0, parts.length - 400);
   shake = Math.max(0, shake - dt * 30);
   spBtn.classList.toggle('full', meter >= 100);
   if (mode === 'start') return;
   if (mode === 'vs') { modeT += dt; if ((modeT > .7 && (tapped || presses.length)) || modeT > 3.6) { presses = []; startRound(); } tapped = false; presses = []; return; }
   if (mode === 'q') {
    if (q && !q.answered) { q.t -= dt; const bar = ov.querySelector('.qbar i'); if (bar) bar.style.width = Math.max(0, q.t / 10 * 100) + '%'; if (q.t <= 0) answerQ(null); }
    else if (q && q.answered) { q.rt += dt; if (q.rt > 6) closeQ(); }
    return;
   }
   if (!bee) return;
   if (hitstop > 0) { hitstop -= dt; return; }
   if (mode === 'intro') { modeT += dt; settle(dt); presses = []; if (modeT >= 1.6) { mode = 'fight'; } return; }
   if (mode === 'rend') { modeT += dt; settle(dt); presses = []; if (modeT >= 2.3) afterRoundEnd(); return; }
   if (mode === 'over') { overT += dt; settle(dt); presses = []; if (overT >= 1.4) afterMatch(); return; }
   if (mode !== 'fight') return;
   timer -= dt; comboT -= dt;
   updBee(dt); presses = [];
   if (mode !== 'fight') return;
   updFoe(dt); if (mode !== 'fight') return;
   updProjs(dt); if (mode !== 'fight') return;
   tauntT -= dt; if (tauntT <= 0) { tauntT = rnd(8, 13); if (!bubble) say(pick(F.taunts), 2.4); }
   if (round === 2 && !midAsked && foe.hp < 50 && foe.st !== 'down') { midAsked = true; openQ('mid'); return; }
   if (timer <= 0) { timer = 0; roundOver(bee.hp >= foe.hp ? 'bee' : 'nyx', 'time'); }
  }
  function settle(dt) {
   for (const f of [bee, foe]) {
    if (f.y < FLOOR || f.vy < 0) { f.vy += 1800 * dt; f.y += f.vy * dt; if (f.y >= FLOOR) { f.y = FLOOR; f.vy = 0; } }
    f.x += f.kx * dt; f.kx *= Math.pow(.004, dt); { const mg = f === bee ? 48 : 74; f.x = Math.max(mg, Math.min(LW - mg, f.x)); } f.flash -= dt; f.lean *= .9; f.alpha = 1;
    if (f.st !== 'down' && f.st !== 'idle') { f.st = 'idle'; f.mv = null; f.M = null; f.atk = null; }
   }
   foe.clone = null;
   projs = [];
  }

  // ---------- drawing: rivals ----------
  function rrc(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function rr(x, y, w, h, r) { rrc(ctx, x, y, w, h, r); }
  const ph = n => (n && n.st === 'mv' && n.M) ? phase(n) : null;
  function drawQueen(c, n, t, ghost) {
   const h = 128, w = h * 720 / 707, col = ghost ? '#ffd36b' : '#ff4fd8';
   const p = ph(n), mvn = n.mv;
   let ang = -.5;
   if ((mvn === 'slash') && n.st === 'mv') ang = n.t < n.wind ? -.5 - 1.6 * (n.t / n.wind) : Math.min(1.3, -2.1 + (n.t - n.wind) / .13 * 3.4);
   else if ((mvn === 'orb' || mvn === 'orb2') && n.st === 'mv') ang = -.2 - .6 * Math.min(1, n.t / n.wind);
   else if (mvn === 'super' && n.st === 'mv') ang = (n.done ? .9 : -.1) + Math.sin(t * 30) * .05;
   if (mvn === 'super' && n.st === 'mv') { const g = c.createRadialGradient(0, -60, 10, 0, -60, 110); g.addColorStop(0, hexA(col, .25 + .35 * Math.min(1, n.t))); g.addColorStop(1, 'rgba(155,92,255,0)'); c.fillStyle = g; c.fillRect(-120, -180, 240, 200); }
   const hx = 34, hy = -62, len = 64;
   const tx = hx + Math.sin(ang) * len, ty = hy - Math.cos(ang) * len;
   if (ok(IM.nyx)) {
    const a0 = c.globalAlpha;
    if (ghost) {
     c.globalAlpha = a0 * .35; c.filter = 'hue-rotate(250deg) saturate(2) brightness(1.2)'; c.drawImage(IM.nyx, -w / 2 + Math.sin(t * 3) * 6, -h - 3, w, h);
     c.globalAlpha = a0 * .72; c.filter = 'sepia(1) saturate(3) hue-rotate(-12deg) brightness(1.15)' + (n.flash > 0 ? ' brightness(2.5)' : '');
    } else c.filter = n.flash > 0 ? 'brightness(3)' : 'none';
    c.drawImage(IM.nyx, -w / 2, -h, w, h); c.filter = 'none'; c.globalAlpha = a0;
   } else { c.fillStyle = ghost ? '#bfa24a' : '#5b1a7a'; c.fillRect(-30, -h, 60, h); }
   c.strokeStyle = ghost ? '#4a3a10' : '#2a0b3e'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx - Math.sin(ang) * 14, hy + Math.cos(ang) * 14); c.lineTo(tx, ty); c.stroke();
   c.strokeStyle = ghost ? '#ffe29a' : '#c77dff'; c.lineWidth = 3; c.stroke();
   const glow = 10 + (mvn === 'super' && n.st === 'mv' ? n.t * 22 : p ? 10 : 3) + Math.sin(t * 8) * 2;
   c.shadowColor = col; c.shadowBlur = glow * 1.6; c.fillStyle = ghost ? '#ffe9a6' : '#ff6ce0'; hexPath(c, tx, ty, 9 + (mvn === 'super' && n.st === 'mv' ? Math.min(1, n.t) * 8 : 0)); c.fill();
   c.fillStyle = '#fff'; c.beginPath(); c.arc(tx, ty, 3, 0, 7); c.fill(); c.shadowBlur = 0;
   if (mvn === 'slash' && n.st === 'mv' && n.t >= n.wind && n.t < n.wind + .2) {
    c.globalAlpha *= 1 - (n.t - n.wind) / .2; c.strokeStyle = col; c.lineWidth = 9; c.shadowColor = col; c.shadowBlur = 20;
    c.beginPath(); c.arc(hx, hy, len + 6, -2.1 - 1.5708, Math.min(1.3, -2.1 + (n.t - n.wind) / .13 * 3.4) - 1.5708); c.stroke(); c.shadowBlur = 0;
   }
   if (p === 'wind' && mvn === 'slash') { c.globalAlpha = .5 + .5 * Math.sin(t * 40); c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 14, 0, 7); c.fill(); }
  }
  function drawGlitch(c, n, t) {
   const S = 7, p = ph(n), open = (n.mv === 'bite' && p === 'wind') ? 1 : (n.mv === 'bite' && p === 'act') ? .2 : .5;
   const wig = Math.sin(t * 30) * (n.st === 'walk' || (n.st === 'mv' && n.M && n.M.t === 'dash') ? 4 : 1.2);
   c.lineCap = 'square';
   for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
    const bx = -14 + i * 20, kx = bx + (i - 1) * 12 + side * 4, fx = bx + (i - 1) * 24 + (side > 0 ? wig : -wig);
    c.strokeStyle = side > 0 ? '#1f8a4c' : '#0d3b22'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(bx, -30); c.lineTo(kx, -50 + (side > 0 ? 0 : 4)); c.lineTo(fx, 0); c.stroke();
   }
   if (Math.floor(t * 8) % 3 === 0) { c.globalAlpha *= .5; c.fillStyle = '#33ccff'; c.fillRect(-52, -88, 44, 14); c.fillRect(-30, -96, 30, 10); c.globalAlpha /= .5; }
   const ells = [[-30, -44, 46, 30, 0], [14, -50, 22, 20, 1], [44, -54, 17, 15, 2]];
   for (const [cx, cy, rx, ry, k] of ells) for (let x = cx - rx; x <= cx + rx; x += S) for (let y = cy - ry; y <= cy + ry; y += S) {
    const ddx = (x + S / 2 - cx) / rx, ddy = (y + S / 2 - cy) / ry; if (ddx * ddx + ddy * ddy > 1) continue;
    const hsh = ((x * 73 + y * 31) % 7 + 7) % 7;
    let colr = k === 0 ? ((Math.floor((x - cx + rx) / (S * 2)) % 2) ? '#1f8a4c' : '#39ff88') : k === 1 ? '#2fd17a' : '#27b866';
    if (hsh === 0) colr = '#0d3b22';
    let ox = 0;
    if (Math.random() < .035) { colr = Math.random() < .5 ? '#ff3366' : '#33ccff'; ox = rnd(-7, 7); }
    c.fillStyle = n.flash > 0 ? '#ffffff' : colr; c.fillRect(x + ox, y, S - 1, S - 1);
   }
   c.fillStyle = '#ff3366'; c.fillRect(46, -62, 6, 6); c.fillRect(54, -58, 5, 5);
   c.strokeStyle = '#39ff88'; c.lineWidth = 3; c.beginPath(); c.moveTo(48, -66); c.lineTo(62, -92); c.moveTo(54, -64); c.lineTo(74, -84); c.stroke();
   c.fillStyle = '#ff3366'; c.fillRect(59, -96, 6, 6); c.fillRect(72, -88, 6, 6);
   c.fillStyle = '#0d3b22';
   for (const sgn of [-1, 1]) { c.save(); c.translate(58, -50); c.rotate(sgn * open * .7); c.beginPath(); c.moveTo(0, -3); c.lineTo(20, sgn * 4); c.lineTo(2, 4); c.closePath(); c.fill(); c.restore(); }
   if (p === 'wind') { c.fillStyle = '#ff3366'; c.font = '900 22px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('!', 10, -96); }
  }
  function drawSpam(c, n, t) {
   const p = ph(n), mvn = n.st === 'mv' ? n.mv : null;
   const fl = n.flash > 0;
   c.fillStyle = '#1b2550'; rrc(c, -34, -26, 24, 26, 4); c.fill(); rrc(c, 10, -26, 24, 26, 4); c.fill();
   c.fillStyle = '#0e1430'; c.fillRect(-38, -6, 32, 6); c.fillRect(6, -6, 32, 6);
   let back = [-46, -46], front = [48, -44];
   if (mvn === 'punch') front = p === 'wind' ? [20, -80] : p === 'act' ? [96, -66] : [60, -60];
   if (mvn === 'slam') { if (p === 'wind') { back = [-26, -152]; front = [26, -152]; } else { back = [-40, -4]; front = [40, -4]; } }
   if (mvn === 'rush') front = [64, -60], back = [-10, -62];
   if (mvn === 'env' && p === 'wind') front = [30, -130];
   const arm = (sx, sy, e) => { c.strokeStyle = '#7c87ad'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(e[0], e[1]); c.stroke(); c.fillStyle = fl ? '#fff' : '#ffcc33'; rrc(c, e[0] - 11, e[1] - 11, 22, 22, 6); c.fill(); };
   arm(-34, -84, back);
   const g = c.createLinearGradient(-42, 0, 42, 0); g.addColorStop(0, '#2a46b8'); g.addColorStop(.5, fl ? '#ffffff' : '#4f7dff'); g.addColorStop(1, '#2a46b8');
   c.fillStyle = g; rrc(c, -44, -104, 88, 82, 10); c.fill();
   c.beginPath(); c.arc(0, -104, 44, Math.PI, 0); c.fill();
   c.strokeStyle = '#9fb6ff'; c.lineWidth = 2; c.beginPath(); c.arc(0, -104, 44, Math.PI, 0); c.stroke();
   c.fillStyle = '#0b1230'; rrc(c, -28, -118, 56, 10, 4); c.fill();
   c.save(); c.translate(-12, -118); c.rotate(-.2); c.fillStyle = '#fff'; c.fillRect(-8, -9, 18, 12); c.strokeStyle = '#e33'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-8, -9); c.lineTo(1, -2); c.lineTo(10, -9); c.stroke(); c.restore();
   c.save(); c.translate(10, -120); c.rotate(.25); c.fillStyle = '#ffeaa0'; c.fillRect(-7, -9, 16, 11); c.restore();
   c.fillStyle = '#ffcc33'; rrc(c, -32, -90, 64, 20, 9); c.fill();
   const angry = p === 'wind' || mvn === 'rush';
   c.fillStyle = angry ? '#ff2a2a' : '#1b2550'; c.fillRect(-18, -85, 10, 10); c.fillRect(8, -85, 10, 10);
   c.fillStyle = '#ffcc33'; c.font = '900 26px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('@', 0, -44);
   c.fillStyle = '#7c87ad'; c.fillRect(44, -140 + 30, 4, 34);
   const up = angry ? -142 : -116;
   c.fillStyle = '#ff3b3b'; c.fillRect(48, up, 20, 13);
   arm(36, -84, front);
   if (p === 'wind' && (mvn === 'slam' || mvn === 'rush')) { c.fillStyle = '#ff3b3b'; c.font = '900 26px system-ui,sans-serif'; c.fillText('!', 0, -170); }
  }
  let dfSprite = null;
  function fakeSprite() {
   if (dfSprite || !ok(IM['bee-fly'])) return dfSprite;
   const w = 190, h = 149, o = document.createElement('canvas'); o.width = w; o.height = h;
   const c = o.getContext('2d'); c.filter = 'grayscale(.4) brightness(.42) contrast(1.5) hue-rotate(150deg) saturate(2.2)'; c.drawImage(IM['bee-fly'], 0, 0, w, h); c.filter = 'none';
   c.globalCompositeOperation = 'source-atop';
   for (let y = 0; y < h; y += 4) { c.fillStyle = y % 8 ? 'rgba(0,0,0,.28)' : 'rgba(51,224,255,.18)'; c.fillRect(0, y, w, 2); }
   c.fillStyle = 'rgba(255,42,109,.12)'; c.fillRect(0, 0, w, h);
   dfSprite = o; return o;
  }
  function drawFake(c, n, t, real) {
   const h = 96, w = h * 380 / 297, sp = fakeSprite(), p = ph(n);
   let sx = 1, sy = 1;
   if (p === 'wind') { sx = .9; sy = 1.08; } else if (p === 'act') { sx = 1.18; sy = .9; }
   c.save(); c.scale(sx, sy);
   if (sp) {
    c.filter = n.flash > 0 ? 'brightness(3)' : 'none';
    c.drawImage(sp, -w / 2, -h, w, h);
    if (Math.random() < .12) { const yy = Math.floor(rnd(0, sp.height - 14)); c.drawImage(sp, 0, yy, sp.width, 12, -w / 2 + rnd(-10, 10), -h + yy * h / sp.height, w, 12 * h / sp.height); }
    c.filter = 'none';
   } else { c.fillStyle = '#123'; c.beginPath(); c.ellipse(0, -h / 2, w / 3, h / 3, 0, 0, 7); c.fill(); }
   if (real && (Math.floor(t * 1.6) % 2 === 0)) { c.fillStyle = '#ff2a3a'; c.shadowColor = '#ff2a3a'; c.shadowBlur = 8; c.beginPath(); c.arc(w * .17, -h * .63, 2.6, 0, 7); c.fill(); c.shadowBlur = 0; }
   if (p === 'act' && n.M && n.M.t === 'melee') { c.globalAlpha *= .8; c.strokeStyle = '#33e0ff'; c.lineWidth = 6; c.shadowColor = '#33e0ff'; c.shadowBlur = 14; c.beginPath(); c.arc(20, -50, (n.M.rng || 80) * .7, -.9, .9); c.stroke(); c.shadowBlur = 0; }
   if (p === 'wind' && n.M && n.M.t === 'clone') { c.strokeStyle = '#33e0ff'; c.lineWidth = 2; c.strokeRect(-w / 2, -h, w, h); }
   c.restore();
  }
  function drawJudge(c, n, t) {
   const p = ph(n), mvn = n.st === 'mv' ? n.mv : null, fl = n.flash > 0;
   let gav = -.4;
   if (mvn === 'gavel') gav = p === 'wind' ? -.4 - 2 * Math.min(1, n.t / n.wind) : p === 'act' ? 1.4 : 1.2;
   c.save(); c.translate(-20, -84); c.rotate(gav); c.strokeStyle = '#6b4a1a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -46); c.stroke();
   c.fillStyle = fl ? '#fff' : '#d4af37'; rrc(c, -16, -60, 32, 16, 4); c.fill(); if (mvn === 'gavel' && p === 'wind') { c.shadowColor = '#ff4444'; c.shadowBlur = 16; c.fill(); c.shadowBlur = 0; } c.restore();
   const g = c.createLinearGradient(0, -96, 0, 0); g.addColorStop(0, fl ? '#fff' : '#2f3d63'); g.addColorStop(1, '#151c30');
   c.fillStyle = g; c.beginPath(); c.moveTo(-42, 0); c.lineTo(42, 0); c.lineTo(24, -96); c.lineTo(-24, -96); c.closePath(); c.fill();
   c.strokeStyle = '#d4af37'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -94); c.lineTo(0, -2); c.moveTo(-41, -4); c.lineTo(41, -4); c.stroke();
   c.fillStyle = '#d4af37'; rrc(c, -28, -102, 56, 10, 4); c.fill();
   c.fillStyle = fl ? '#fff' : '#9aa5bd'; rrc(c, -18, -132, 36, 31, 8); c.fill();
   c.fillStyle = (mvn === 'gavel' && p === 'wind') ? '#ff4444' : '#5fd4ff'; rrc(c, -12, -122, 24, 8, 4); c.fill();
   c.fillStyle = '#151c30'; c.fillRect(-21, -140, 42, 9); c.fillStyle = '#d4af37'; c.fillRect(-2, -140, 4, 9);
   let tilt = .28 + Math.sin(t * 1.5) * .05;
   if (mvn === 'pull') tilt = .7 + Math.sin(t * 20) * .05;
   if (mvn === 'heavy' && p === 'wind') tilt = .5; if (mvn === 'light' && p === 'wind') tilt = -.1;
   c.strokeStyle = '#8a93ad'; c.lineWidth = 5; c.beginPath(); c.moveTo(18, -88); c.lineTo(32, -112); c.stroke();
   c.strokeStyle = '#d4af37'; c.lineWidth = 3; c.beginPath(); c.moveTo(32, -112); c.lineTo(32, -158); c.stroke();
   const bx = Math.cos(tilt) * 30, by = Math.sin(tilt) * 30;
   c.beginPath(); c.moveTo(32 - bx, -158 - by); c.lineTo(32 + bx, -158 + by); c.stroke();
   for (const [ex, ey, heavy] of [[32 - bx, -158 - by, 0], [32 + bx, -158 + by, 1]]) {
    c.strokeStyle = 'rgba(212,175,55,.8)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex - 10, ey + 18); c.moveTo(ex, ey); c.lineTo(ex + 10, ey + 18); c.stroke();
    c.fillStyle = '#d4af37'; c.beginPath(); c.ellipse(ex, ey + 19, 12, 4, 0, 0, 7); c.fill();
    c.fillStyle = heavy ? '#3a2a5a' : '#9ff0ff'; c.shadowColor = heavy ? '#7b5cff' : '#5fd4ff'; c.shadowBlur = 8; c.beginPath(); c.arc(ex, ey + 12, heavy ? 7 : 4, 0, 7); c.fill(); c.shadowBlur = 0;
   }
   if (mvn === 'pull') { c.strokeStyle = 'rgba(212,175,55,.5)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const r2 = 30 + ((t * 120 + i * 30) % 90); c.beginPath(); c.arc(32, -150, r2, -.4, .4); c.stroke(); } }
   if (p === 'wind' && mvn === 'gavel') { c.fillStyle = '#ff4444'; c.font = '900 26px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('!', 0, -176); }
  }
  function drawFoe() {
   const n = foe, t = elapsed;
   const drawAt = (x, y, face, st, alpha, isClone) => {
    ctx.save();
    ctx.globalAlpha = .4 * alpha; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(x, FLOOR + 4, F.hw + 8, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = alpha * ((!isClone && n.inv > 0 && Math.floor(t * 20) % 2) ? .45 : 1);
    const fl = (LIST[fi] === 'nyx' || LIST[fi] === 'eco') ? Math.sin(t * 2.4) * 3 : (LIST[fi] === 'deepfake' ? Math.sin(t * 6) * 3 - 8 : 0);
    ctx.translate(x, y - 2 + fl);
    let rot = isClone ? 0 : n.lean; if (!isClone && n.st === 'down') { rot = 1.1; ctx.translate(0, -20); }
    const hh = F.hh;
    ctx.scale(face, 1); ctx.translate(0, -hh * .45); ctx.rotate(rot); ctx.translate(0, hh * .45);
    if (!isClone && n.st === 'mv' && n.M && n.M.t === 'blink') { ctx.shadowColor = F.col2; ctx.shadowBlur = 30; }
    if (!isClone && n.st === 'burst') { ctx.save(); ctx.strokeStyle = F.col; ctx.lineWidth = 4; ctx.globalAlpha *= Math.max(0, 1 - n.t * 2); hexPath(ctx, 0, -60, 40 + n.t * 220); ctx.stroke(); ctx.restore(); }
    F.draw(ctx, st, t);
    ctx.shadowBlur = 0;
    if (!isClone && n.st === 'guard') { ctx.globalAlpha = .6; ctx.strokeStyle = F.col2; ctx.lineWidth = 3; hexPath(ctx, 30, -62, 56); ctx.stroke(); ctx.fillStyle = hexA(F.col2, .18); ctx.fill(); }
    ctx.restore();
   };
   if (n.clone) {
    const c = n.clone, fake = {st: c.sw > 0 ? 'mv' : 'idle', mv: 'claw', M: c.sw > 0 ? {t: 'melee', a: .2, rng: 80} : null, t: .5, wind: .3, flash: 0};
    ctx.save(); const df = F.draw; F.draw = (cc, s, tt) => drawFake(cc, s, tt, false); drawAt(c.x, FLOOR, c.face, fake, Math.min(1, c.t * 2), true); F.draw = df; ctx.restore();
   }
   drawAt(n.x, n.y, n.face, n, n.alpha, false);
  }

  // ---------- drawing: Bee, projectiles, HUD ----------
  function drawBee() {
   const b = bee, h = 96, w = h * 380 / 297, t = elapsed;
   const bob = (b.y >= FLOOR - .5 && b.st !== 'down') ? Math.sin(t * 6) * 3 : 0;
   ctx.save();
   ctx.globalAlpha = .35; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(b.x, FLOOR + 4, 34 * Math.max(.4, 1 - (FLOOR - b.y) / 250), 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
   if (b.inv > 0 && Math.floor(t * 20) % 2) ctx.globalAlpha = .45;
   ctx.translate(b.x, b.y - 8 + bob);
   let sx = 1, sy = 1, rot = b.lean;
   if (b.sq > 0) { sx = 1 + b.sq * .6; sy = 1 - b.sq * .6; }
   if (b.st === 'atk' && b.atk) { const d = ATK[b.atk.k], p = b.atk.t; if (p < d.s) { sx = .9; sy = 1.08; rot = -.15; } else if (p < d.s + d.a + .05) { sx = 1.18; sy = .9; rot = .28; } }
   if (b.st === 'block') { sx = .92; sy = .88; }
   if (b.st === 'down') { rot = -1.2; }
   if (b.vy < 0) { sx = .9; sy = 1.1; }
   if (b.st === 'down') ctx.translate(0, -24);
   ctx.scale(b.face, 1); ctx.translate(0, -h * .4); ctx.rotate(rot); ctx.translate(0, h * .4); ctx.scale(sx, sy);
   if (ok(IM['bee-fly'])) {
    let f = api.skin && api.skin !== 'none' ? api.skin : '';
    if (b.flash > 0) f = (f + ' brightness(3)').trim();
    ctx.filter = f || 'none';
    ctx.drawImage(IM['bee-fly'], -w / 2, -h, w, h);
    ctx.filter = 'none';
   } else { ctx.fillStyle = '#ffc93a'; ctx.beginPath(); ctx.ellipse(0, -h / 2, w / 3, h / 3, 0, 0, 7); ctx.fill(); }
   if (b.st === 'atk' && b.atk && b.atk.k !== 'L') {
    const d = ATK[b.atk.k], p = b.atk.t;
    if (p >= d.s && p < d.s + d.a + .06) {
     ctx.globalAlpha = 1 - (p - d.s) / (d.a + .06); ctx.strokeStyle = b.atk.k === 'J' ? '#fff3b0' : '#ffc93a'; ctx.lineWidth = b.atk.k === 'J' ? 4 : 8; ctx.shadowColor = '#ffc93a'; ctx.shadowBlur = 14;
     ctx.beginPath(); ctx.arc(20, -50, d.rng * .7, -.9, .9); ctx.stroke(); ctx.shadowBlur = 0;
    }
   }
   if (b.st === 'atk' && b.atk && b.atk.k === 'L' && b.atk.t < ATK.L.s) { ctx.globalAlpha = .8; ctx.fillStyle = '#ffd24a'; ctx.shadowColor = '#ffc93a'; ctx.shadowBlur = 25; ctx.beginPath(); ctx.arc(40, -55, 6 + b.atk.t * 60, 0, 7); ctx.fill(); ctx.shadowBlur = 0; }
   if (b.st === 'block') { ctx.globalAlpha = .55 + Math.sin(t * 20) * .1; ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3; hexPath(ctx, 26, -46, 44); ctx.stroke(); ctx.fillStyle = 'rgba(255,210,74,.15)'; ctx.fill(); }
   ctx.restore();
  }
  function drawProjs() {
   for (const p of projs) {
    ctx.save();
    const k = p.kind;
    if (k === 'honey' || k === 'rhoney' || k === 'dhoney') {
     const c1 = k === 'honey' ? '#ffc93a' : k === 'rhoney' ? '#b47cff' : '#ff2a6d';
     ctx.shadowColor = c1; ctx.shadowBlur = 24;
     const g = ctx.createLinearGradient(p.x - Math.sign(p.vx) * 70, 0, p.x, 0); g.addColorStop(0, hexA(c1, 0)); g.addColorStop(1, hexA(c1, .9));
     ctx.fillStyle = g; ctx.fillRect(Math.min(p.x, p.x - Math.sign(p.vx) * 70), p.y - 8, 70, 16);
     ctx.fillStyle = k === 'honey' ? '#fff3b0' : k === 'rhoney' ? '#e6d2ff' : '#3a0a1a'; hexPath(ctx, p.x, p.y, p.r); ctx.fill();
     if (k === 'honey' && ok(IM.honey)) ctx.drawImage(IM.honey, p.x - 11, p.y - 12, 22, 24);
    } else if (k === 'orb' || k === 'dbuzz' || k === 'hob' || k === 'lob') {
     const cc = k === 'orb' ? [F.col2 === '#b47cff' ? '#fff3c4' : '#f3d0ff', F.col2, '#1a0629'] : k === 'dbuzz' ? ['#c9f8ff', '#33e0ff', '#2a0010'] : k === 'hob' ? ['#d8c8ff', '#3a2a5a', '#0d0818'] : ['#ffffff', '#5fd4ff', '#0b3a4a'];
     ctx.shadowColor = cc[1]; ctx.shadowBlur = 22;
     const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r); g.addColorStop(0, cc[0]); g.addColorStop(.45, cc[1]); g.addColorStop(1, cc[2]);
     ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r + Math.sin(elapsed * 20) * 2, 0, 7); ctx.fill();
     if (k === 'dbuzz') { ctx.strokeStyle = '#ff2a6d'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(p.x + Math.cos(i) * (p.r + rnd(2, 8)), p.y + Math.sin(i) * (p.r + rnd(2, 8))); ctx.closePath(); ctx.stroke(); }
    } else if (k === 'pix') {
     ctx.fillStyle = Math.random() < .5 ? '#39ff88' : '#ff3366'; ctx.fillRect(p.x - 7, p.y - 7, 14, 14); ctx.fillStyle = '#0d3b22'; ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
    } else if (k === 'env') {
     ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); ctx.fillStyle = '#fff'; ctx.fillRect(-12, -8, 24, 16); ctx.strokeStyle = '#e33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(0, 2); ctx.lineTo(12, -8); ctx.stroke();
     ctx.fillStyle = '#ffcc33'; ctx.fillRect(5, -6, 5, 5);
    } else if (k === 'wave' || k === 'shock') {
     const cc = k === 'wave' ? F.col : F.col2;
     ctx.shadowColor = cc; ctx.shadowBlur = 26;
     const g = ctx.createLinearGradient(0, FLOOR - p.h, 0, FLOOR); g.addColorStop(0, hexA(cc, 0)); g.addColorStop(1, hexA(cc, .95));
     ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p.x - p.w / 2 - 30 * Math.sign(p.vx), FLOOR); ctx.quadraticCurveTo(p.x, FLOOR - p.h * 1.6, p.x + p.w / 2, FLOOR); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
   }
  }
  function bar(x, y, w, h, v, max, col, rev, over) {
   ctx.fillStyle = 'rgba(0,0,0,.55)'; rr(x - 2, y - 2, w + 4, h + 4, 6); ctx.fill();
   const f = Math.max(0, Math.min(1, v / max));
   ctx.fillStyle = col; const fw = w * f; rr(rev ? x + w - fw : x, y, Math.max(0, fw), h, 4); if (fw > 0) ctx.fill();
   if (over > 0) { ctx.fillStyle = 'rgba(255,255,255,.75)'; const ow = w * Math.min(.2, over / 100); ctx.fillRect(rev ? x : x + w - ow, y, ow, h); }
   ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1; rr(x - 2, y - 2, w + 4, h + 4, 6); ctx.stroke();
  }
  function drawHud() {
   const m = 12, bw = Math.min(300, LW * .36), bh = 16, cx = LW / 2;
   ctx.font = '700 14px system-ui,sans-serif'; ctx.textBaseline = 'top';
   ctx.fillStyle = '#ffe9a6'; ctx.textAlign = 'left'; ctx.fillText('Bee.AI', m, m);
   ctx.fillStyle = '#ffffff'; ctx.textAlign = 'right'; ctx.fillText(F.name, LW - m, m);
   const nw = ctx.measureText(F.name).width;
   const bhp = Math.min(100, bee.hp), nhp = Math.min(100, foe.hp);
   bar(m, m + 19, bw, bh, bhp, 100, bhp > 30 ? '#ffc93a' : '#ff6b6b', false, bee.hp - 100);
   bar(LW - m - bw, m + 19, bw, bh, nhp, 100, F.bar, true, foe.hp - 100);
   const mw = bw * .7; bar(m, m + 41, mw, 8, meter, 100, meter >= 100 ? `hsl(${45 + Math.sin(elapsed * 10) * 10},100%,60%)` : '#7dd3ff', false, 0);
   ctx.font = '700 11px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = meter >= 100 ? '#ffe066' : '#bfe8ff';
   const room = cx - 26 - (m + mw + 6);
   ctx.fillText(meter >= 100 ? (room > 110 ? '¡ESPECIAL LISTO!' : '¡LISTO!') : (room > 50 ? 'Especial' : ''), m + mw + 6, m + 39);
   ctx.textAlign = 'center'; ctx.font = '800 26px system-ui,sans-serif'; ctx.fillStyle = timer < 10 ? '#ff6b8a' : '#fff';
   ctx.fillText(Math.ceil(timer), cx, m + 8);
   ctx.font = '600 11px system-ui,sans-serif'; ctx.fillStyle = '#d8b4ff'; ctx.fillText((TOWER ? 'Piso ' + (fi + 1) + '/' + LIST.length + ' · ' : '') + 'Ronda ' + round, cx, m + 38);
   for (let i = 0; i < 2; i++) {
    hexPath(ctx, m + 62 + i * 18, m + 8, 7); ctx.fillStyle = i < beeWins ? '#ffc93a' : 'rgba(255,255,255,.18)'; ctx.fill();
    const px = LW - m - nw - 14 - i * 18;
    if (px > cx + 40) { hexPath(ctx, px, m + 8, 7); ctx.fillStyle = i < nyxWins ? F.col : 'rgba(255,255,255,.15)'; ctx.fill(); }
   }
   if (combo >= 2 && comboT > 0) { ctx.textAlign = 'left'; ctx.font = '800 18px system-ui,sans-serif'; ctx.fillStyle = '#7dffea'; ctx.fillText('Combo x' + combo, m, m + 64); }
  }
  function wrap(s, maxW) { const words = s.split(' '), lines = []; let cur = ''; for (const wd of words) { const tt = cur ? cur + ' ' + wd : wd; if (ctx.measureText(tt).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = tt; } lines.push(cur); return lines; }
  function drawBubble() {
   if (!bubble || !foe) return;
   ctx.save(); ctx.font = '700 14px system-ui,sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
   const lines = wrap(bubble.s, 190);
   const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 20, h = lines.length * 18 + 12;
   let x = foe.x - w / 2, y = foe.y - F.hh - 34 - h; x = Math.max(6, Math.min(LW - w - 6, x)); y = Math.max(78, y);
   ctx.globalAlpha = Math.min(1, bubble.t * 4);
   ctx.fillStyle = 'rgba(30,6,45,.92)'; ctx.strokeStyle = F.col; ctx.lineWidth = 2; rr(x, y, w, h, 10); ctx.fill(); ctx.stroke();
   const tx = Math.max(x + 14, Math.min(x + w - 14, foe.x));
   ctx.beginPath(); ctx.moveTo(tx - 7, y + h); ctx.lineTo(tx, y + h + 10); ctx.lineTo(tx + 7, y + h); ctx.fill();
   ctx.fillStyle = '#ffe3fa'; lines.forEach((l, i) => ctx.fillText(l, x + 10, y + 15 + i * 18));
   ctx.restore();
  }
  function drawVS() {
   const T = modeT, k = 1 - Math.pow(1 - Math.min(1, T / .55), 3), nar = LW < 600;
   ctx.fillStyle = 'rgba(5,0,10,.72)'; ctx.fillRect(0, 0, LW, LH);
   const off = (1 - k) * LW * .6;
   ctx.save(); ctx.translate(-off, 0);
   let g = ctx.createLinearGradient(0, 0, LW * .5, 0); g.addColorStop(0, 'rgba(255,201,58,.32)'); g.addColorStop(1, 'rgba(255,201,58,.04)');
   ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(LW * .56, 0); ctx.lineTo(LW * .44, LH); ctx.lineTo(0, LH); ctx.closePath(); ctx.fill();
   const bh = Math.min(LH * .34, 180, LW * .3), bw = bh * 380 / 297, footY = LH * .64;
   if (ok(IM['bee-fly'])) { ctx.filter = api.skin && api.skin !== 'none' ? api.skin : 'none'; ctx.drawImage(IM['bee-fly'], LW * .25 - bw / 2, footY - bh, bw, bh); ctx.filter = 'none'; }
   ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${nar ? 22 : 30}px system-ui,sans-serif`; ctx.fillStyle = '#ffe066'; ctx.shadowColor = '#ffc93a'; ctx.shadowBlur = 12;
   ctx.fillText('Bee.AI', LW * .25, footY + 26); ctx.shadowBlur = 0;
   ctx.restore();
   ctx.save(); ctx.translate(off, 0);
   g = ctx.createLinearGradient(LW, 0, LW * .5, 0); g.addColorStop(0, hexA(F.col, .34)); g.addColorStop(1, hexA(F.col, .04));
   ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(LW, 0); ctx.lineTo(LW * .56, 0); ctx.lineTo(LW * .44, LH); ctx.lineTo(LW, LH); ctx.closePath(); ctx.fill();
   const sc = Math.min(LH * .42, 210, LW * .36) / F.dh;
   ctx.save(); ctx.translate(LW * .75, footY); ctx.scale(sc, sc);
   F.draw(ctx, {st: 'idle', face: -1, t: 0, flash: 0, alpha: 1, mv: null, M: null, wind: 0}, elapsed); ctx.restore();
   ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `900 ${nar ? 20 : 28}px system-ui,sans-serif`; ctx.fillStyle = '#fff'; ctx.shadowColor = F.col; ctx.shadowBlur = 14;
   const nm = wrap(F.full, LW * .44);
   nm.forEach((l, i) => ctx.fillText(l, LW * .75, footY + 26 + i * (nar ? 22 : 30))); ctx.shadowBlur = 0;
   ctx.restore();
   if (T > .35) {
    const e = Math.min(1, (T - .35) / .25), pulse = 1 + Math.sin(elapsed * 6) * .05, s = (1.6 - .6 * e) * pulse;
    ctx.save(); ctx.globalAlpha = e; ctx.translate(LW / 2, nar ? LH * .17 : LH * .4); ctx.scale(s, s);
    hexPath(ctx, 0, 0, 40); ctx.fillStyle = '#1a0629'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = F.col; ctx.shadowColor = F.col; ctx.shadowBlur = 20; ctx.stroke();
    hexPath(ctx, 0, 0, 32); ctx.lineWidth = 2; ctx.strokeStyle = '#ffc93a'; ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#fff'; ctx.font = '900 30px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('VS', 0, 2);
    ctx.restore();
   }
   ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
   if (TOWER) { ctx.font = '800 15px system-ui,sans-serif'; ctx.fillStyle = '#e9d2ff'; ctx.fillText('Torre del Panal Oscuro · Combate ' + (fi + 1) + ' de ' + LIST.length, LW / 2, 26); }
   if (T > .6) {
    ctx.globalAlpha = Math.min(1, (T - .6) / .3);
    ctx.font = `italic 700 ${nar ? 15 : 18}px system-ui,sans-serif`; ctx.fillStyle = F.col;
    const ls = wrap('«' + F.vs + '»', LW * .86); ls.forEach((l, i) => ctx.fillText(l, LW / 2, LH * .84 + (i - (ls.length - 1) / 2) * 22));
    ctx.globalAlpha = (Math.sin(elapsed * 5) * .3 + .7) * Math.min(1, (T - .6) / .3); ctx.font = '600 12px system-ui,sans-serif'; ctx.fillStyle = '#d8c2ef';
    ctx.fillText('Toca o pulsa una tecla para empezar', LW / 2, LH - 14); ctx.globalAlpha = 1;
   }
  }
  function draw() {
   ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
   if (bg) ctx.drawImage(bg, 0, 0, cv.width / DPR, cv.height / DPR);
   ctx.setTransform(SC * DPR, 0, 0, SC * DPR, 0, 0);
   if (!bee || !F) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(0, 0, LW, LH); return; }
   if (mode === 'vs') { drawVS(); return; }
   ctx.save();
   if (shake > 0) ctx.translate(rnd(-shake, shake) * .6, rnd(-shake, shake) * .6);
   if (foe.st === 'mv' && foe.M && foe.M.t === 'wave' && !foe.M.unb) { ctx.fillStyle = `rgba(20,0,30,${Math.min(.45, foe.t * .45)})`; ctx.fillRect(-20, -20, LW + 40, LH + 40); }
   drawFoe(); drawBee(); drawProjs();
   ctx.globalCompositeOperation = 'lighter';
   for (const p of parts) { ctx.globalAlpha = Math.max(0, p.life / p.max); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz); }
   ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
   ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
   for (const f of floatTxt) { ctx.globalAlpha = 1 - f.t; ctx.font = '800 16px system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(f.s, f.x, f.y - f.t * 30); ctx.fillStyle = f.col; ctx.fillText(f.s, f.x, f.y - f.t * 30); }
   ctx.globalAlpha = 1;
   ctx.restore();
   drawHud(); drawBubble();
   if (banner) {
    const k = Math.min(1, banner.t / .2), a = Math.min(1, (banner.d - banner.t) / .3);
    ctx.save(); ctx.globalAlpha = Math.max(0, a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(20,3,32,.7)'; ctx.fillRect(0, LH * .38 - 38, LW, 86);
    ctx.translate(LW / 2, LH * .38); ctx.scale(.6 + .4 * k, .6 + .4 * k);
    ctx.font = `900 ${LW < 600 ? 32 : 42}px system-ui,sans-serif`; ctx.shadowColor = F.col; ctx.shadowBlur = 18; ctx.fillStyle = banner.col; ctx.fillText(banner.s, 0, -8);
    ctx.shadowBlur = 0; ctx.font = '700 17px system-ui,sans-serif'; ctx.fillStyle = '#f3dcff'; ctx.fillText(banner.sub || '', 0, 28);
    ctx.restore();
   }
   if (mode === 'over' && matchWin && ok(IM['bee-cheer'])) {
    const k = Math.min(1, overT / .5); ctx.save(); ctx.globalAlpha = k; ctx.filter = api.skin && api.skin !== 'none' ? api.skin : 'none';
    const h = 120 * k; ctx.drawImage(IM['bee-cheer'], LW / 2 - h * 380 / 373 / 2, LH * .38 + 52, h * 380 / 373, h); ctx.filter = 'none'; ctx.restore();
   }
  }

  // ---------- boot ----------
  F = FOES[LIST[0]];
  resize();
  let ro = null;
  if (window.ResizeObserver) { ro = new ResizeObserver(() => resize()); ro.observe(W); }
  on(window, 'resize', resize);
  showStart();
  last = performance.now(); rafId = requestAnimationFrame(frame);

  if (api.debug) {
   const dbgEnd = win => { if (ended) return; q = null; ov.style.display = 'none'; if (!bee) resetRound(); if (win) { roundsTotal += 2; fightsWon = LIST.length; matchWin = true; } else matchWin = false; finish(); };
   window.__arcWin = () => dbgEnd(true);
   window.__arcLose = () => dbgEnd(false);
   window.__arcWinFight = () => { if (ended || !bee) return; q = null; ov.style.display = 'none'; ov.innerHTML = ''; W.style.minHeight = ''; beeWins = 2; roundsTotal += 2; mode = 'fight'; matchEnd(true); overT = 1.3; };
   window.__arcFight = () => ({mode, foe: LIST[fi], fi, round, beeWins, nyxWins, diff: DIFF, bee: bee && {hp: bee.hp, x: bee.x, st: bee.st}, nyx: foe && {hp: foe.hp, x: foe.x, st: foe.st === 'mv' ? foe.mv : foe.st, clone: foe.clone ? foe.clone.x : null}, projs: projs.filter(p => p.own === 'foe').map(p => p.x), meter, rightAns, maxCombo, dmgDealt, fightsWon});
  }

  return {
   stop() {
    ended = true;
    if (rafId) cancelAnimationFrame(rafId); rafId = 0;
    for (const [t, ev, fn, o] of L) { try { t.removeEventListener(ev, fn, o); } catch (e) {} }
    L.length = 0;
    if (ro) { ro.disconnect(); ro = null; }
    if (api.debug) { delete window.__arcWin; delete window.__arcLose; delete window.__arcWinFight; delete window.__arcFight; }
    try { W.remove(); } catch (e) {}
   }
  };
 };
})();
