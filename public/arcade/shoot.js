(() => {
  window.PGAMES = window.PGAMES || {};
  window.PGAMES['shoot'] = function (api) {
    const root = api.root;
    const P = api.planet || {};
    const sfx = api.sfx || {};
    const diff = Math.max(0, Math.min(5, +api.diff || 0));
    const S = (n) => { try { if (typeof sfx[n] === 'function') sfx[n](); } catch (e) { /* ignore */ } };
    const COL = {
      l: P.l || '#d7ffd9', b: P.b || '#2fa86a', d: P.d || '#0e3326', g: P.g || 'rgba(47,168,106,.55)',
      acc: P.acc || '#5cff9d', sky: (P.sky && P.sky.length === 2) ? P.sky : ['#04140e', '#0d3324'],
      gr: P.gr || '#13563a', gr2: P.gr2 || '#0a3022'
    };
    const NYX = '#b44dff', NYX2 = '#ff3df0', METAL = '#2b2442', PLATE = '#55467f', HONEY = '#ffb627', HONEY2 = '#ff8a00';
    const dec = (s) => { const t = document.createElement('textarea'); t.innerHTML = String(s == null ? '' : s); return t.value; };
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const hrand = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

    // ---------- assets ----------
    const imgs = {};
    ['bee-fly', 'heart', 'honey', 'bolt'].forEach((n) => {
      const im = new Image();
      try { im.src = api.img(n); } catch (e) { /* ignore */ }
      imgs[n] = im;
    });
    const ready = (im) => im && im.complete && im.naturalWidth > 0;

    // ---------- DOM ----------
    const wrap = document.createElement('div');
    wrap.className = 'arc-shoot';
    const style = document.createElement('style');
    style.textContent = `
.arc-shoot{position:relative;width:100%;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;-webkit-tap-highlight-color:transparent}
.arc-shoot *{box-sizing:border-box}
.arc-shoot .st{position:relative;width:100%;border-radius:14px;overflow:hidden;background:${COL.sky[0]};box-shadow:0 0 0 2px ${COL.d},0 6px 24px rgba(0,0,0,.35)}
.arc-shoot canvas{display:block;width:100%;touch-action:none}
.arc-shoot .ctl{display:none;justify-content:space-between;align-items:center;padding:8px 4px 2px;touch-action:none}
.arc-shoot.touch .ctl{display:flex}
.arc-shoot.ovl .ctl{position:absolute;left:0;right:0;bottom:0;padding:6px 10px;pointer-events:none;opacity:.6}
.arc-shoot.ovl .pad{grid-template-columns:repeat(3,48px);grid-template-rows:repeat(2,48px);gap:4px}
.arc-shoot.ovl .fire{width:96px;height:64px;font-size:15px}
.arc-shoot.ovl .ctl>*{pointer-events:auto}
.arc-shoot .pad{display:grid;grid-template-columns:repeat(3,52px);grid-template-rows:repeat(2,52px);gap:6px}
.arc-shoot .btn{touch-action:none;border:2px solid ${COL.acc};background:rgba(0,0,0,.45);color:#fff;border-radius:14px;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center;cursor:pointer;min-width:48px;min-height:48px;padding:0}
.arc-shoot .btn.on{background:${COL.b};box-shadow:0 0 14px ${COL.g}}
.arc-shoot .acts{display:flex;gap:10px;align-items:center}
.arc-shoot .bomb{width:76px;height:64px;font-size:15px;border-color:${HONEY};flex-direction:column;line-height:1.1}
.arc-shoot .fire{width:104px;height:84px;font-size:18px;border-color:${HONEY};background:rgba(255,182,39,.22);border-radius:22px}
.arc-shoot .fire.on{background:${HONEY2}}
.arc-shoot .bomb.on{background:${HONEY2}}
.arc-shoot .ov{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:12px;background:rgba(3,8,6,.72);z-index:5;overflow:auto}
.arc-shoot .ov[hidden]{display:none}
.arc-shoot .card{background:linear-gradient(180deg,${COL.d},#090c14);border:2px solid ${COL.acc};border-radius:18px;padding:18px 18px 16px;max-width:560px;width:100%;text-align:center;box-shadow:0 0 30px ${COL.g}}
.arc-shoot .card h2{margin:4px 0 8px;font-size:clamp(24px,5vw,34px);color:${HONEY};letter-spacing:.5px;text-shadow:0 2px 0 #6b3b00}
.arc-shoot .card p{margin:6px 0;font-size:16px;line-height:1.4;color:${COL.l}}
.arc-shoot .card img{width:110px;height:auto;filter:${api.skin || 'none'}}
.arc-shoot .go{margin-top:12px;font-size:20px;font-weight:800;padding:12px 34px;border-radius:999px;border:0;background:${HONEY};color:#3a2000;cursor:pointer;min-height:48px;box-shadow:0 4px 0 #9a5a00}
.arc-shoot .go:active{transform:translateY(2px);box-shadow:0 2px 0 #9a5a00}
.arc-shoot .qtag{display:inline-block;font-size:13px;font-weight:800;letter-spacing:1px;text-transform:uppercase;color:#3a2000;background:${HONEY};border-radius:999px;padding:4px 12px;margin-bottom:10px}
.arc-shoot .qt{font-size:clamp(18px,2.6vw,22px);font-weight:700;line-height:1.35;margin:0 0 14px;color:#fff}
.arc-shoot .qo{display:flex;flex-direction:column;gap:8px}
.arc-shoot .qo button{font-size:17px;padding:12px 14px;min-height:50px;border-radius:12px;border:2px solid ${COL.b};background:rgba(255,255,255,.06);color:#fff;cursor:pointer;text-align:left;font-weight:600;line-height:1.3}
.arc-shoot .qo button:hover{background:rgba(255,255,255,.14)}
.arc-shoot .qo button b{display:inline-block;min-width:26px;color:${HONEY}}
.arc-shoot .qo button.ok{background:#1f8a4c;border-color:#7dffb0}
.arc-shoot .qo button.bad{background:#8a1f3c;border-color:#ff8aa8}
.arc-shoot .qo button:disabled{cursor:default}
.arc-shoot .qf{margin-top:12px;font-size:16px;line-height:1.4;padding:10px 12px;border-radius:12px;text-align:left}
.arc-shoot .qf[hidden]{display:none}
.arc-shoot .qf.ok{background:rgba(40,180,100,.22);border:1px solid #7dffb0}
.arc-shoot .qf.bad{background:rgba(200,40,90,.22);border:1px solid #ff8aa8}
.arc-shoot .qf strong{display:block;font-size:18px;margin-bottom:4px}
.arc-shoot .qn{margin-top:10px;font-size:16px;padding:10px 24px}
@media (max-width:480px){.arc-shoot .card{padding:14px 12px}.arc-shoot .qo button{font-size:16px}}
`;
    wrap.appendChild(style);

    const stage = document.createElement('div');
    stage.className = 'st';
    const cv = document.createElement('canvas');
    stage.appendChild(cv);
    wrap.appendChild(stage);
    const ctx = cv.getContext('2d');

    // touch controls
    const ctl = document.createElement('div');
    ctl.className = 'ctl';
    ctl.innerHTML = `<div class="pad">
<span></span><button class="btn" data-k="U" aria-label="Arriba">▲</button><span></span>
<button class="btn" data-k="L" aria-label="Izquierda">◀</button><button class="btn" data-k="D" aria-label="Abajo">▼</button><button class="btn" data-k="R" aria-label="Derecha">▶</button>
</div><div class="acts"><button class="btn bomb" data-k="B">Bomba<span class="bn">×3</span></button><button class="btn fire" data-k="F">Disparar</button></div>`;
    wrap.appendChild(ctl);
    const bombLbl = ctl.querySelector('.bn');

    // overlays
    const ovStart = document.createElement('div');
    ovStart.className = 'ov';
    ovStart.innerHTML = `<div class="card"><img alt="" src="${imgSrc('bee-fly')}"><h2>Escuadrón Panal</h2>
<p>Bee.AI avanza por la fábrica corrupta de Nyx. ¡Derrota a sus robots y al Coloso!</p>
<p><b>Teclado:</b> ←→↑↓ o WASD para moverte, J o Espacio para disparar (mantén), K para la Bomba de miel.</p>
<p><b>Táctil:</b> usa las flechas y mantén «Disparar». Abre las cajas de suministro y responde bien para mejorar tu arma.</p>
<button class="go">¡Jugar!</button></div>`;
    wrap.appendChild(ovStart);

    const ovPause = document.createElement('div');
    ovPause.className = 'ov';
    ovPause.hidden = true;
    ovPause.innerHTML = `<div class="card"><h2>Pausa</h2><p>Bee.AI espera tus órdenes.</p><button class="go">Continuar</button></div>`;
    wrap.appendChild(ovPause);

    const ovQuiz = document.createElement('div');
    ovQuiz.className = 'ov';
    ovQuiz.hidden = true;
    ovQuiz.innerHTML = `<div class="card"><div class="qtag">Caja de suministro</div><div class="qt"></div><div class="qo"></div><div class="qf" hidden></div><button class="go qn" hidden>Continuar</button></div>`;
    wrap.appendChild(ovQuiz);
    const qT = ovQuiz.querySelector('.qt'), qO = ovQuiz.querySelector('.qo'), qF = ovQuiz.querySelector('.qf'), qN = ovQuiz.querySelector('.qn');

    root.appendChild(wrap);

    function imgSrc(n) { try { return api.img(n); } catch (e) { return ''; } }

    // ---------- layout ----------
    const LH = 300, FLOOR = 262, PY0 = 128, PY1 = 246;
    let LW = 533, cssW = 800, cssH = 450, dpr = 1, scale = 1;
    const isTouch = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || (navigator.maxTouchPoints || 0) > 0;
    if (isTouch) wrap.classList.add('touch');

    function layout() {
      const w = Math.max(240, wrap.clientWidth || root.clientWidth || 360);
      const vh = window.innerHeight || 800;
      const ovl = isTouch && w > vh;
      wrap.classList.toggle('ovl', ovl);
      const ctlH = isTouch && !ovl ? 128 : 0;
      let h = w >= 640 ? w * 9 / 16 : w * 1.0;
      h = Math.min(h, vh * 0.7 - ctlH);
      h = Math.max(h, 200);
      cssW = w; cssH = Math.round(h);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.style.height = cssH + 'px';
      cv.width = Math.round(cssW * dpr);
      cv.height = Math.round(cssH * dpr);
      scale = cssH / LH;
      LW = LH * cssW / cssH;
    }
    layout();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => layout()); ro.observe(root); }
    const onResize = () => layout();
    window.addEventListener('resize', onResize);

    // ---------- game state ----------
    const hpMul = 1 + diff * 0.12, fireMul = 1 + diff * 0.08;
    const LOCKS = [
      { x: 450, waves: [[['w', 2]], [['d', 3]], [['w', 2], ['d', 1]]] },
      { x: 1250, waves: [[['t', 1], ['d', 2]], [['w', 3]], [['w', 2], ['d', 2]]] },
      { x: 2050, waves: [[['d', 4], ['w', 1]], [['t', 1], ['w', 2]], [['w', 3], ['d', 2]]] }
    ];
    const BOSS_X = 2850;
    const PRE = [['w', 700], ['w', 760], ['d', 1000], ['d', 1060], ['t', 1500], ['w', 1800], ['w', 1860], ['t', 2350], ['d', 2600], ['d', 2660], ['d', 2720]];
    const CRATES_X = [300, 900, 1700, 2450, 2800];
    const WNAME = ['', 'Disparo simple', 'Triple abanico', 'Láser rápido'];

    let state = 'start', paused = false, ended = false;
    let raf = 0, last = 0, time = 0;
    let camX = 0, shake = 0;
    const pl = { x: 120, y: 200, f: 1, hearts: 3, inv: 0, cd: 0, flash: 0, vy: 0, rot: 0 };
    let weapon = 1, bombs = 3, honey = 0, kills = 0, right = 0, answered = 0;
    let enemies = [], pb = [], eb = [], parts = [], drops = [], crates = [], pops = [];
    let preI = 0, lockI = 0, locked = null, waveI = 0, waveDelay = 0;
    let banner = { t: '', life: 0, max: 1 }, goT = 0, bombFx = 0, bombCD = 0;
    let boss = null, endT = 0, coreHint = 0;
    const keys = { L: false, R: false, U: false, D: false, F: false };
    const touchK = { L: false, R: false, U: false, D: false, F: false };
    let bombReq = false;
    let quiz = null;
    const qs = (api.qs || []).slice();
    let qi = 0;
    CRATES_X.forEach((x) => crates.push({ x, open: false }));

    function showBanner(t, d) { banner = { t, life: d || 1.6, max: d || 1.6 }; }

    // ---------- input ----------
    const KMAP = { ArrowLeft: 'L', KeyA: 'L', ArrowRight: 'R', KeyD: 'R', ArrowUp: 'U', KeyW: 'U', ArrowDown: 'D', KeyS: 'D', Space: 'F', KeyJ: 'F' };
    function onKeyDown(e) {
      const code = e.code || '';
      if (state === 'quiz' && quiz) {
        const m = /^(Digit|Numpad)([1-3])$/.exec(code);
        if (m && !quiz.done) { answer(+m[2] - 1); e.preventDefault(); return; }
        if (quiz.done && (code === 'Enter' || code === 'Space')) { closeQuiz(); e.preventDefault(); return; }
      }
      if (state === 'start') return;
      if (KMAP[code]) { keys[KMAP[code]] = true; e.preventDefault(); }
      if (code === 'KeyK') { if (!e.repeat) bombReq = true; e.preventDefault(); }
      if ((code === 'Escape' || code === 'KeyP') && !e.repeat && (state === 'play')) { setPaused(!paused); }
    }
    function onKeyUp(e) { const k = KMAP[e.code || '']; if (k) keys[k] = false; }
    function onBlur() { for (const k in keys) keys[k] = false; }
    function onVis() { if (document.hidden && (state === 'play' || state === 'quiz')) setPaused(true); }
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);

    ctl.querySelectorAll('.btn').forEach((b) => {
      const k = b.dataset.k;
      const down = (e) => {
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
        b.classList.add('on');
        if (k === 'B') bombReq = true; else touchK[k] = true;
      };
      const up = () => { b.classList.remove('on'); if (k !== 'B') touchK[k] = false; };
      b.addEventListener('pointerdown', down);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('lostpointercapture', up);
      b.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());

    ovStart.querySelector('.go').addEventListener('click', () => {
      ovStart.hidden = true;
      state = 'play';
      showBanner('¡Avanza, Bee.AI!', 1.8);
      S('click');
    });
    ovPause.querySelector('.go').addEventListener('click', () => setPaused(false));
    qN.addEventListener('click', () => closeQuiz());

    function setPaused(p) {
      paused = p;
      ovPause.hidden = !p;
      if (p) onBlur();
      if (p && state === 'quiz') ovQuiz.hidden = true;
      if (!p && state === 'quiz') ovQuiz.hidden = false;
    }

    // ---------- quiz ----------
    function openQuiz(cr) {
      if (!qs.length) { reward(true); cr.open = true; return; }
      const q = qs[qi++ % qs.length];
      state = 'quiz';
      onBlur();
      for (const k in touchK) touchK[k] = false;
      ctl.querySelectorAll('.btn').forEach((b) => b.classList.remove('on'));
      quiz = { q, done: false, t: 0, cr };
      qT.textContent = dec(q.t);
      qO.innerHTML = '';
      (q.o || []).forEach((o, i) => {
        const b = document.createElement('button');
        b.innerHTML = `<b>${i + 1}.</b> `;
        b.appendChild(document.createTextNode(dec(o)));
        b.addEventListener('click', () => answer(i));
        qO.appendChild(b);
      });
      qF.hidden = true; qN.hidden = true;
      ovQuiz.hidden = false;
      S('whoosh');
    }
    function answer(i) {
      if (!quiz || quiz.done) return;
      const q = quiz.q, ok = i === q.a;
      quiz.done = true; quiz.t = 3.2;
      answered++;
      const bs = qO.querySelectorAll('button');
      bs.forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); });
      const msg = reward(ok);
      qF.className = 'qf ' + (ok ? 'ok' : 'bad');
      qF.innerHTML = '';
      const st = document.createElement('strong');
      st.textContent = msg;
      qF.appendChild(st);
      const why = document.createElement('span');
      why.textContent = (ok ? '' : 'Respuesta correcta: ' + dec((q.o || [])[q.a]) + '. ') + dec(q.why || '');
      qF.appendChild(why);
      qF.hidden = false; qN.hidden = false;
      S(ok ? 'ok' : 'bad');
    }
    function reward(ok) {
      const cr = quiz ? quiz.cr : null;
      if (ok) {
        right++;
        honey = Math.min(60, honey + 5);
        let m;
        if (weapon < 3) { weapon++; m = '¡Correcto! Arma nivel ' + weapon + ': ' + WNAME[weapon] + '. +5 miel'; }
        else { bombs++; m = '¡Correcto! +1 Bomba de miel y +5 miel'; }
        if (cr) burst(cr.x, FLOOR - 16, 26, [HONEY, COL.acc, '#fff'], 1.2);
        S('power');
        return m;
      }
      const before = weapon;
      weapon = Math.max(1, weapon - 1);
      if (cr) burst(cr.x, FLOOR - 16, 22, [NYX, NYX2, '#222'], 1);
      return before > 1 ? '¡Era una trampa de Nyx! Tu arma baja a nivel ' + weapon + '.' : '¡Era una trampa de Nyx! Por suerte tu arma ya estaba en nivel 1.';
    }
    function closeQuiz() {
      if (!quiz || !quiz.done) return;
      quiz.cr.open = true;
      quiz = null;
      ovQuiz.hidden = true;
      state = 'play';
      pl.inv = Math.max(pl.inv, 0.8);
      updBombLbl();
    }

    // ---------- entities ----------
    function mkEnemy(type, x, y) {
      const e = { type, x, y, hit: 0, anim: Math.random() * 6, fire: rnd(1.8, 3.0) / fireMul, dir: -1 };
      if (type === 'w') { e.hp = 4 * hpMul; e.w = 30; e.h = 54; e.y = FLOOR; e.spd = 34 + diff * 4; e.pref = rnd(90, 160); }
      else if (type === 'd') { e.hp = 2 * hpMul; e.w = 28; e.h = 18; e.y = y != null ? y : rnd(80, 140); e.vx = -70; e.vy = 0; e.sw = rnd(1.5, 3); e.mode = 0; e.hx = rnd(80, 150); e.hy = rnd(-40, 0); }
      else if (type === 't') { e.hp = 7 * hpMul; e.w = 36; e.h = 40; e.y = -40; e.vy = 0; e.ground = false; e.burst = 0; e.bt = 0; e.gl = 0; }
      e.max = e.hp;
      enemies.push(e);
      return e;
    }
    function boxOf(e) {
      if (e.type === 'd') return [e.x - 14, e.y - 9, e.x + 14, e.y + 9];
      return [e.x - e.w / 2, e.y - e.h, e.x + e.w / 2, e.y];
    }
    function spawnWave(def) {
      let k = 0;
      const extra = diff >= 4 ? [['w', 1]] : [];
      def.concat(extra).forEach(([t, n]) => {
        for (let i = 0; i < n; i++, k++) {
          if (t === 'w') mkEnemy('w', camX + LW + 20 + i * 36);
          else if (t === 'd') mkEnemy('d', camX + LW + 20 + i * 40, rnd(70, 140));
          else if (t === 't') { const e = mkEnemy('t', camX + LW * (0.72 + 0.1 * i)); e.y = -40; }
        }
      });
    }
    function enemyShot(x, y, tx, ty, spd, spread) {
      const a = Math.atan2(ty - y, tx - x) + (spread || 0);
      eb.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 5, life: 7 });
    }

    function burst(x, y, n, cols, sz) {
      for (let i = 0; i < n && parts.length < 500; i++) {
        const a = Math.random() * Math.PI * 2, s = rnd(40, 170) * (sz || 1);
        parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 30, life: rnd(0.4, 0.9), max: 0.9, sz: rnd(2, 5) * (sz || 1), c: cols[i % cols.length], rot: Math.random() * 6, vr: rnd(-8, 8), hex: Math.random() < 0.7, g: 220 });
      }
    }
    function ring(x, y, c, r) { parts.push({ ring: true, x, y, life: 0.35, max: 0.35, r: r || 26, c }); }
    function explode(x, y, big) {
      burst(x, y, big ? 40 : 18, [NYX, NYX2, COL.acc, '#ffffff', PLATE], big ? 1.4 : 1);
      ring(x, y, NYX2, big ? 60 : 28);
      shake = Math.max(shake, big ? 7 : 2.5);
    }
    function pop(x, y, t, c) { pops.push({ x, y, t, c: c || '#fff', life: 0.9 }); }

    function killEnemy(e, reward) {
      e.dead = true;
      const b = boxOf(e);
      explode((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, e.type === 't');
      if (reward) {
        kills++;
        drops.push({ x: (b[0] + b[2]) / 2, y: Math.min(PY1, Math.max(PY0, (b[1] + b[3]) / 2)), life: 9, vy: -40 });
        pop((b[0] + b[2]) / 2, b[1] - 4, '+50', HONEY);
        S('tick');
      }
    }

    function hurt(force, why) {
      if (state !== 'play' && !force) return;
      if (pl.inv > 0 && !force) return;
      if (api.debug) (window.__arcHurts = window.__arcHurts || []).push((why || '?') + '@' + time.toFixed(1));
      pl.hearts--;
      pl.inv = 1.8;
      shake = Math.max(shake, 6);
      burst(pl.x, pl.y, 14, [HONEY, '#fff', NYX2], 0.9);
      S('hit');
      if (pl.hearts <= 0) {
        pl.hearts = 0;
        state = 'dying'; endT = 0; pl.vy = -120;
        S('lose');
      }
    }

    function fire() {
      const ox = pl.x + pl.f * 24, oy = pl.y + 8;
      if (weapon === 1) { pb.push({ x: ox, y: oy, vx: 520 * pl.f, vy: 0, dmg: 1, k: 1 }); pl.cd = 0.2; }
      else if (weapon === 2) { [-0.14, 0, 0.14].forEach((a) => pb.push({ x: ox, y: oy, vx: Math.cos(a) * 500 * pl.f, vy: Math.sin(a) * 500, dmg: 1, k: 2 })); pl.cd = 0.24; }
      else { pb.push({ x: ox, y: oy + ((time * 20 | 0) % 2 ? 3 : -3), vx: 780 * pl.f, vy: 0, dmg: 0.9, k: 3 }); pl.cd = 0.085; }
      pl.flash = 0.06;
    }

    function useBomb() {
      if (bombs <= 0 || bombCD > 0) return;
      bombs--; bombCD = 1; bombFx = 0.01;
      updBombLbl();
      S('whoosh');
      shake = Math.max(shake, 9);
      eb.length = 0;
      for (let i = 0; i < 70; i++) {
        const a = Math.random() * Math.PI * 2, s = rnd(80, 360);
        parts.push({ x: pl.x, y: pl.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.5, 1.1), max: 1.1, sz: rnd(4, 9), c: i % 3 ? HONEY : HONEY2, rot: 0, vr: 0, hex: i % 4 === 0, g: 260, blob: true });
      }
      enemies.forEach((e) => {
        if (e.dead) return;
        const b = boxOf(e);
        if (b[2] > camX - 10 && b[0] < camX + LW + 10 && b[3] > -20) { e.hp -= 14; e.hit = 0.15; if (e.hp <= 0) killEnemy(e, true); }
      });
      if (boss && boss.st !== 'dead' && boss.st !== 'enter') { damageBoss(boss.max * 0.08, true); }
    }
    function updBombLbl() { bombLbl.textContent = '×' + bombs; }

    // ---------- boss ----------
    const BHP = Math.round(110 * (1 + diff * 0.12));
    function spawnBoss() {
      boss = { x: camX + LW + 90, tx: camX + LW - 72, hp: BHP, max: BHP, st: 'enter', t: 0, cyc: 0, hit: 0, chit: 0, walk: 0, laser: null, vol: 0, vt: 0, lc: 0, dt: 4, sink: 0 };
      S('boss');
      showBanner('¡El Coloso de Nyx!', 2.2);
      coreHint = 5;
    }
    function bossCore() { return [boss.x - 22, FLOOR - 66, 15]; }
    function bossBody() { return [boss.x - 56, FLOOR - 182, boss.x + 50, FLOOR - 86]; }
    function bossEye() { return [boss.x - 40, FLOOR - 150]; }
    function bossCannon() { return [boss.x - 70, FLOOR - 112]; }
    function damageBoss(d, isBomb) {
      boss.hp -= d;
      boss.chit = 0.1;
      if (isBomb) boss.hit = 0.2;
      if (boss.hp <= 0 && boss.st !== 'dead') {
        boss.hp = 0; boss.st = 'dead'; boss.t = 0;
        state = 'winning'; endT = 0;
        eb.length = 0;
        enemies.forEach((e) => { if (!e.dead) killEnemy(e, false); });
        S('win');
      }
    }
    function startLaser() {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const yc = clamp(pl.y, PY0 + 10, PY1 - 10);
      const rage = boss.hp < boss.max * 0.5;
      boss.laser = { t: 0, tele: rage ? 0.8 : 1.05, dur: 0.85, y0: yc - 40 * dir, y1: yc + 40 * dir, y: yc - 40 * dir, on: false };
      boss.st = 'laser';
    }
    function updBoss(dt) {
      const b = boss;
      b.t += dt; b.hit -= dt; b.chit -= dt;
      const rage = b.hp < b.max * 0.5;
      if (b.st === 'dead') { b.sink += dt * 30; return; }
      if (b.st === 'enter') { b.x -= 42 * dt; b.walk += dt * 3; if (b.x <= b.tx) { b.x = b.tx; b.st = 'idle'; b.t = 0; } return; }
      b.walk += dt * 1.2;
      b.x = b.tx + Math.sin(time * 0.9) * 10;
      if (b.st === 'idle') {
        if (b.t > (rage ? 0.75 : 1.3)) {
          b.cyc++;
          if (b.cyc % 2 === 1) { b.st = 'spread'; b.vol = 0; b.vt = 0.2; b.t = 0; }
          else { b.lc = rage ? 2 : 1; startLaser(); }
        }
      } else if (b.st === 'spread') {
        b.vt -= dt;
        if (b.vt <= 0) {
          const c = bossCannon(), n = rage ? 9 : 7, spd = 105 + diff * 10;
          const base = Math.atan2(pl.y - c[1], pl.x - c[0]);
          for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.13; eb.push({ x: c[0], y: c[1], vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, r: 5.5, life: 7 }); }
          ring(c[0], c[1], NYX2, 18);
          b.vol++; b.vt = 0.6;
          if (b.vol >= (rage ? 4 : 3)) { b.st = 'idle'; b.t = 0; }
        }
      } else if (b.st === 'laser') {
        const L = b.laser;
        L.t += dt;
        if (L.t >= L.tele && L.t < L.tele + L.dur) {
          if (!L.on) { L.on = true; shake = Math.max(shake, 4); S('whoosh'); }
          const k = (L.t - L.tele) / L.dur;
          L.y = L.y0 + (L.y1 - L.y0) * k;
          const e = bossEye();
          if (segDist(pl.x, pl.y, e[0], e[1], camX - 10, L.y) < 9) hurt(false, 'laser');
        } else if (L.t >= L.tele + L.dur) {
          b.lc--;
          if (b.lc > 0) startLaser(); else { b.laser = null; b.st = 'idle'; b.t = 0; }
        }
      }
      if (rage) {
        b.dt -= dt;
        if (b.dt <= 0) { b.dt = 6.5; if (enemies.filter((e) => !e.dead).length < 2) { mkEnemy('d', camX + LW + 20, 80); mkEnemy('d', camX + LW + 50, 120); } }
      }
      // contact
      const bd = bossBody(), co = bossCore();
      if ((pl.x + 12 > bd[0] && pl.y > bd[1] && pl.y < bd[3]) || Math.hypot(pl.x - co[0], pl.y - co[1]) < co[2] + 12) hurt(false, 'boss');
    }
    function segDist(px, py, ax, ay, bx, by) {
      const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy;
      let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0;
      t = clamp(t, 0, 1);
      return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
    }

    // ---------- update ----------
    function update(dt) {
      time += dt;
      shake = Math.max(0, shake - dt * 18);
      bombCD -= dt;
      if (bombFx > 0) { bombFx += dt; if (bombFx > 0.8) bombFx = 0; }
      if (banner.life > 0) banner.life -= dt;
      if (goT > 0) goT -= dt;
      if (coreHint > 0 && boss && boss.st !== 'enter') coreHint -= dt;

      const alive = state === 'play' || state === 'winning';
      // player
      if (state === 'dying') {
        endT += dt;
        pl.vy += 400 * dt; pl.y = Math.min(FLOOR - 10, pl.y + pl.vy * dt); pl.rot += dt * 6;
        if (endT > 1.0) finish(false);
      } else if (alive) {
        const L = keys.L || touchK.L, R = keys.R || touchK.R, U = keys.U || touchK.U, D = keys.D || touchK.D;
        const ix = (R ? 1 : 0) - (L ? 1 : 0), iy = (D ? 1 : 0) - (U ? 1 : 0);
        pl.x += ix * 140 * dt; pl.y += iy * 115 * dt;
        if (ix) pl.f = ix;
        pl.y = clamp(pl.y, PY0, PY1);
        // camera
        if (!locked && !boss) {
          const nextLock = lockI < LOCKS.length ? LOCKS[lockI].x : BOSS_X;
          if (pl.x - camX > LW * 0.45) camX = Math.min(nextLock, pl.x - LW * 0.45);
          if (lockI < LOCKS.length && camX >= LOCKS[lockI].x) { locked = LOCKS[lockI]; waveI = 0; waveDelay = 0.5; goT = 0; showBanner('¡Zona bloqueada!', 1.3); }
          else if (lockI >= LOCKS.length && camX >= BOSS_X) spawnBoss();
        }
        let maxX = camX + LW - 16;
        if (boss && boss.st !== 'dead') maxX = Math.min(maxX, boss.x - 70);
        pl.x = clamp(pl.x, camX + 16, maxX);
        pl.inv -= dt; pl.cd -= dt; pl.flash -= dt;
        if (state === 'play') {
          if ((keys.F || touchK.F) && pl.cd <= 0) fire();
          if (bombReq) useBomb();
        }
        bombReq = false;
      }

      // pre-placed spawns
      while (preI < PRE.length && camX + LW + 30 >= PRE[preI][1]) {
        const [t, x] = PRE[preI++];
        mkEnemy(t, x, t === 'd' ? rnd(70, 130) : null);
      }

      // arena waves
      if (locked && state === 'play') {
        const n = enemies.filter((e) => !e.dead).length;
        if (n === 0) {
          waveDelay -= dt;
          if (waveDelay <= 0) {
            if (waveI < locked.waves.length) { spawnWave(locked.waves[waveI]); waveI++; showBanner('Oleada ' + waveI + '/3', 1.1); waveDelay = 0.9; }
            else {
              locked = null; lockI++; goT = 2.6; showBanner('¡Adelante!', 1.4); S('ok');
              if (pl.hearts < 3) { pl.hearts++; pop(pl.x, pl.y - 24, '+1 corazón', '#ff6b8a'); }
            }
          }
        }
      }

      // crates
      if (state === 'play') {
        for (const c of crates) {
          if (!c.open && Math.abs(pl.x - c.x) < 18) { openQuiz(c); break; }
        }
      }

      // enemies
      const view0 = camX - 10, view1 = camX + LW + 10;
      for (const e of enemies) {
        if (e.dead) continue;
        e.hit -= dt; e.anim += dt;
        const onScreen = e.x > view0 + 6 && e.x < view1 - 6;
        const canFire = onScreen && state === 'play';
        if (e.type === 'w') {
          const dx = pl.x - e.x; e.dir = dx < 0 ? -1 : 1;
          const want = pl.x + e.pref;
          const mv = Math.abs(want - e.x) > 6 ? Math.sign(want - e.x) : 0;
          e.x += mv * e.spd * dt; e.moving = !!mv;
          e.fire -= dt;
          if (e.fire <= 0 && canFire) { e.fire = rnd(2.6, 3.6) / fireMul; enemyShot(e.x + e.dir * 20, e.y - 34, pl.x, pl.y, 78 + diff * 6); }
        } else if (e.type === 'd') {
          e.sw -= dt;
          let tx, ty, k;
          if (e.mode === 1) { tx = e.tx; ty = e.ty; k = 4; if (Math.hypot(e.x - tx, e.y - ty) < 12 || e.sw < -0.9) { e.mode = 0; e.sw = rnd(2.8, 4.2) / fireMul; } }
          else if (e.mode === 2) { tx = e.x; ty = e.y; k = 6; e.wu -= dt; if (e.wu <= 0) { e.mode = 1; e.sw = 0; } }
          else { tx = pl.x + e.hx; ty = clamp(pl.y + e.hy, 60, 225) + Math.sin(e.anim * 3) * 8; k = 2; if (e.sw <= 0 && onScreen && state === 'play') { e.mode = 2; e.wu = 0.7; e.tx = pl.x; e.ty = pl.y; } }
          const spd = e.mode === 1 ? 165 : e.mode === 2 ? 0 : 90;
          let dx = tx - e.x, dy = ty - e.y; const dl = Math.hypot(dx, dy) || 1;
          e.vx += (dx / dl * spd - e.vx) * Math.min(1, k * dt); e.vy += (dy / dl * spd - e.vy) * Math.min(1, k * dt);
          if (dl < 4 && e.mode === 0) { e.vx *= 0.9; e.vy *= 0.9; }
          e.x += e.vx * dt; e.y += e.vy * dt;
          if (diff >= 2 && canFire) { e.fire -= dt; if (e.fire <= 0) { e.fire = rnd(3, 4.5) / fireMul; enemyShot(e.x, e.y + 6, pl.x, pl.y, 85 + diff * 6); } }
        } else if (e.type === 't') {
          if (!e.ground) { e.vy += 600 * dt; e.y += e.vy * dt; if (e.y >= FLOOR) { e.y = FLOOR; e.ground = true; shake = Math.max(shake, 3); burst(e.x, FLOOR, 10, [COL.acc, PLATE], 0.7); } }
          else {
            e.fire -= dt; e.gl -= dt;
            if (Math.random() < dt * 0.8) e.gl = 0.15;
            if (e.fire <= 0 && canFire) { e.fire = 3.4 / fireMul; e.burst = 3; e.bt = 0; }
            if (e.burst > 0) { e.bt -= dt; if (e.bt <= 0) { e.bt = 0.18; e.burst--; const a = Math.atan2(pl.y - (e.y - 30), pl.x - e.x); enemyShot(e.x + Math.cos(a) * 22, e.y - 30 + Math.sin(a) * 22, pl.x, pl.y, 100 + diff * 8); } }
          }
        }
        // contact damage
        const b = boxOf(e);
        if (state === 'play' && e.type !== 't' && !(e.type === 'd' && e.mode !== 1) && pl.x + 10 > b[0] && pl.x - 10 < b[2] && pl.y + 8 > b[1] && pl.y - 8 < b[3]) {
          hurt(false, 'touch-' + e.type);
          if (e.type === 'd') killEnemy(e, false);
        }
        if (e.x < camX - 200) e.dead = true;
      }
      enemies = enemies.filter((e) => !e.dead);

      if (boss) updBoss(dt);

      // player bullets
      for (const b of pb) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < camX - 20 || b.x > camX + LW + 20 || b.y < -10 || b.y > LH) { b.dead = true; continue; }
        for (const e of enemies) {
          if (e.dead) continue;
          const bx = boxOf(e);
          if (b.x > bx[0] - 3 && b.x < bx[2] + 3 && b.y > bx[1] - 3 && b.y < bx[3] + 3) {
            b.dead = true; e.hp -= b.dmg; e.hit = 0.08;
            parts.push({ x: b.x, y: b.y, vx: -b.vx * 0.1, vy: rnd(-40, 40), life: 0.2, max: 0.2, sz: 3, c: HONEY, rot: 0, vr: 0, hex: true, g: 0 });
            if (e.hp <= 0) killEnemy(e, true);
            break;
          }
        }
        if (!b.dead && boss && (boss.st !== 'dead')) {
          const co = bossCore(), bd = bossBody();
          if (boss.st !== 'enter' && Math.hypot(b.x - co[0], b.y - co[1]) < co[2] + 4) {
            b.dead = true; damageBoss(b.dmg);
            burst(b.x, b.y, 3, [NYX2, '#fff'], 0.5);
          } else if (b.x > bd[0] && b.x < bd[2] && b.y > bd[1] && b.y < bd[3]) {
            b.dead = true;
            if (boss.st !== 'enter') damageBoss(b.dmg * 0.2);
            parts.push({ x: b.x, y: b.y, vx: rnd(-80, -20) * Math.sign(b.vx || 1), vy: rnd(-80, 20), life: 0.25, max: 0.25, sz: 2, c: '#cfd8ff', rot: 0, vr: 0, hex: false, g: 200 });
          }
        }
      }
      pb = pb.filter((b) => !b.dead);

      // enemy bullets
      for (const b of eb) {
        b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
        if (b.life <= 0 || b.x < camX - 30 || b.x > camX + LW + 60 || b.y < -30 || b.y > LH + 10) { b.dead = true; continue; }
        if (state === 'play' && Math.hypot(b.x - pl.x, b.y - pl.y) < b.r + 7) { b.dead = true; hurt(false, 'orb'); }
      }
      eb = eb.filter((b) => !b.dead);

      // drops
      for (const d of drops) {
        d.life -= dt;
        const dx = pl.x - d.x, dy = pl.y - d.y, dl = Math.hypot(dx, dy);
        if (dl < 80 && state !== 'dying') { d.x += dx / dl * 220 * dt; d.y += dy / dl * 220 * dt; }
        else { d.vy += 120 * dt; d.y = Math.min(PY1, d.y + d.vy * dt); if (d.y >= PY1) d.vy = -60; }
        if (dl < 16 && state !== 'dying') { d.dead = true; if (honey < 60) honey++; S('honey'); pop(d.x, d.y - 10, '+1', HONEY); }
        if (d.life <= 0 || d.x < camX - 30) d.dead = true;
      }
      drops = drops.filter((d) => !d.dead);

      // particles
      for (const p of parts) {
        p.life -= dt;
        if (!p.ring) { p.vx *= (1 - dt * 1.5); p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
      }
      parts = parts.filter((p) => p.life > 0);
      for (const p of pops) { p.life -= dt; p.y -= 26 * dt; }
      pops = pops.filter((p) => p.life > 0);

      // victory sequence
      if (state === 'winning') {
        endT += dt;
        if (boss && Math.random() < dt * 14) {
          const bd = bossBody();
          explode(rnd(bd[0], bd[2]), rnd(bd[1], FLOOR - 10), Math.random() < 0.3);
        }
        if (endT > 1.8) finish(true);
      }
    }

    function finish(win) {
      if (ended) return;
      ended = true;
      state = 'done';
      const score = kills * 50 + honey * 10 + right * 100 + (win ? 1000 : 0);
      const msg = win ? '¡Derrotaste al Coloso de Nyx y liberaste la fábrica del Panal!'
        : (boss ? 'El Coloso de Nyx resistió esta vez. ¡Mejora tu arma y vuelve!' : 'Los agentes de Nyx te detuvieron. ¡Inténtalo otra vez!');
      cancelAnimationFrame(raf); raf = 0;
      render();
      try {
        api.end({ win: !!win, score: Math.max(0, Math.round(score)), honey: Math.min(60, honey), stats: [['bolt', kills, 'Robots'], ['honey', honey, 'Miel'], ['star', right, 'Aciertos']], msg });
      } catch (e) { /* ignore */ }
    }

    // ---------- drawing helpers ----------
    function rr(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    function hex(x, y, r, rot) {
      ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = (rot || 0) + i * Math.PI / 3; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.closePath();
    }

    function drawBG() {
      const g = ctx.createLinearGradient(0, 0, 0, LH);
      g.addColorStop(0, COL.sky[0]); g.addColorStop(1, COL.sky[1]);
      ctx.fillStyle = g; ctx.fillRect(0, 0, LW, LH);
      // corrupted glow
      const rg = ctx.createRadialGradient(LW * 0.7, 70, 10, LW * 0.7, 70, 200);
      rg.addColorStop(0, 'rgba(180,77,255,.28)'); rg.addColorStop(1, 'rgba(180,77,255,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, LW, LH);
      // far hex grid
      const r = 18, hw = r * 1.5, vh = r * Math.sqrt(3);
      const off = (camX * 0.15) % (hw * 2);
      ctx.strokeStyle = COL.b; ctx.globalAlpha = 0.13; ctx.lineWidth = 1;
      for (let cx = -hw * 2; cx < LW + hw * 2; cx += hw) {
        const col = Math.round((cx + 1000 * hw * 2) / hw);
        for (let cy = -vh; cy < FLOOR; cy += vh) {
          hex(cx - off, cy + (col % 2 ? vh / 2 : 0), r - 2, 0); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      // mid factory blocks
      const p1 = camX * 0.4, bw = 110;
      const k0 = Math.floor(p1 / bw) - 1;
      for (let k = k0; k < k0 + LW / bw + 3; k++) {
        const x = k * bw - p1, h = 70 + hrand(k) * 110, w = bw - 10 - hrand(k + 9) * 20;
        ctx.fillStyle = COL.d; ctx.fillRect(x, FLOOR - h, w, h);
        ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x + w - 8, FLOOR - h, 8, h);
        // chimney
        if (hrand(k + 3) > 0.5) { ctx.fillStyle = COL.d; ctx.fillRect(x + 14, FLOOR - h - 26, 12, 26); }
        // hex windows
        for (let wy = FLOOR - h + 16; wy < FLOOR - 20; wy += 22) {
          for (let wx = x + 14; wx < x + w - 10; wx += 20) {
            const s = hrand(k * 31 + wx * 0.7 + wy);
            if (s < 0.45) continue;
            const corrupt = s > 0.9;
            ctx.fillStyle = corrupt ? (Math.sin(time * 6 + s * 20) > 0 ? NYX2 : NYX) : COL.acc;
            ctx.globalAlpha = corrupt ? 0.7 : 0.18 + 0.15 * Math.sin(time * 1.5 + s * 30);
            hex(wx, wy, 5, 0); ctx.fill();
          }
        }
        ctx.globalAlpha = 1;
      }
      // near pillars + pipes
      const p2 = camX * 0.7, pw = 170;
      const j0 = Math.floor(p2 / pw) - 1;
      ctx.lineWidth = 2;
      for (let j = j0; j < j0 + LW / pw + 3; j++) {
        const x = j * pw - p2;
        ctx.fillStyle = COL.gr2; ctx.fillRect(x, 20, 16, FLOOR - 20);
        ctx.strokeStyle = COL.acc; ctx.globalAlpha = 0.35;
        ctx.beginPath(); ctx.moveTo(x + 8, 30); ctx.lineTo(x + 8, FLOOR - 40); ctx.stroke();
        ctx.globalAlpha = 1;
        ctx.fillStyle = COL.acc; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(time * 3 + j);
        ctx.beginPath(); ctx.arc(x + 8, 30 + ((time * 40 + j * 50) % (FLOOR - 70)), 2.5, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // pipe across top
      ctx.fillStyle = COL.gr2; ctx.fillRect(0, 14, LW, 10);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, 15, LW, 2);
      // floor
      ctx.fillStyle = COL.gr; ctx.fillRect(0, FLOOR, LW, LH - FLOOR);
      ctx.fillStyle = COL.gr2; ctx.fillRect(0, FLOOR + 14, LW, LH - FLOOR - 14);
      ctx.fillStyle = COL.acc; ctx.globalAlpha = 0.85; ctx.fillRect(0, FLOOR, LW, 2); ctx.globalAlpha = 1;
      const fo = camX % 40;
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
      for (let x = -fo; x < LW + 40; x += 40) { ctx.beginPath(); ctx.moveTo(x, FLOOR + 2); ctx.lineTo(x - 10, FLOOR + 14); ctx.stroke(); }
      const ho = camX % 30;
      ctx.strokeStyle = COL.acc; ctx.globalAlpha = 0.18; ctx.lineWidth = 1;
      for (let x = -ho; x < LW + 30; x += 30) { hex(x + 15, FLOOR + 26, 8, 0); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }

    function drawWalker(e) {
      const fl = e.hit > 0, d = e.dir, x = e.x, y = e.y;
      const st = e.moving ? Math.sin(e.anim * 9) * 4 : 0;
      const mt = fl ? '#fff' : METAL, pt = fl ? '#fff' : PLATE;
      ctx.fillStyle = mt;
      ctx.fillRect(x - 11 + st, y - 16, 8, 16); ctx.fillRect(x + 3 - st, y - 16, 8, 16);
      ctx.fillRect(x - 13 + st, y - 4, 12, 4); ctx.fillRect(x + 1 - st, y - 4, 12, 4);
      const bob = e.moving ? Math.abs(Math.sin(e.anim * 9)) * 1.5 : 0;
      ctx.fillStyle = pt; rr(x - 15, y - 42 - bob, 30, 27, 5); ctx.fill();
      ctx.strokeStyle = fl ? '#fff' : NYX; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = fl ? '#fff' : NYX; hex(x, y - 29 - bob, 5, 0); ctx.fill();
      ctx.fillStyle = mt; rr(x - 10, y - 54 - bob, 20, 13, 4); ctx.fill();
      ctx.fillStyle = fl ? '#fff' : NYX2; ctx.fillRect(x + d * 2 - 6, y - 50 - bob, 12, 4);
      ctx.fillStyle = 'rgba(255,61,240,.4)'; ctx.fillRect(x + d * 2 - 8, y - 51 - bob, 16, 6);
      ctx.fillStyle = mt; ctx.fillRect(x - 1, y - 60 - bob, 2, 6);
      ctx.fillStyle = NYX2; ctx.fillRect(x - 2, y - 62 - bob, 4, 3);
      ctx.fillStyle = mt; rr(x + (d > 0 ? 8 : -22), y - 38 - bob, 14, 8, 3); ctx.fill();
      ctx.fillStyle = fl ? '#fff' : NYX; ctx.fillRect(x + (d > 0 ? 20 : -24), y - 37 - bob, 4, 6);
    }
    function drawDrone(e) {
      const fl = e.hit > 0, x = e.x, y = e.y, tilt = clamp(e.vx / 300, -0.4, 0.4);
      ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
      ctx.strokeStyle = fl ? '#fff' : '#9aa0c8'; ctx.lineWidth = 2;
      const rw = 10 * Math.abs(Math.sin(e.anim * 30));
      ctx.beginPath(); ctx.moveTo(-10 - rw, -11); ctx.lineTo(-10 + rw, -11); ctx.moveTo(10 - rw, -11); ctx.lineTo(10 + rw, -11); ctx.stroke();
      ctx.fillStyle = fl ? '#fff' : METAL; ctx.fillRect(-11, -11, 2, 4); ctx.fillRect(9, -11, 2, 4);
      ctx.fillStyle = fl ? '#fff' : PLATE;
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = fl ? '#fff' : NYX; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = fl ? '#fff' : (e.mode === 1 || (e.mode === 2 && Math.sin(time * 40) > 0) ? '#ff4d6d' : NYX2);
      ctx.beginPath(); ctx.arc(-5, 1, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = fl ? '#fff' : METAL; ctx.fillRect(-4, 7, 8, 4);
      // data bits
      ctx.fillStyle = COL.acc; ctx.globalAlpha = 0.7;
      ctx.fillRect(4, -2, 2, 2); ctx.fillRect(8, 1, 2, 2);
      ctx.globalAlpha = 1;
      ctx.restore();
    }
    function drawTurret(e) {
      const fl = e.hit > 0, x = e.x, y = e.y;
      const draw = (ox, col) => {
        ctx.fillStyle = fl ? '#fff' : (col || METAL);
        ctx.beginPath(); ctx.moveTo(x - 18 + ox, y); ctx.lineTo(x + 18 + ox, y); ctx.lineTo(x + 12 + ox, y - 16); ctx.lineTo(x - 12 + ox, y - 16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = fl ? '#fff' : (col || PLATE);
        ctx.beginPath(); ctx.arc(x + ox, y - 18, 13, Math.PI, 0); ctx.fill();
        ctx.fillRect(x - 13 + ox, y - 18, 26, 4);
      };
      if (e.gl > 0) { ctx.globalAlpha = 0.6; draw(-4, '#00e5ff'); draw(4, NYX2); ctx.globalAlpha = 1; }
      draw(0);
      const a = Math.atan2(pl.y - (y - 30), pl.x - x);
      ctx.save(); ctx.translate(x, y - 24); ctx.rotate(a);
      ctx.fillStyle = fl ? '#fff' : METAL; ctx.fillRect(0, -4, 22, 8);
      ctx.fillStyle = e.burst > 0 ? '#fff' : NYX2; ctx.fillRect(18, -3, 4, 6);
      ctx.restore();
      ctx.fillStyle = fl ? '#fff' : NYX2; hex(x, y - 22, 4, time * 2); ctx.fill();
      if (e.gl > 0) { ctx.fillStyle = 'rgba(255,61,240,.5)'; ctx.fillRect(x - 20, y - 30 + Math.random() * 20, 40, 2); }
    }
    function drawBoss() {
      const b = boss, x = b.x, y = FLOOR + b.sink;
      const fl = b.hit > 0;
      const mt = fl ? '#fff' : '#231c38', pt = fl ? '#fff' : '#4a3a78';
      const wk = Math.sin(b.walk * 3);
      ctx.save();
      if (b.st === 'dead') ctx.globalAlpha = Math.max(0, 1 - endT / 1.8);
      // legs
      const leg = (lx, ph) => {
        const kx = lx + 10 + ph * 4, ky = y - 50;
        ctx.strokeStyle = mt; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(lx, y - 90); ctx.lineTo(kx, ky); ctx.lineTo(lx - 4 + ph * 6, y - 8); ctx.stroke();
        ctx.fillStyle = pt; ctx.beginPath(); ctx.arc(kx, ky, 8, 0, 7); ctx.fill();
        ctx.fillStyle = mt; rr(lx - 18 + ph * 6, y - 10, 30, 10, 3); ctx.fill();
        ctx.fillStyle = NYX; ctx.fillRect(lx - 14 + ph * 6, y - 4, 22, 2);
      };
      leg(x - 30, wk); leg(x + 26, -wk);
      // hip
      ctx.fillStyle = mt; rr(x - 50, y - 98, 96, 18, 6); ctx.fill();
      // core (weak point)
      const co = bossCore();
      const pulse = 0.5 + 0.5 * Math.sin(time * 6);
      ctx.fillStyle = mt; ctx.beginPath(); ctx.arc(co[0], co[1] + b.sink, co[2] + 5, 0, 7); ctx.fill();
      const cg = ctx.createRadialGradient(co[0], co[1] + b.sink, 2, co[0], co[1] + b.sink, co[2]);
      cg.addColorStop(0, '#fff'); cg.addColorStop(0.4, b.chit > 0 ? '#fff' : COL.acc); cg.addColorStop(1, NYX);
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(co[0], co[1] + b.sink, co[2] * (0.85 + pulse * 0.15), 0, 7); ctx.fill();
      ctx.strokeStyle = NYX2; ctx.lineWidth = 2; hex(co[0], co[1] + b.sink, co[2] + 3, time); ctx.stroke();
      // torso
      ctx.fillStyle = pt;
      ctx.beginPath();
      ctx.moveTo(x - 56, y - 150); ctx.lineTo(x - 40, y - 182); ctx.lineTo(x + 34, y - 182); ctx.lineTo(x + 50, y - 150);
      ctx.lineTo(x + 40, y - 92); ctx.lineTo(x - 46, y - 92); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = fl ? '#fff' : NYX; ctx.lineWidth = 2; ctx.stroke();
      // hex armor plates
      ctx.strokeStyle = fl ? '#fff' : 'rgba(180,77,255,.5)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { hex(x - 18 + i * 16, y - 130 + j * 18 + (i % 2) * 9, 8, 0); ctx.stroke(); }
      // crown spikes
      ctx.fillStyle = mt;
      for (let i = 0; i < 4; i++) { const sx = x - 32 + i * 20; ctx.beginPath(); ctx.moveTo(sx - 7, y - 182); ctx.lineTo(sx, y - 198 - (i % 2) * 6); ctx.lineTo(sx + 7, y - 182); ctx.fill(); }
      // eye
      const ey = bossEye();
      const charging = b.laser && !b.laser.on;
      ctx.fillStyle = mt; rr(ey[0] - 12, ey[1] + b.sink - 8, 26, 16, 5); ctx.fill();
      ctx.fillStyle = charging ? (Math.sin(time * 30) > 0 ? '#fff' : '#ff2a55') : '#ff2a55';
      ctx.beginPath(); ctx.arc(ey[0], ey[1] + b.sink, charging ? 7 : 5, 0, 7); ctx.fill();
      // cannon arm
      const c = bossCannon();
      ctx.fillStyle = mt; rr(c[0] - 4, c[1] + b.sink - 9, 40, 18, 6); ctx.fill();
      ctx.fillStyle = b.st === 'spread' ? NYX2 : NYX; ctx.beginPath(); ctx.arc(c[0], c[1] + b.sink, 7, 0, 7); ctx.fill();
      ctx.restore();
      // laser
      if (b.laser) {
        const L = b.laser, e = bossEye(), lx = camX - 10;
        if (!L.on) {
          const blink = Math.sin(time * 24) > 0;
          ctx.fillStyle = 'rgba(255,42,85,' + (blink ? 0.22 : 0.12) + ')';
          ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(lx, L.y0); ctx.lineTo(lx, L.y1); ctx.closePath(); ctx.fill();
          ctx.setLineDash([6, 5]); ctx.strokeStyle = '#ff2a55'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(lx, L.y0); ctx.moveTo(e[0], e[1]); ctx.lineTo(lx, L.y1); ctx.stroke();
          ctx.setLineDash([]);
          // arrow showing sweep
          const ax = camX + 26, dirY = Math.sign(L.y1 - L.y0);
          ctx.fillStyle = '#ff2a55';
          ctx.beginPath(); ctx.moveTo(ax, L.y1); ctx.lineTo(ax - 7, L.y1 - dirY * 12); ctx.lineTo(ax + 7, L.y1 - dirY * 12); ctx.fill();
        } else {
          ctx.lineCap = 'round';
          ctx.strokeStyle = 'rgba(255,42,85,.35)'; ctx.lineWidth = 16;
          ctx.beginPath(); ctx.moveTo(e[0], e[1]); ctx.lineTo(lx, L.y); ctx.stroke();
          ctx.strokeStyle = '#ff6b8a'; ctx.lineWidth = 7; ctx.stroke();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke();
        }
      }
      // weak point hint
      if (coreHint > 0 && b.st !== 'enter' && b.st !== 'dead') {
        const co2 = bossCore();
        ctx.globalAlpha = Math.min(1, coreHint);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 10px system-ui,sans-serif'; ctx.textAlign = 'right';
        ctx.fillText('¡Punto débil!', co2[0] - 24, co2[1] + 4);
        ctx.beginPath(); const ax = co2[0] - 20 + Math.sin(time * 8) * 3; ctx.moveTo(ax, co2[1]); ctx.lineTo(ax - 8, co2[1] - 5); ctx.lineTo(ax - 8, co2[1] + 5); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    function drawCrate(c) {
      const x = c.x, y = FLOOR, bob = Math.sin(time * 3 + x) * 1.5;
      // beacon
      const g = ctx.createRadialGradient(x, y - 20, 2, x, y - 20, 34);
      g.addColorStop(0, 'rgba(255,182,39,.45)'); g.addColorStop(1, 'rgba(255,182,39,0)');
      ctx.fillStyle = g; ctx.fillRect(x - 36, y - 56, 72, 56);
      ctx.fillStyle = '#6b4300'; rr(x - 16, y - 30 + bob, 32, 30, 4); ctx.fill();
      ctx.fillStyle = HONEY; rr(x - 14, y - 28 + bob, 28, 26, 3); ctx.fill();
      ctx.fillStyle = '#3a2400'; ctx.fillRect(x - 14, y - 18 + bob, 28, 5);
      ctx.fillStyle = '#fff4c8'; hex(x, y - 15 + bob, 7, 0); ctx.fill();
      ctx.strokeStyle = '#6b4300'; ctx.lineWidth = 1.5; hex(x, y - 15 + bob, 4, 0); ctx.stroke();
      ctx.fillStyle = COL.acc; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 6);
      ctx.beginPath(); ctx.moveTo(x, y - 46 + bob); ctx.lineTo(x - 6, y - 38 + bob); ctx.lineTo(x + 6, y - 38 + bob); ctx.fill();
      ctx.globalAlpha = 1;
    }

    function drawPlayer() {
      const blink = pl.inv > 0 && state !== 'dying' && Math.floor(time * 16) % 2 === 0;
      const bob = Math.sin(time * 7) * 1.5;
      const bw = 46, bh = bw * 297 / 380;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.3)';
      ctx.beginPath(); ctx.ellipse(pl.x, FLOOR + 3, 16 * (1 - (FLOOR - pl.y) / 300), 4, 0, 0, 7); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.translate(pl.x, pl.y + bob);
      if (state === 'dying') ctx.rotate(pl.rot);
      if (pl.f < 0) ctx.scale(-1, 1);
      if (blink) ctx.globalAlpha = 0.35;
      if (ready(imgs['bee-fly'])) {
        ctx.filter = api.skin || 'none';
        ctx.drawImage(imgs['bee-fly'], -bw / 2, -bh / 2, bw, bh);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = HONEY; ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, 7); ctx.fill();
      }
      // honey blaster
      ctx.fillStyle = '#6b4300'; rr(6, 3, 20, 9, 3); ctx.fill();
      ctx.fillStyle = weapon === 3 ? '#fff4c8' : HONEY; rr(7, 4, 18, 7, 2.5); ctx.fill();
      ctx.fillStyle = weapon >= 2 ? COL.acc : HONEY2; ctx.fillRect(11, 6, 8, 3);
      if (pl.flash > 0) {
        ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(27, 8, 6, 0, 7); ctx.fill();
        ctx.fillStyle = HONEY; ctx.beginPath(); ctx.arc(27, 8, 3.5, 0, 7); ctx.fill();
      }
      ctx.restore();
    }

    function render() {
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      const sx = shake > 0 ? rnd(-shake, shake) : 0, sy = shake > 0 ? rnd(-shake, shake) : 0;
      ctx.save();
      ctx.translate(sx * 0.5, sy * 0.5);
      drawBG();
      ctx.translate(-camX, 0);
      for (const c of crates) if (!c.open && c.x > camX - 40 && c.x < camX + LW + 40) drawCrate(c);
      if (boss) drawBoss();
      for (const e of enemies) {
        if (e.x < camX - 40 || e.x > camX + LW + 40) continue;
        if (e.type === 'w') drawWalker(e); else if (e.type === 'd') drawDrone(e); else drawTurret(e);
      }
      // drops
      for (const d of drops) {
        if (d.life < 2 && Math.floor(d.life * 10) % 2) continue;
        const y = d.y + Math.sin(time * 5 + d.x) * 2;
        if (ready(imgs.honey)) ctx.drawImage(imgs.honey, d.x - 7, y - 8, 14, 15);
        else { ctx.fillStyle = HONEY; ctx.beginPath(); ctx.arc(d.x, y, 6, 0, 7); ctx.fill(); }
      }
      drawPlayer();
      // player bullets
      for (const b of pb) {
        if (b.k === 3) {
          ctx.strokeStyle = 'rgba(255,182,39,.5)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(b.x - Math.sign(b.vx) * 22, b.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          ctx.strokeStyle = '#fff8d8'; ctx.lineWidth = 2; ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(255,182,39,.35)'; ctx.beginPath(); ctx.ellipse(b.x - Math.sign(b.vx) * 4, b.y, 8, 4.5, Math.atan2(b.vy, b.vx), 0, 7); ctx.fill();
          ctx.fillStyle = HONEY; ctx.beginPath(); ctx.arc(b.x, b.y, 3.6, 0, 7); ctx.fill();
          ctx.fillStyle = '#fff6cf'; ctx.beginPath(); ctx.arc(b.x + 0.8, b.y - 0.8, 1.4, 0, 7); ctx.fill();
        }
      }
      // enemy bullets
      for (const b of eb) {
        ctx.fillStyle = 'rgba(180,77,255,.35)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 3.5, 0, 7); ctx.fill();
        ctx.fillStyle = NYX; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill();
        ctx.fillStyle = '#f3d6ff'; ctx.beginPath(); ctx.arc(b.x - 1, b.y - 1, b.r * 0.4, 0, 7); ctx.fill();
      }
      // particles
      for (const p of parts) {
        const a = Math.max(0, p.life / p.max);
        ctx.globalAlpha = a;
        if (p.ring) { ctx.strokeStyle = p.c; ctx.lineWidth = 3 * a; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (1 - a) + 4, 0, 7); ctx.stroke(); }
        else if (p.hex) { ctx.fillStyle = p.c; hex(p.x, p.y, p.sz, p.rot); ctx.fill(); }
        else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * (p.blob ? 1 : 0.7), 0, 7); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      // popups
      ctx.font = 'bold 11px system-ui,sans-serif'; ctx.textAlign = 'center';
      for (const p of pops) {
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = '#000'; ctx.fillText(p.t, p.x + 1, p.y + 1);
        ctx.fillStyle = p.c; ctx.fillText(p.t, p.x, p.y);
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      // bomb honey splash overlay
      if (bombFx > 0) {
        const k = bombFx / 0.8;
        ctx.fillStyle = 'rgba(255,182,39,' + (0.45 * (1 - k)) + ')';
        ctx.fillRect(0, 0, LW, LH);
        ctx.strokeStyle = 'rgba(255,240,180,' + (1 - k) + ')'; ctx.lineWidth = 8 * (1 - k);
        ctx.beginPath(); ctx.arc(pl.x - camX, pl.y, k * LW, 0, 7); ctx.stroke();
      }
      drawHUD();
    }

    function drawHUD() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const small = cssW < 520;
      const u = small ? 22 : 28;
      const pad = 10;
      // panel
      ctx.fillStyle = 'rgba(0,0,0,.38)';
      rrPx(pad - 4, pad - 4, small ? 176 : 232, u * 2 + 14, 10); ctx.fill();
      for (let i = 0; i < 3; i++) {
        const x = pad + i * (u + 4);
        ctx.globalAlpha = i < pl.hearts ? 1 : 0.22;
        if (ready(imgs.heart)) ctx.drawImage(imgs.heart, x, pad, u, u * 157 / 180);
        else { ctx.fillStyle = '#ff4d6d'; ctx.fillRect(x, pad, u, u * 0.85); }
      }
      ctx.globalAlpha = 1;
      const fs = small ? 15 : 18;
      ctx.font = `800 ${fs}px system-ui,sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const hx = pad + 3 * (u + 4) + 6;
      if (ready(imgs.honey)) ctx.drawImage(imgs.honey, hx, pad, u * 0.9, u * 0.9 * 198 / 180);
      ctx.fillStyle = HONEY; ctx.fillText(String(honey), hx + u * 0.9 + 4, pad + u / 2);
      // row 2: bombs + weapon
      const y2 = pad + u + 6;
      for (let i = 0; i < Math.min(bombs, 6); i++) {
        ctx.fillStyle = HONEY2; ctx.beginPath();
        const cx = pad + 8 + i * 17, cy = y2 + u / 2 - 2;
        for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3; const px = cx + Math.cos(a) * 7, py = cy + Math.sin(a) * 7; if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff4c8'; ctx.beginPath(); ctx.arc(cx, cy, 2.5, 0, 7); ctx.fill();
      }
      ctx.font = `700 ${small ? 13 : 15}px system-ui,sans-serif`;
      ctx.fillStyle = COL.l;
      ctx.fillText('Arma Nv ' + weapon, pad + Math.max(3, Math.min(bombs, 6)) * 17 + 10, y2 + u / 2 - 2);
      // right: kills
      ctx.textAlign = 'right';
      ctx.font = `800 ${fs}px system-ui,sans-serif`;
      ctx.fillStyle = 'rgba(0,0,0,.38)'; rrPx(cssW - (small ? 92 : 110), pad - 4, small ? 86 : 104, u + 8, 10); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillText(String(kills), cssW - pad - 4, pad + u / 2);
      if (ready(imgs.bolt)) ctx.drawImage(imgs.bolt, cssW - pad - 4 - ctx.measureText(String(kills)).width - u * 0.75 - 6, pad, u * 0.7, u);
      // boss bar
      if (boss && boss.st !== 'enter') {
        const bw = Math.min(360, cssW * 0.55), bx = (cssW - bw) / 2, by = small ? pad + u * 2 + 20 : pad + 4;
        ctx.fillStyle = 'rgba(0,0,0,.55)'; rrPx(bx - 4, by - 4, bw + 8, 30, 8); ctx.fill();
        ctx.fillStyle = '#3b1030'; ctx.fillRect(bx, by + 12, bw, 10);
        const k = Math.max(0, boss.hp / boss.max);
        const gg = ctx.createLinearGradient(bx, 0, bx + bw, 0); gg.addColorStop(0, NYX2); gg.addColorStop(1, NYX);
        ctx.fillStyle = gg; ctx.fillRect(bx, by + 12, bw * k, 10);
        ctx.font = `800 ${small ? 11 : 12}px system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
        ctx.fillText('EL COLOSO DE NYX', cssW / 2, by + 4);
      }
      // banner
      if (banner.life > 0 && banner.t) {
        const a = Math.min(1, banner.life * 3, (banner.max - banner.life) * 6 + 0.2);
        ctx.globalAlpha = a;
        ctx.font = `900 ${small ? 26 : 38}px system-ui,sans-serif`; ctx.textAlign = 'center';
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText(banner.t, cssW / 2, cssH * 0.36);
        ctx.fillStyle = HONEY; ctx.fillText(banner.t, cssW / 2, cssH * 0.36);
        ctx.globalAlpha = 1;
      }
      // go arrow
      if (goT > 0 && Math.floor(goT * 4) % 2 === 0) {
        const ax = cssW - 26, ay = cssH * 0.5;
        ctx.fillStyle = HONEY;
        ctx.beginPath(); ctx.moveTo(ax + 12, ay); ctx.lineTo(ax - 10, ay - 20); ctx.lineTo(ax - 10, ay + 20); ctx.closePath(); ctx.fill();
        ctx.font = `900 ${small ? 14 : 18}px system-ui,sans-serif`; ctx.textAlign = 'right';
        ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.strokeText('¡Adelante!', ax - 16, ay);
        ctx.fillStyle = '#fff'; ctx.fillText('¡Adelante!', ax - 16, ay);
      }
      ctx.textBaseline = 'alphabetic';
    }
    function rrPx(x, y, w, h, r) { rr(x, y, w, h, r); }

    // ---------- loop ----------
    function frame(t) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      if (paused) { render(); return; }
      if (state === 'play' || state === 'dying' || state === 'winning') update(dt);
      else if (state === 'quiz') {
        time += dt;
        if (quiz && quiz.done) { quiz.t -= dt; if (quiz.t <= 0) closeQuiz(); }
      } else if (state === 'start') time += dt;
      if (!ended) render();
    }
    updBombLbl();
    raf = requestAnimationFrame(frame);

    // ---------- debug ----------
    if (api.debug) {
      window.__arcWin = () => {
        if (ended) return;
        if (state === 'start' || state === 'quiz') { ovStart.hidden = true; ovQuiz.hidden = true; quiz = null; }
        if (!boss) { camX = BOSS_X; locked = null; lockI = LOCKS.length; enemies.forEach((e) => (e.dead = true)); spawnBoss(); boss.x = boss.tx; boss.st = 'idle'; }
        state = 'play';
        damageBoss(boss.hp + 1);
      };
      window.__arcLose = () => {
        if (ended) return;
        if (state === 'start' || state === 'quiz') { ovStart.hidden = true; ovQuiz.hidden = true; quiz = null; state = 'play'; }
        while (pl.hearts > 0 && state === 'play') hurt(true);
      };
      window.__arcState = () => ({ state, camX, px: pl.x, hearts: pl.hearts, weapon, bombs, honey, kills, right, answered, enemies: enemies.length, boss: boss ? { hp: boss.hp, st: boss.st, laser: boss.laser ? (boss.laser.on ? 'on' : 'tele') : '' } : null, lockI, locked: !!locked });
      window.__arcBoss = () => { enemies.forEach((e) => (e.dead = true)); locked = null; lockI = LOCKS.length; preI = PRE.length; crates.forEach((c) => (c.open = true)); camX = BOSS_X - 20; pl.x = camX + LW * 0.3; };
    }

    return {
      stop() {
        ended = true;
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        if (ro) { ro.disconnect(); ro = null; }
        if (api.debug) { delete window.__arcWin; delete window.__arcLose; delete window.__arcState; delete window.__arcBoss; }
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }
    };
  };
})();
