(() => {
  window.PGAMES = window.PGAMES || {};
  window.PGAMES['plat'] = function (api) {
    const P = api.planet || {};
    const C = {
      l: P.l || '#d7ffd9', b: P.b || '#2fa86a', d: P.d || '#0e3326', g: P.g || 'rgba(47,168,106,.55)',
      acc: P.acc || '#5cff9d', sky: P.sky || ['#04140e', '#0d3324'], gr: P.gr || '#13563a', gr2: P.gr2 || '#0a3022'
    };
    const DIFF = Math.max(0, Math.min(5, +api.diff || 0));
    const sfx = new Proxy(api.sfx || {}, { get: (o, k) => (typeof o[k] === 'function' ? o[k] : () => {}) });
    const play = (k) => { try { sfx[k](); } catch (e) {} };

    // ---------- DOM ----------
    const root = api.root;
    const wrap = document.createElement('div');
    wrap.className = 'arc-plat';
    const style = document.createElement('style');
    style.textContent = `
.arc-plat{position:relative;width:100%;max-width:1100px;margin:0 auto;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
.arc-plat .pl-stage{position:relative;width:100%;border-radius:14px;overflow:hidden;background:${C.sky[0]};box-shadow:0 0 0 2px ${C.d},0 8px 30px rgba(0,0,0,.35)}
.arc-plat canvas{display:block;width:100%;touch-action:none}
.arc-plat .pl-pause{position:absolute;top:6px;right:6px;width:48px;height:48px;border-radius:12px;border:2px solid ${C.acc};background:rgba(0,0,0,.45);color:#fff;font-size:18px;font-weight:800;cursor:pointer;touch-action:none;display:none;z-index:3}
.arc-plat .pl-ctrl{display:none;justify-content:space-between;align-items:center;gap:10px;padding:10px 4px 2px;touch-action:none}
.arc-plat.touch .pl-ctrl{display:flex}
.arc-plat .pl-ctrl .pl-lr{display:flex;gap:12px}
.arc-plat .pl-btn{min-width:72px;height:68px;border-radius:18px;border:3px solid ${C.acc};background:linear-gradient(${C.b},${C.d});color:#fff;font-size:28px;font-weight:900;touch-action:none;cursor:pointer;box-shadow:0 4px 0 ${C.d};padding:0 12px}
.arc-plat .pl-btn.on{transform:translateY(3px);box-shadow:0 1px 0 ${C.d};filter:brightness(1.25)}
.arc-plat .pl-jump{min-width:140px;font-size:22px;background:linear-gradient(#ffd24a,#e08e00);border-color:#fff3c4;color:#3a2300;box-shadow:0 4px 0 #8a5200}
.arc-plat .pl-ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(4,8,10,.62);z-index:5;overflow:auto}
.arc-plat .pl-card{background:linear-gradient(160deg,${C.d},#0b0b12);border:2px solid ${C.acc};border-radius:18px;padding:18px 20px;max-width:560px;width:100%;text-align:center;box-shadow:0 0 30px ${C.g}}
.arc-plat .pl-card h2{margin:0 0 8px;font-size:clamp(22px,4vw,32px);color:#ffd24a;letter-spacing:.5px}
.arc-plat .pl-card p{margin:6px 0;font-size:clamp(15px,2.2vw,17px);line-height:1.4;color:${C.l}}
.arc-plat .pl-card img{height:72px;margin-bottom:4px}
.arc-plat .pl-go{margin-top:12px;min-height:52px;padding:0 34px;border-radius:26px;border:0;background:linear-gradient(#ffd24a,#f0a000);color:#3a2300;font-size:20px;font-weight:900;cursor:pointer;box-shadow:0 4px 0 #8a5200}
.arc-plat .pl-go:active{transform:translateY(2px)}
.arc-plat .pl-tag{display:inline-block;background:#ffd24a;color:#3a2300;font-weight:900;border-radius:999px;padding:3px 12px;font-size:14px;margin-bottom:8px}
.arc-plat .pl-qt{font-size:clamp(17px,2.6vw,22px);font-weight:700;line-height:1.35;margin:4px 0 12px;color:#fff}
.arc-plat .pl-opts{display:flex;flex-direction:column;gap:8px}
.arc-plat .pl-opt{min-height:50px;border-radius:12px;border:2px solid ${C.b};background:rgba(255,255,255,.07);color:#fff;font-size:clamp(16px,2.2vw,18px);font-weight:600;cursor:pointer;padding:8px 12px;text-align:left}
.arc-plat .pl-opt:hover:not(:disabled){background:rgba(255,255,255,.15)}
.arc-plat .pl-opt b{display:inline-block;min-width:24px;color:#ffd24a}
.arc-plat .pl-opt.ok{background:#1f8f4e;border-color:#7dffb0}
.arc-plat .pl-opt.bad{background:#9b2235;border-color:#ff8fa0}
.arc-plat .pl-fb{margin-top:10px;font-size:clamp(16px,2.2vw,18px);line-height:1.4;display:none}
.arc-plat .pl-fb .t{font-weight:900;font-size:clamp(18px,2.6vw,21px)}
.arc-plat .pl-fb .t.ok{color:#7dffb0}.arc-plat .pl-fb .t.bad{color:#ff8fa0}
.arc-plat .pl-bar{height:5px;background:rgba(255,255,255,.15);border-radius:3px;margin-top:10px;overflow:hidden;display:none}
.arc-plat .pl-bar i{display:block;height:100%;width:100%;background:#ffd24a;transform-origin:left}
`;
    wrap.appendChild(style);
    const stage = document.createElement('div');
    stage.className = 'pl-stage';
    const cv = document.createElement('canvas');
    stage.appendChild(cv);
    const pauseBtn = document.createElement('button');
    pauseBtn.className = 'pl-pause';
    pauseBtn.setAttribute('aria-label', 'Pausa');
    pauseBtn.textContent = 'II';
    stage.appendChild(pauseBtn);
    wrap.appendChild(stage);
    const ctrl = document.createElement('div');
    ctrl.className = 'pl-ctrl';
    ctrl.innerHTML = '<div class="pl-lr"><button class="pl-btn" data-k="L" aria-label="Izquierda">◀</button><button class="pl-btn" data-k="R" aria-label="Derecha">▶</button></div><button class="pl-btn pl-jump" data-k="J">Saltar</button>';
    wrap.appendChild(ctrl);
    root.appendChild(wrap);
    const isTouch = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.matchMedia && matchMedia('(pointer:coarse)').matches);
    if (isTouch) wrap.classList.add('touch');
    const ctx = cv.getContext('2d');

    // ---------- images ----------
    const IMG = {};
    ['bee-fly', 'bee-cheer', 'honey', 'heart'].forEach((n) => { const im = new Image(); im.src = api.img(n); IMG[n] = im; });
    const ready = (im) => im && im.complete && im.naturalWidth > 0;

    // ---------- listeners registry ----------
    const offs = [];
    const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); offs.push(() => el.removeEventListener(ev, fn, opt)); };
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); return id; };

    // ---------- world ----------
    const T = 32, H = 15, WMAX = 340, VIEW_H = H * T;
    const grid = new Uint8Array(WMAX * H); // 0 air,1 ground,2 float,3 qblock,4 qok,5 qbad
    const gget = (x, y) => (x < 0 || x >= WMAX || y < 0 || y >= H) ? 0 : grid[y * WMAX + x];
    const gset = (x, y, v) => { if (x >= 0 && x < WMAX && y >= 0 && y < H) grid[y * WMAX + x] = v; };
    let W = 0;
    const honey = [], bugs = [], drones = [], spikes = [], movers = [], cps = [], qblocks = [];
    let goal = null, startG = 11;
    const R = Math.random;
    const ri = (a, b) => a + Math.floor(R() * (b - a + 1));

    function build() {
      const LEN = 228 + DIFF * 6;
      const bugSpd = 42 + DIFF * 9;
      const pEnemy = 0.45 + DIFF * 0.07;
      let x = 0, g = 11;
      startG = g;
      const col = (xx, gg) => { for (let y = gg; y < H; y++) gset(xx, y, 1); };
      const flat = (n) => { for (let i = 0; i < n; i++) col(x + i, g); x += n; };
      const hline = (x0, n, row) => { for (let i = 0; i < n; i++) honey.push({ x: (x0 + i) * T + 16, y: row * T + 16, t: 0 }); };
      const addBug = (tx) => bugs.push({ x: tx * T + 3, y: g * T - 18, w: 26, h: 18, vx: (R() < 0.5 ? -1 : 1) * bugSpd, vy: 0, dead: 0, ph: R() * 6 });
      const late = () => x > LEN * 0.42;
      const C1 = {
        flat() { const s = x, n = ri(5, 8); flat(n); if (R() < 0.7) hline(s + 1, Math.min(4, n - 2), g - 1); if (n >= 6 && R() < pEnemy) addBug(s + n - 2); },
        gap() {
          const gl = Math.min(5, 2 + ri(0, 1) + (DIFF >= 2 && R() < 0.4 ? 1 : 0) + (DIFF >= 4 && R() < 0.3 ? 1 : 0));
          const s = x; x += gl;
          for (let k = 0; k < 3; k++) honey.push({ x: (s + gl * (k + 0.5) / 3) * T, y: (g - 2 - (k === 1 ? 1 : 0)) * T + 8, t: 0 });
          g = Math.max(8, Math.min(12, g + ri(-1, 1))); flat(3);
        },
        step() { g = Math.max(8, Math.min(12, g + [-2, -1, 1, 2][ri(0, 3)])); const s = x, n = ri(4, 6); flat(n); hline(s + 1, 2, g - 1); if (n >= 6 && R() < pEnemy * 0.7) addBug(s + n - 2); },
        floaters() {
          x += 2; const r1 = g - 2; for (let i = 0; i < 2; i++) gset(x + i, r1, 2); hline(x, 2, r1 - 1); x += 2;
          x += 2; const r2 = g - ri(2, 3); for (let i = 0; i < 2; i++) gset(x + i, r2, 2); hline(x, 2, r2 - 1); x += 2;
          if (late() && R() < 0.45) drones.push(mkDrone(x - 3, g - 6));
          x += 2; flat(3);
        },
        mover() {
          const L = 7 + (DIFF >= 3 ? 1 : 0); const s = x;
          movers.push({ x: s * T + 2, y: g * T, w: 3 * T, h: 12, a: s * T + 2, b: (s + L - 3) * T - 2, dir: 1, spd: 55 + DIFF * 6 + R() * 15, dx: 0 });
          hline(s + Math.floor(L / 2) - 1, 2, g - 2);
          x += L; flat(4);
        },
        spikes() {
          let n = 1 + (R() < 0.35 + DIFF * 0.08 ? 1 : 0) + (DIFF >= 4 && R() < 0.3 ? 1 : 0);
          flat(3); const s = x;
          for (let i = 0; i < n; i++) { col(x + i, g); spikes.push({ tx: x + i, ty: g - 1 }); }
          hline(s, n, g - 3); x += n; flat(3);
        },
        plats() { const s = x; flat(8); const r = g - 3; for (let i = 0; i < 3; i++) gset(s + 2 + i, r, 2); hline(s + 2, 3, r - 1); if (R() < pEnemy) addBug(s + 6); },
        bugs() { const s = x, n = ri(9, 11); flat(n); addBug(s + 3); if (R() < 0.3 + DIFF * 0.12) addBug(s + n - 2); hline(s + 4, 3, g - 3); },
        drone() { const s = x; flat(8); drones.push(mkDrone(s + 4, g - 3)); hline(s + 1, 2, g - 1); hline(s + 6, 2, g - 1); },
        q() { const s = x; flat(7); gset(s + 3, g - 4, 3); qblocks.push({ tx: s + 3, ty: g - 4 }); honey.push({ x: (s + 1) * T + 16, y: (g - 1) * T + 16, t: 0 }, { x: (s + 5) * T + 16, y: (g - 1) * T + 16, t: 0 }); },
        cp() { const s = x; flat(8); cps.push({ tx: s + 3, g, on: false }); }
      };
      function mkDrone(tx, row) { return { x0: tx * T, y0: row * T, ax: 60 + R() * 30, ay: 24 + DIFF * 5, sp: 0.9 + DIFF * 0.1 + R() * 0.3, ph: R() * 6, x: 0, y: 0, w: 32, h: 26, dead: 0 }; }
      const miles = [[0.08, 'q'], [0.12, 'bugs'], [0.15, 'mover'], [0.22, 'q'], [0.28, 'bugs'], [0.33, 'cp'], [0.40, 'q'], [0.45, 'bugs'], [0.48, 'mover'], [0.52, 'drone'], [0.55, 'q'], [0.60, 'bugs'], [0.63, 'drone'], [0.66, 'cp'], [0.72, 'q'], [0.76, 'bugs'], [0.80, 'mover'], [0.83, 'drone'], [0.86, 'q'], [0.91, 'bugs'], [0.95, 'drone']];
      flat(12);
      let mi = 0, last = '';
      while (x < LEN) {
        if (mi < miles.length && x >= miles[mi][0] * LEN) { C1[miles[mi][1]](); last = miles[mi][1]; mi++; continue; }
        const pool = [['flat', 2], ['gap', 3 + DIFF * 0.3], ['step', 2], ['floaters', 1.4], ['mover', 0.4], ['spikes', 1.5 + DIFF * 0.2], ['plats', 1.1], ['bugs', 1.4 + DIFF * 0.2]];
        if (late()) pool.push(['drone', 1.6 + DIFF * 0.3]);
        let tot = 0; pool.forEach((p) => { if (p[0] !== last) tot += p[1]; });
        let r = R() * tot, pick = 'flat';
        for (const p of pool) { if (p[0] === last) continue; r -= p[1]; if (r <= 0) { pick = p[0]; break; } }
        C1[pick](); last = pick;
      }
      while (mi < miles.length) { C1[miles[mi][1]](); mi++; }
      const s = x; flat(18);
      goal = { x: (s + 8) * T, y: g * T, g };
      W = x;
    }
    build();

    // ---------- state ----------
    let state = 'start', ended = false, raf = 0, lastT = 0, time = 0;
    let lives = 3, honeyN = 0, kills = 0, right = 0, qi = 0, endTimer = 0;
    const p = { x: 3 * T, y: startG * T - 28, w: 22, h: 28, vx: 0, vy: 0, face: 1, ground: false, coyote: 0, buf: 0, canFlut: true, inv: 0, shield: false, plat: null, anim: 0, rot: 0, sc: 1 };
    let spawn = { x: 3 * T, y: startG * T - 28 };
    const parts = [];
    let toasts = [];
    const cam = { x: 0 };
    let scale = 1, cssW = 800, cssH = 450, dpr = 1, viewW = 800;
    const input = { L: false, R: false, J: false, jp: false };
    const keys = {};
    const touchState = { L: new Set(), R: new Set(), J: new Set() };

    function toast(t, col) { toasts.push({ t, c: col || '#fff', life: 1.8 }); if (toasts.length > 3) toasts.shift(); }
    function burst(x, y, col, n, sp) { for (let i = 0; i < n; i++) { if (parts.length > 160) parts.shift(); const a = R() * Math.PI * 2, v = (sp || 120) * (0.4 + R() * 0.8); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.5 + R() * 0.4, c: col, r: 2 + R() * 2.5 }); } }

    // ---------- sizing ----------
    function resize() {
      const w = Math.max(280, wrap.clientWidth || root.clientWidth || 800);
      const vh = window.innerHeight || 800;
      let h;
      if (w < 640 && vh > w) h = Math.min(Math.round(w * 1.15), Math.round(vh * 0.6));
      else h = Math.min(Math.round(w * 9 / 16), Math.round(vh * (isTouch ? 0.62 : 0.7)));
      h = Math.max(220, h);
      cssW = w; cssH = h;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      scale = h / VIEW_H; viewW = w / scale;
      if (state !== 'play') draw();
    }

    // ---------- collision ----------
    const solid = (tx, ty) => { if (tx < 0 || tx >= W) return true; if (ty < 0 || ty >= H) return false; return grid[ty * WMAX + tx] > 0; };
    let touchedQ = null;
    function noteTile(tx, ty) { if (gget(tx, ty) === 3 && !touchedQ) touchedQ = { tx, ty }; }
    function moveX(e, dx, isP) {
      e.x += dx; let hit = false;
      const y0 = Math.floor(e.y / T), y1 = Math.floor((e.y + e.h - 0.01) / T);
      if (dx > 0) { const tx = Math.floor((e.x + e.w - 0.01) / T); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { if (isP) noteTile(tx, ty); e.x = tx * T - e.w; hit = true; break; } }
      else if (dx < 0) { const tx = Math.floor(e.x / T); for (let ty = y0; ty <= y1; ty++) if (solid(tx, ty)) { if (isP) noteTile(tx, ty); e.x = (tx + 1) * T; hit = true; break; } }
      return hit;
    }
    function moveY(e, dy, isP) {
      e.y += dy; let hit = 0;
      const x0 = Math.floor(e.x / T), x1 = Math.floor((e.x + e.w - 0.01) / T);
      if (dy > 0) { const ty = Math.floor((e.y + e.h - 0.01) / T); if (ty >= 0) for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { if (isP) noteTile(tx, ty); e.y = ty * T - e.h; hit = 1; break; } }
      else if (dy < 0) { const ty = Math.floor(e.y / T); if (ty >= 0) for (let tx = x0; tx <= x1; tx++) if (solid(tx, ty)) { if (isP) noteTile(tx, ty); e.y = (ty + 1) * T; hit = -1; break; } }
      return hit;
    }
    const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

    // ---------- gameplay ----------
    function hurt(fromX) {
      if (p.inv > 0 || state !== 'play') return;
      p.vx = (p.x + p.w / 2 < fromX ? -1 : 1) * 230; p.vy = -330;
      if (p.shield) { p.shield = false; p.inv = 1.2; play('hit'); toast('¡El escudo de miel te protegió!', '#ffd24a'); burst(p.x + 11, p.y + 14, '#ffd24a', 14); return; }
      lives--; play('hit'); p.inv = 1.6; burst(p.x + 11, p.y + 14, '#ff4d6d', 12);
      if (lives <= 0) lose(); else toast('¡Ay! Te quedan ' + lives + (lives === 1 ? ' vida' : ' vidas'), '#ff8fa0');
    }
    function fall() {
      lives--; play('bad');
      if (lives <= 0) { lose(); return; }
      toast('¡Caíste! Vuelves al punto de control', '#ff8fa0');
      p.x = spawn.x; p.y = spawn.y; p.vx = 0; p.vy = 0; p.inv = 1.6; p.plat = null; p.canFlut = true;
      // never respawn atop a bug
      bugs.forEach((b) => { if (!b.dead && Math.abs(b.x - p.x) < 3 * T) b.x += (b.x >= p.x ? 3 : -3) * T; });
    }
    function lose() { if (state !== 'play') return; state = 'lose'; endTimer = 1.0; lives = 0; p.vy = -380; play('lose'); }
    function win() { if (state !== 'play') return; state = 'win'; endTimer = 1.1; play('win'); burst(goal.x, goal.y - 70, '#ffd24a', 40, 200); }
    function finish(w) {
      if (ended) return; ended = true; state = 'done';
      cancelAnimationFrame(raf); raf = 0;
      closeOv();
      const h = Math.min(60, honeyN);
      const score = h * 10 + kills * 50 + right * 100 + (w ? 500 : 0);
      api.end({
        win: !!w, score: Math.round(score), honey: h,
        stats: [['honey', h, 'Miel'], ['bolt', kills, 'Bugs vencidos'], ['star', right, 'Respuestas correctas']],
        msg: w ? '¡Bee.AI llegó a la colmena saltando panal tras panal!' : 'Los bugs de Nyx frenaron a Bee.AI. ¡Inténtalo otra vez!'
      });
    }

    function update(dt) {
      time += dt;
      toasts.forEach((t) => (t.life -= dt)); toasts = toasts.filter((t) => t.life > 0);
      for (const q of parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * dt; }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life <= 0) parts.splice(i, 1);
      // movers
      for (const m of movers) { const ox = m.x; m.x += m.dir * m.spd * dt; if (m.x > m.b) { m.x = m.b; m.dir = -1; } if (m.x < m.a) { m.x = m.a; m.dir = 1; } m.dx = m.x - ox; }
      if (state === 'win') {
        endTimer -= dt; p.x += (goal.x - 11 - p.x) * Math.min(1, dt * 4); p.y += (goal.y - 70 - p.y) * Math.min(1, dt * 4); p.sc = Math.max(0.05, p.sc - dt * 0.8); p.rot += dt * 6;
        if (R() < 0.5) burst(goal.x, goal.y - 60, '#ffd24a', 2, 120);
        if (endTimer <= 0) finish(true); return;
      }
      if (state === 'lose') { endTimer -= dt; p.vy += 1500 * dt; p.y += p.vy * dt; p.rot += dt * 8; if (endTimer <= 0) finish(false); return; }

      // input
      const L = input.L, Rt = input.R;
      const dir = (Rt ? 1 : 0) - (L ? 1 : 0);
      if (dir) p.face = dir;
      const acc = p.ground ? 1500 : 1050, maxV = 195;
      if (dir) { p.vx += dir * acc * dt; if (Math.abs(p.vx) > maxV) p.vx = Math.sign(p.vx) * Math.max(maxV, Math.abs(p.vx) - 900 * dt); }
      else { const f = (p.ground ? 1700 : 500) * dt; p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
      // jump
      if (p.ground) { p.coyote = 0.1; p.canFlut = true; } else p.coyote -= dt;
      if (input.jp) {
        input.jp = false;
        if (p.coyote > 0) doJump();
        else if (p.canFlut) { p.canFlut = false; p.vy = -440; p.buf = 0; burst(p.x + 11, p.y + 22, C.l, 6, 70); }
        else p.buf = 0.12;
      }
      if (p.buf > 0) { p.buf -= dt; if (p.coyote > 0) doJump(); }
      let grav = 1700; if (!input.J && p.vy < 0) grav *= 2.4;
      p.vy = Math.min(760, p.vy + grav * dt);
      // carried by platform
      if (p.plat) moveX(p, p.plat.dx, true);
      // integrate (substeps)
      const prevBottom = p.y + p.h;
      const dx = p.vx * dt, dy = p.vy * dt, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 10));
      p.ground = false; touchedQ = null;
      for (let i = 0; i < n; i++) {
        if (moveX(p, dx / n, true)) p.vx = 0;
        const h = moveY(p, dy / n, true);
        if (h === 1) { p.ground = true; p.vy = 0; } else if (h === -1) { p.vy = 30; }
      }
      // moving platforms (one-way)
      p.plat = null;
      if (p.vy >= 0) for (const m of movers) {
        if (p.x + p.w > m.x + 2 && p.x < m.x + m.w - 2 && prevBottom <= m.y + 6 && p.y + p.h >= m.y) { p.y = m.y - p.h; p.vy = 0; p.ground = true; p.plat = m; break; }
      }
      if (p.x < 0) p.x = 0;
      if (p.inv > 0) p.inv -= dt;
      p.anim += dt * (Math.abs(p.vx) > 20 && p.ground ? Math.abs(p.vx) / 18 : 3);
      if (touchedQ) { openQuestion(touchedQ); return; }
      if (p.y > VIEW_H + 60) { fall(); if (state !== 'play') return; }

      // honey
      for (const h of honey) {
        if (h.got) continue;
        if (Math.abs(h.x - (p.x + p.w / 2)) < 18 && Math.abs(h.y - (p.y + p.h / 2)) < 22) { h.got = true; honeyN++; play('honey'); burst(h.x, h.y, '#ffc83d', 6, 90); }
      }
      // spikes
      for (const s of spikes) {
        const box = { x: s.tx * T + 4, y: s.ty * T + 14, w: T - 8, h: T - 14 };
        if (overlap(p, box)) { hurt(box.x + box.w / 2); if (state === 'play' && p.vy > -300) p.vy = -420; }
      }
      // bugs
      for (const b of bugs) {
        if (b.dead) { b.dead += dt; continue; }
        if (Math.abs(b.x - p.x) > viewW + 200) continue;
        b.vy = Math.min(700, b.vy + 1500 * dt);
        if (moveX(b, b.vx * dt, false)) b.vx = -b.vx;
        if (moveY(b, b.vy * dt, false) === 1) b.vy = 0;
        const ahead = b.vx > 0 ? b.x + b.w + 1 : b.x - 1;
        if (!solid(Math.floor(ahead / T), Math.floor((b.y + b.h + 2) / T))) b.vx = -b.vx;
        if (spikes.some((s) => s.ty === Math.floor((b.y + 4) / T) && s.tx === Math.floor(ahead / T))) b.vx = -b.vx;
        b.ph += dt * 14;
        if (b.y > VIEW_H + 40) b.dead = 1;
        if (overlap(p, b)) stompOr(b, prevBottom);
      }
      // drones
      for (const d of drones) {
        if (d.dead) { d.dead += dt; continue; }
        const t = time * d.sp + d.ph;
        d.x = d.x0 + Math.sin(t * 0.7) * d.ax - d.w / 2; d.y = d.y0 + Math.sin(t * 1.9) * d.ay;
        if (overlap(p, d)) stompOr(d, prevBottom);
      }
      // checkpoints
      for (const c of cps) {
        if (!c.on && p.x > c.tx * T) { c.on = true; spawn = { x: c.tx * T + 4, y: c.g * T - p.h }; play('power'); toast('¡Punto de control!', C.acc); burst(c.tx * T + 16, c.g * T - 60, C.acc, 18, 150); }
      }
      // goal
      if (p.x + p.w > goal.x - 10 && p.y + p.h > goal.y - 120) win();
      // camera
      const target = p.x + p.w / 2 - viewW * 0.38;
      cam.x += (target - cam.x) * Math.min(1, dt * 8);
      cam.x = Math.max(0, Math.min(W * T - viewW, cam.x));
    }
    function doJump() { p.vy = -565; p.coyote = 0; p.buf = 0; p.ground = false; p.plat = null; }
    function stompOr(e, prevBottom) {
      if (p.vy > 40 && prevBottom <= e.y + 10) {
        e.dead = 0.001; kills++; play('hit'); burst(e.x + e.w / 2, e.y + e.h / 2, '#ff4d6d', 12, 140);
        p.vy = input.J ? -560 : -400; p.canFlut = true;
      } else hurt(e.x + e.w / 2);
    }

    // ---------- question overlay ----------
    let ov = null, qTimer = 0, qAnswered = false, qCur = null, qBlock = null, qKeyHandler = null;
    function closeOv() { if (ov) { ov.remove(); ov = null; } if (qTimer) { clearTimeout(qTimer); timers.delete(qTimer); qTimer = 0; } qKeyHandler = null; }
    function clearInput() { input.L = input.R = input.J = input.jp = false; Object.keys(keys).forEach((k) => (keys[k] = false)); for (const k in touchState) touchState[k].clear(); ctrl.querySelectorAll('.pl-btn').forEach((b) => b.classList.remove('on')); }
    function openQuestion(tb) {
      const qs = api.qs || [];
      gset(tb.tx, tb.ty, 4);
      if (!qs.length) { p.shield = true; return; }
      state = 'question'; clearInput(); p.vy = Math.max(p.vy, 30);
      qBlock = tb; qCur = qs[qi % qs.length]; qi++; qAnswered = false;
      play('whoosh');
      ov = document.createElement('div'); ov.className = 'pl-ov';
      const card = document.createElement('div'); card.className = 'pl-card';
      card.innerHTML = '<div class="pl-tag">⬢ Panal del saber</div><div class="pl-qt"></div><div class="pl-opts"></div><div class="pl-fb"></div><div class="pl-bar"><i></i></div><button class="pl-go" style="display:none">Seguir</button>';
      card.querySelector('.pl-qt').innerHTML = qCur.t;
      const opts = card.querySelector('.pl-opts');
      const letters = ['1', '2', '3', '4'];
      qCur.o.forEach((o, i) => {
        const b = document.createElement('button'); b.className = 'pl-opt';
        b.innerHTML = '<b>' + letters[i] + '</b> ';
        const sp = document.createElement('span'); sp.innerHTML = o; b.appendChild(sp);
        b.addEventListener('click', () => answer(i, card));
        opts.appendChild(b);
      });
      card.querySelector('.pl-go').addEventListener('click', resumeFromQ);
      ov.appendChild(card); stage.appendChild(ov);
      qKeyHandler = (k) => { if (!qAnswered) { const i = parseInt(k, 10) - 1; if (i >= 0 && i < qCur.o.length) answer(i, card); } else if (k === 'Enter' || k === ' ') resumeFromQ(); };
      draw();
    }
    function answer(i, card) {
      if (qAnswered) return; qAnswered = true;
      const ok = i === qCur.a;
      const btns = card.querySelectorAll('.pl-opt');
      btns.forEach((b, j) => { b.disabled = true; if (j === qCur.a) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
      const fb = card.querySelector('.pl-fb'); fb.style.display = 'block';
      let head;
      if (ok) {
        right++; honeyN += 5; play('ok'); later(() => play('power'), 250);
        gset(qBlock.tx, qBlock.ty, 4);
        if (!p.shield) { p.shield = true; head = '¡Correcto! Ganas un Escudo de miel y +5 miel'; }
        else { lives = Math.min(5, lives + 1); head = '¡Correcto! Ganas +1 vida y +5 miel'; }
        burst(qBlock.tx * T + 16, qBlock.ty * T + 16, '#ffd24a', 20, 160);
      } else {
        play('bad'); gset(qBlock.tx, qBlock.ty, 5);
        const lost = Math.min(3, honeyN); honeyN -= lost;
        head = 'Ups, no era esa.' + (lost ? ' Pierdes ' + lost + ' de miel.' : '');
      }
      fb.innerHTML = '<div class="t ' + (ok ? 'ok' : 'bad') + '"></div><div class="w"></div>';
      fb.querySelector('.t').textContent = head;
      fb.querySelector('.w').innerHTML = qCur.why || '';
      const go = card.querySelector('.pl-go'); go.style.display = 'inline-block'; go.textContent = 'Seguir ▶';
      const bar = card.querySelector('.pl-bar'); bar.style.display = 'block';
      const ms = 4200;
      const bi = bar.querySelector('i'); bi.style.transition = 'transform ' + ms + 'ms linear';
      requestAnimationFrame(() => { bi.style.transform = 'scaleX(0)'; });
      qTimer = later(resumeFromQ, ms);
      try { go.focus({ preventScroll: true }); } catch (e) {}
    }
    function resumeFromQ() {
      if (state !== 'question' || !qAnswered) return;
      closeOv(); clearInput(); state = 'play'; p.inv = Math.max(p.inv, 0.4); lastT = performance.now();
    }

    // ---------- pause ----------
    function pause() {
      if (state !== 'play') return;
      state = 'paused'; clearInput(); closeOv();
      ov = document.createElement('div'); ov.className = 'pl-ov';
      ov.innerHTML = '<div class="pl-card"><h2>Pausa</h2><p>Bee.AI te espera en el panal.</p><button class="pl-go">Seguir</button></div>';
      ov.querySelector('.pl-go').addEventListener('click', resume);
      stage.appendChild(ov); draw();
    }
    function resume() { if (state !== 'paused') return; closeOv(); state = 'play'; lastT = performance.now(); }

    // ---------- start ----------
    function startCard() {
      ov = document.createElement('div'); ov.className = 'pl-ov';
      ov.innerHTML = '<div class="pl-card"><img alt="" src="' + api.img('bee-fly') + '"><h2>Saltos del Panal</h2>' +
        '<p>Un bug dañó las alas de Bee.AI. ¡Corre y salta por los panales hasta la colmena! Pisa a los bugs desde arriba.</p>' +
        '<p><b>Teclado:</b> ← → o A D para moverte, ↑ W o Espacio para saltar (en el aire, un aleteo extra). <b>Táctil:</b> ◀ ▶ y «Saltar».</p>' +
        '<p>Toca los <b style="color:#ffd24a">Panales del saber</b> dorados y responde para ganar un escudo de miel.</p>' +
        '<button class="pl-go">¡Jugar!</button></div>';
      const im = ov.querySelector('img'); im.style.filter = api.skin || 'none';
      ov.querySelector('.pl-go').addEventListener('click', () => { play('click'); closeOv(); state = 'play'; pauseBtn.style.display = 'block'; toast('¡Corre hacia la colmena! →', '#ffd24a'); lastT = performance.now(); if (!raf) raf = requestAnimationFrame(loop); });
      stage.appendChild(ov);
    }

    // ---------- input ----------
    function syncKeys() {
      input.L = !!(keys.ArrowLeft || keys.KeyA || touchState.L.size);
      input.R = !!(keys.ArrowRight || keys.KeyD || touchState.R.size);
      input.J = !!(keys.ArrowUp || keys.KeyW || keys.Space || touchState.J.size);
    }
    const GAME_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'Space'];
    on(window, 'keydown', (e) => {
      const tg = e.target; if (tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA')) return;
      if (state === 'question' && qKeyHandler) { if (/^Digit[1-4]$/.test(e.code) || /^Numpad[1-4]$/.test(e.code)) { e.preventDefault(); qKeyHandler(e.code.slice(-1)); } else if (e.code === 'Enter') { e.preventDefault(); qKeyHandler('Enter'); } else if (GAME_KEYS.includes(e.code)) e.preventDefault(); return; }
      if (state === 'paused' && (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Enter')) { e.preventDefault(); resume(); return; }
      if (state !== 'play') return;
      if (e.code === 'KeyP' || e.code === 'Escape') { e.preventDefault(); pause(); return; }
      if (!GAME_KEYS.includes(e.code)) return;
      e.preventDefault();
      const isJ = e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space';
      if (isJ && !keys[e.code] && !e.repeat) input.jp = true;
      keys[e.code] = true; syncKeys();
    });
    on(window, 'keyup', (e) => { if (keys[e.code]) { keys[e.code] = false; syncKeys(); } });
    on(window, 'blur', () => { clearInput(); });
    ctrl.querySelectorAll('.pl-btn').forEach((b) => {
      const k = b.dataset.k;
      const down = (e) => { e.preventDefault(); if (state !== 'play') return; try { b.setPointerCapture(e.pointerId); } catch (er) {} if (k === 'J' && !touchState.J.size) input.jp = true; touchState[k].add(e.pointerId); b.classList.add('on'); syncKeys(); };
      const up = (e) => { touchState[k].delete(e.pointerId); if (!touchState[k].size) b.classList.remove('on'); syncKeys(); };
      on(b, 'pointerdown', down); on(b, 'pointerup', up); on(b, 'pointercancel', up); on(b, 'lostpointercapture', up);
      on(b, 'contextmenu', (e) => e.preventDefault());
    });
    on(pauseBtn, 'click', () => { if (state === 'play') pause(); else if (state === 'paused') resume(); });
    on(document, 'visibilitychange', () => { if (document.hidden) pause(); });
    on(window, 'resize', resize);

    // ---------- drawing ----------
    function hexPath(cx, cy, r, flatTop) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = Math.PI / 3 * i + (flatTop ? 0 : Math.PI / 6); const x = cx + r * Math.cos(a), y = cy + r * Math.sin(a); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath();
    }
    function mkPattern(w, h, bg, stroke, lw, alpha) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
      if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
      x.strokeStyle = stroke; x.lineWidth = lw; x.globalAlpha = alpha;
      const rx = w / 2, ry = h / 3;
      const hex = (cx, cy) => { x.beginPath(); x.moveTo(cx, cy - ry); x.lineTo(cx + rx, cy - ry / 2); x.lineTo(cx + rx, cy + ry / 2); x.lineTo(cx, cy + ry); x.lineTo(cx - rx, cy + ry / 2); x.lineTo(cx - rx, cy - ry / 2); x.closePath(); x.stroke(); };
      // pointy-top tiling: centers at (0,0),(w,0),(w/2,h/2),(0,h),(w,h)
      [[0, 0], [w, 0], [w / 2, h / 2], [0, h], [w, h]].forEach((q) => hex(q[0], q[1]));
      return ctx.createPattern(c, 'repeat');
    }
    const groundPat = mkPattern(32, 56, C.gr2, C.gr, 2, 1);
    const skyPat = mkPattern(80, 140, null, C.acc, 1.5, 0.08);

    function hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

    function drawBg() {
      const g = ctx.createLinearGradient(0, 0, 0, cssH);
      g.addColorStop(0, C.sky[0]); g.addColorStop(1, C.sky[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, cssW, cssH);
      // far hex pattern parallax
      ctx.save(); ctx.translate(-(cam.x * scale * 0.15) % 80, 0); ctx.fillStyle = skyPat; ctx.fillRect(0, 0, cssW + 80, cssH); ctx.restore();
      // mid honeycomb towers
      ctx.save(); ctx.scale(scale, scale);
      const px = cam.x * 0.4, spacing = 150;
      const i0 = Math.floor(px / spacing) - 1, i1 = Math.ceil((px + viewW) / spacing) + 1;
      for (let i = i0; i <= i1; i++) {
        const hgt = 3 + Math.floor(hash(i) * 6), bx = i * spacing - px + hash(i + 9) * 60;
        ctx.fillStyle = C.d; ctx.globalAlpha = 0.55;
        for (let k = 0; k < hgt; k++) { hexPath(bx + (k % 2) * 13, VIEW_H - 40 - k * 24, 15, false); ctx.fill(); }
        ctx.globalAlpha = 0.25; ctx.strokeStyle = C.acc; ctx.lineWidth = 1;
        for (let k = 0; k < hgt; k++) { hexPath(bx + (k % 2) * 13, VIEW_H - 40 - k * 24, 15, false); ctx.stroke(); }
        if (hash(i + 3) > 0.6) { ctx.globalAlpha = 0.5 + 0.3 * Math.sin(time * 2 + i); ctx.fillStyle = '#ffc83d'; hexPath(bx + ((hgt - 1) % 2) * 13, VIEW_H - 40 - (hgt - 1) * 24, 6, false); ctx.fill(); }
      }
      ctx.globalAlpha = 1; ctx.restore();
    }

    function drawTiles(x0, x1) {
      // ground columns
      for (let tx = x0; tx <= x1; tx++) {
        if (tx < 0 || tx >= W) continue;
        let ty = 0;
        while (ty < H) {
          const v = gget(tx, ty);
          if (v === 1) {
            let e = ty; while (e < H && gget(tx, e) === 1) e++;
            ctx.fillStyle = groundPat; ctx.fillRect(tx * T, ty * T, T, (e - ty) * T + 40);
            if (gget(tx, ty - 1) !== 1) {
              // top crust
              ctx.fillStyle = C.b; ctx.fillRect(tx * T, ty * T, T, 7);
              ctx.fillStyle = C.acc; ctx.globalAlpha = 0.8; ctx.fillRect(tx * T, ty * T, T, 2); ctx.globalAlpha = 1;
              ctx.fillStyle = C.gr; hexPath(tx * T + 16, ty * T + 7, 6, true); ctx.fill();
            }
            if (gget(tx - 1, ty) !== 1 && tx > 0) { ctx.fillStyle = C.b; ctx.fillRect(tx * T, ty * T, 3, (e - ty) * T + 40); }
            if (gget(tx + 1, ty) !== 1 && tx < W - 1) { ctx.fillStyle = C.b; ctx.fillRect(tx * T + T - 3, ty * T, 3, (e - ty) * T + 40); }
            ty = e;
          } else if (v === 2) {
            const cx = tx * T + 16, cy = ty * T + 16;
            const gr = ctx.createLinearGradient(0, ty * T, 0, ty * T + T);
            gr.addColorStop(0, C.l); gr.addColorStop(0.35, C.b); gr.addColorStop(1, C.d);
            ctx.fillStyle = gr; hexPath(cx, cy, 18, true); ctx.fill();
            ctx.strokeStyle = C.acc; ctx.lineWidth = 2; ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,.25)'; hexPath(cx, cy, 9, true); ctx.stroke();
            ty++;
          } else if (v >= 3) { drawQ(tx, ty, v); ty++; }
          else ty++;
        }
      }
    }
    function drawQ(tx, ty, v) {
      const cx = tx * T + 16, cy = ty * T + 16 + (v === 3 ? Math.sin(time * 3 + tx) * 2 : 0);
      ctx.save();
      if (v === 3) { ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 14 + 6 * Math.sin(time * 4); }
      const gr = ctx.createLinearGradient(0, cy - 18, 0, cy + 18);
      if (v === 5) { gr.addColorStop(0, '#9a9a9a'); gr.addColorStop(1, '#4a4a4a'); }
      else if (v === 4) { gr.addColorStop(0, '#d9a531'); gr.addColorStop(1, '#7a5200'); }
      else { gr.addColorStop(0, '#fff1a8'); gr.addColorStop(0.45, '#ffc83d'); gr.addColorStop(1, '#d98500'); }
      ctx.fillStyle = gr; hexPath(cx, cy, 19, false); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = v === 5 ? '#cfcfcf' : '#fff6cf'; ctx.lineWidth = 2; ctx.stroke();
      ctx.strokeStyle = 'rgba(80,40,0,.45)'; ctx.lineWidth = 1.5; hexPath(cx, cy, 12, false); ctx.stroke();
      ctx.fillStyle = v === 5 ? '#2a2a2a' : '#4a2a00'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 13px system-ui,sans-serif';
      ctx.fillText(v === 3 ? 'IA' : v === 4 ? '✓' : '×', cx, cy + 1);
      ctx.restore();
    }
    function drawSpike(s) {
      const x = s.tx * T, y = s.ty * T, gl = ((time * 12 | 0) + s.tx * 3) % 9 === 0;
      const ox = gl ? 2 : 0;
      if (gl) { ctx.fillStyle = 'rgba(0,255,255,.5)'; tri(x - 2, y); }
      ctx.fillStyle = '#ff2d55'; tri(x + ox, y);
      ctx.strokeStyle = '#5a0010'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.strokeStyle = '#ffb3c1'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(x + 4, y + 29); ctx.lineTo(x + 12, y + 29); ctx.lineTo(x + 16, y + 25); ctx.lineTo(x + 28, y + 25); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillRect(x + 15, y + 24, 2, 2); ctx.fillRect(x + 3, y + 28, 2, 2);
    }
    function tri(x, y) { ctx.beginPath(); for (let k = 0; k < 3; k++) { const bx = x + 2 + k * 9.5; ctx.moveTo(bx, y + T); ctx.lineTo(bx + 4.75, y + 12 + (k === 1 ? -2 : 2)); ctx.lineTo(bx + 9.5, y + T); } ctx.closePath(); ctx.fill(); }
    function drawBug(b) {
      const cx = b.x + b.w / 2, by = b.y + b.h;
      ctx.save(); ctx.translate(cx, by);
      if (b.dead) { ctx.scale(1 + b.dead, Math.max(0.15, 0.4 - b.dead)); ctx.globalAlpha = Math.max(0, 1 - b.dead * 2.2); }
      const f = b.vx >= 0 ? 1 : -1;
      ctx.strokeStyle = '#120812'; ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const lx = -8 + k * 8, sw = Math.sin(b.ph + k * 2) * 3;
        ctx.beginPath(); ctx.moveTo(lx, -6); ctx.lineTo(lx - 4 + sw, -1); ctx.lineTo(lx - 5 + sw, 0); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(lx + 2, -6); ctx.lineTo(lx + 6 - sw, -1); ctx.lineTo(lx + 7 - sw, 0); ctx.stroke();
      }
      ctx.fillStyle = '#1b1022'; ctx.beginPath(); ctx.ellipse(0, -9, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5b2a4a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, -17); ctx.lineTo(0, -3); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.ellipse(-4, -13, 5, 2.5, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff2d55'; ctx.shadowColor = '#ff2d55'; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(f * 8, -11, 2.6, 0, 7); ctx.arc(f * 3, -12, 2.2, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1b1022'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(f * 6, -17); ctx.lineTo(f * 10, -22); ctx.moveTo(f * 2, -17); ctx.lineTo(f * 4, -23); ctx.stroke();
      ctx.restore();
    }
    function drawDrone(d) {
      const cx = d.x + d.w / 2, cy = d.y + d.h / 2;
      ctx.save(); ctx.translate(cx, cy);
      if (d.dead) { ctx.globalAlpha = Math.max(0, 1 - d.dead * 2); ctx.rotate(d.dead * 6); ctx.translate(0, d.dead * 60); }
      const gl = ((time * 10 | 0) + (d.x0 | 0)) % 11 === 0;
      ctx.scale(1.2, 1.2);
      if (gl) { ctx.fillStyle = 'rgba(0,255,255,.45)'; hexPath(3, 0, 13, true); ctx.fill(); }
      ctx.strokeStyle = '#ff8fa0'; ctx.lineWidth = 1.5; const rw = 12 * Math.abs(Math.sin(time * 30));
      ctx.beginPath(); ctx.moveTo(-rw, -14); ctx.lineTo(rw, -14); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, -9); ctx.stroke();
      ctx.fillStyle = '#23142b'; hexPath(0, 0, 13, true); ctx.fill(); ctx.strokeStyle = '#ff2d55'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ff2d55'; ctx.shadowColor = '#ff2d55'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(0, 1, 4.5, 0, 7); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    function drawMover(m) {
      for (let i = 0; i < 3; i++) {
        const cx = m.x + i * T + 16, cy = m.y + 8;
        ctx.fillStyle = '#ffc83d'; hexPath(cx, cy, 16, true); ctx.save(); ctx.clip();
        ctx.fillStyle = C.b; ctx.fillRect(cx - 16, cy - 2, 32, 20); ctx.restore();
        ctx.strokeStyle = C.l; ctx.lineWidth = 2; hexPath(cx, cy, 16, true); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,200,61,.35)'; ctx.fillRect(m.x + 10, m.y + 20, m.w - 20, 2 + Math.abs(Math.sin(time * 8)) * 3);
    }
    function drawCP(c) {
      const x = c.tx * T + 16, y = c.g * T;
      ctx.strokeStyle = c.on ? C.acc : '#8a8a8a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 58); ctx.stroke();
      ctx.save(); if (c.on) { ctx.shadowColor = C.acc; ctx.shadowBlur = 16; }
      ctx.fillStyle = c.on ? C.acc : '#5a5a5a'; hexPath(x + 12, y - 58, 13, false); ctx.fill();
      ctx.restore();
      ctx.fillStyle = c.on ? C.d : '#ccc'; ctx.font = '900 11px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c.on ? '✓' : '⬢', x + 12, y - 58);
    }
    function drawGoal() {
      const x = goal.x, y = goal.y - 70;
      ctx.save();
      ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 25;
      const rg = ctx.createRadialGradient(x, y, 4, x, y, 58);
      rg.addColorStop(0, '#fff7cf'); rg.addColorStop(0.5, '#ffc83d'); rg.addColorStop(1, C.acc);
      ctx.fillStyle = rg; hexPath(x, y, 58, false); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 6; ctx.stroke();
      for (let k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(122,74,0,' + (0.5 - k * 0.12) + ')'; ctx.lineWidth = 3; ctx.save(); ctx.translate(x, y); ctx.rotate(time * (0.6 + k * 0.4) * (k % 2 ? -1 : 1)); hexPath(0, 0, 40 - k * 12, false); ctx.stroke(); ctx.restore(); }
      for (let k = 0; k < 6; k++) { const a = Math.PI / 3 * k + time * 0.5; ctx.fillStyle = '#ffd24a'; hexPath(x + Math.cos(a) * 74, y + Math.sin(a) * 74, 7, false); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.font = '900 16px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = 4; ctx.strokeText('Colmena', x, y - 84); ctx.fillText('Colmena', x, y - 84);
      ctx.restore();
    }
    function drawBee() {
      if (state === 'lose' || state === 'win' || p.inv <= 0 || Math.floor(time * 14) % 2 === 0 || state !== 'play') {
        const cx = p.x + p.w / 2, by = p.y + p.h;
        const bob = p.ground && Math.abs(p.vx) > 20 ? Math.abs(Math.sin(p.anim)) * -3 : (p.ground ? 0 : Math.sin(time * 18) * 1.2);
        ctx.save(); ctx.translate(cx, by - 16 + bob);
        if (p.shield) {
          const rg = ctx.createRadialGradient(0, 0, 8, 0, 0, 34);
          rg.addColorStop(0, 'rgba(255,210,74,0)'); rg.addColorStop(0.7, 'rgba(255,210,74,.28)'); rg.addColorStop(1, 'rgba(255,210,74,0)');
          ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
          ctx.strokeStyle = 'rgba(255,220,110,' + (0.55 + 0.3 * Math.sin(time * 6)) + ')'; ctx.lineWidth = 2; hexPath(0, 0, 28, false); ctx.stroke();
        }
        if (p.rot) ctx.rotate(p.rot);
        ctx.scale(p.face * p.sc, p.sc);
        const im = IMG['bee-fly'];
        if (ready(im)) { ctx.filter = api.skin || 'none'; ctx.drawImage(im, -25, -20, 50, 39); ctx.filter = 'none'; }
        else { ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 12, 0, 0, 7); ctx.fill(); }
        ctx.restore();
      }
    }
    function drawHud() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = cssW < 500 ? 0.85 : 1;
      ctx.save(); ctx.scale(s, s);
      ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(6, 6, 158, 40, 12); ctx.fill();
      const hi = IMG.heart;
      for (let i = 0; i < Math.max(3, lives); i++) {
        ctx.globalAlpha = i < lives ? 1 : 0.25;
        if (ready(hi)) ctx.drawImage(hi, 14 + i * 24, 15, 22, 19); else { ctx.fillStyle = '#ff4d6d'; ctx.fillRect(14 + i * 24, 15, 20, 18); }
      }
      ctx.globalAlpha = 1;
      const hx = 14 + Math.max(3, lives) * 24 + 4;
      if (p.shield) { ctx.fillStyle = '#ffd24a'; hexPath(hx + 9, 25, 10, false); ctx.fill(); ctx.fillStyle = '#4a2a00'; ctx.font = '900 10px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('E', hx + 9, 26); }
      ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(170, 6, 86, 40, 12); ctx.fill();
      const ho = IMG.honey; if (ready(ho)) ctx.drawImage(ho, 178, 12, 25, 28);
      ctx.fillStyle = '#fff'; ctx.font = '800 20px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(String(honeyN), 208, 27);
      ctx.restore();
      // progress
      const narrow = cssW < 500;
      const bx = narrow ? 8 : Math.round(264 * s), bw = narrow ? cssW - 16 : Math.max(60, cssW - bx - 66), by = narrow ? 62 : 20 * s;
      ctx.fillStyle = 'rgba(0,0,0,.45)'; rr(bx, by - 2, bw, 14, 7); ctx.fill();
      const pr = Math.max(0, Math.min(1, (p.x) / (goal.x - 20)));
      ctx.fillStyle = '#ffc83d'; rr(bx + 2, by, Math.max(10, (bw - 4) * pr), 10, 5); ctx.fill();
      for (const c of cps) { const cx = bx + 2 + (bw - 4) * (c.tx * T / (goal.x - 20)); ctx.fillStyle = c.on ? C.acc : '#bbb'; ctx.fillRect(cx - 1, by - 3, 3, 16); }
      ctx.fillStyle = '#ffd24a'; hexPath(bx + bw - 6, by + 5, 9, false); ctx.fill();
      // toasts
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      toasts.forEach((t, i) => {
        const a = Math.min(1, t.life * 2);
        ctx.globalAlpha = a; ctx.font = '800 ' + (cssW < 500 ? 17 : 21) + 'px system-ui,sans-serif';
        const y = (cssW < 500 ? 100 : 76) + i * 30;
        ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(t.t, cssW / 2, y); ctx.fillStyle = t.c; ctx.fillText(t.t, cssW / 2, y);
      });
      ctx.globalAlpha = 1;
    }
    function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawBg();
      const k = dpr * scale;
      ctx.setTransform(k, 0, 0, k, -Math.round(cam.x * k), 0);
      const x0 = Math.floor(cam.x / T) - 1, x1 = Math.ceil((cam.x + viewW) / T) + 1;
      const vis = (x, m) => x > cam.x - (m || 80) && x < cam.x + viewW + (m || 80);
      if (vis(goal.x, 140)) drawGoal();
      for (const c of cps) if (vis(c.tx * T)) drawCP(c);
      drawTiles(x0, x1);
      for (const s of spikes) if (vis(s.tx * T)) drawSpike(s);
      for (const m of movers) if (vis(m.x, 120)) drawMover(m);
      const ho = IMG.honey, hr = ready(ho);
      for (const h of honey) {
        if (h.got || !vis(h.x)) continue;
        const yy = h.y + Math.sin(time * 3 + h.x * 0.05) * 2;
        if (hr) ctx.drawImage(ho, h.x - 8, yy - 9, 16, 18); else { ctx.fillStyle = '#ffc83d'; ctx.beginPath(); ctx.arc(h.x, yy, 6, 0, 7); ctx.fill(); }
      }
      for (const b of bugs) if ((!b.dead || b.dead < 0.5) && vis(b.x)) drawBug(b);
      for (const d of drones) if ((!d.dead || d.dead < 0.5) && vis(d.x0, 160)) drawDrone(d);
      drawBee();
      for (const q of parts) { ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 2)); ctx.fillStyle = q.c; ctx.fillRect(q.x - q.r / 2, q.y - q.r / 2, q.r, q.r); }
      ctx.globalAlpha = 1;
      drawHud();
    }

    function loop(t) {
      raf = 0;
      if (ended) return;
      const dt = Math.min(0.05, Math.max(0, (t - lastT) / 1000)); lastT = t;
      if (state === 'play' || state === 'win' || state === 'lose') update(dt);
      if (ended) return;
      draw();
      raf = requestAnimationFrame(loop);
    }

    // ---------- debug ----------
    if (api.debug) {
      window.__arcWin = () => { if (ended) return; closeOv(); if (state !== 'play') state = 'play'; win(); finish(true); };
      window.__arcLose = () => { if (ended) return; closeOv(); state = 'play'; p.shield = false; p.inv = 0; lives = 1; hurt(p.x + 100); finish(false); };
      window.__arcState = () => ({ state, lives, honey: honeyN, kills, right, x: p.x, y: p.y, shield: p.shield, W: W * T, goal: goal.x, q: qblocks.map((b) => b.tx * T), bugs: bugs.length, drones: drones.length, movers: movers.length });
      window.__arcTeleport = (x, y) => { p.x = x; p.y = y || 0; p.vy = 0; p.vx = 0; cam.x = Math.max(0, x - 200); };
    }

    resize();
    startCard();
    raf = requestAnimationFrame((t) => { lastT = t; loop(t); });

    return {
      stop() {
        if (raf) cancelAnimationFrame(raf); raf = 0; ended = true;
        timers.forEach((id) => clearTimeout(id)); timers.clear(); qTimer = 0;
        offs.forEach((f) => f()); offs.length = 0;
        if (api.debug) { delete window.__arcWin; delete window.__arcLose; delete window.__arcState; delete window.__arcTeleport; }
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    };
  };
})();
