(() => {
  window.PGAMES = window.PGAMES || {};
  window.PGAMES['chess'] = function (api) {
    const root = api.root;
    const P = Object.assign({ n: 'Turingia', l: '#d7ffd9', b: '#2fa86a', d: '#0e3326', g: 'rgba(47,168,106,.55)', acc: '#5cff9d', sky: ['#04140e', '#0d3324'], gr: '#13563a', gr2: '#0a3022' }, api.planet || {});
    const sfx = new Proxy(api.sfx || {}, { get: (o, k) => (typeof o[k] === 'function' ? o[k] : () => {}) });
    const diff = Math.max(0, Math.min(5, api.diff | 0));
    const QS = (api.qs || []).slice();

    // ---------- helpers ----------
    const timers = new Set();
    const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (!stopped) fn(); }, ms); timers.add(id); return id; };
    const winL = [];
    const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); if (t === window || t === document) winL.push([t, ev, fn, o]); };
    const hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); };
    const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    const decode = (s) => { const d = document.createElement('textarea'); d.innerHTML = s; return d.value; };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let stopped = false, ended = false;

    // ---------- chess engine ----------
    const VAL = { p: 100, n: 300, b: 300, r: 500, q: 900, k: 0 };
    const NO = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
    const KO = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
    const BD = [[-1, -1], [-1, 1], [1, -1], [1, 1]], RD = [[-1, 0], [1, 0], [0, -1], [0, 1]], QD = BD.concat(RD);
    const isW = (ch) => ch >= 'A' && ch <= 'Z';
    const INF = 1e9, MATE = 100000;
    const CB = []; for (let s = 0; s < 64; s++) CB[s] = 7 - (Math.abs((s >> 3) - 3.5) + Math.abs((s & 7) - 3.5));

    function initPos() {
      const rows = ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'];
      const b = []; rows.join('').split('').forEach((c) => b.push(c === '.' ? '' : c));
      return { b, t: 'w', cr: 15, ep: -1, hm: 0 };
    }
    function attacked(b, sq, byW) {
      const r = sq >> 3, c = sq & 7;
      const pr = byW ? r + 1 : r - 1, pp = byW ? 'P' : 'p';
      if (pr >= 0 && pr < 8) { if (c > 0 && b[pr * 8 + c - 1] === pp) return true; if (c < 7 && b[pr * 8 + c + 1] === pp) return true; }
      const n = byW ? 'N' : 'n', k = byW ? 'K' : 'k', bb = byW ? 'B' : 'b', rr = byW ? 'R' : 'r', q = byW ? 'Q' : 'q';
      for (const [dr, dc] of NO) { const R = r + dr, C = c + dc; if (R >= 0 && R < 8 && C >= 0 && C < 8 && b[R * 8 + C] === n) return true; }
      for (const [dr, dc] of KO) { const R = r + dr, C = c + dc; if (R >= 0 && R < 8 && C >= 0 && C < 8 && b[R * 8 + C] === k) return true; }
      for (const [dr, dc] of BD) { let R = r + dr, C = c + dc; while (R >= 0 && R < 8 && C >= 0 && C < 8) { const x = b[R * 8 + C]; if (x) { if (x === bb || x === q) return true; break; } R += dr; C += dc; } }
      for (const [dr, dc] of RD) { let R = r + dr, C = c + dc; while (R >= 0 && R < 8 && C >= 0 && C < 8) { const x = b[R * 8 + C]; if (x) { if (x === rr || x === q) return true; break; } R += dr; C += dc; } }
      return false;
    }
    function gen(pos) {
      const b = pos.b, w = pos.t === 'w', out = [];
      const add = (f, to, p, c, promo) => out.push({ f, to, p, c, pr: promo ? (w ? 'Q' : 'q') : '' });
      for (let s = 0; s < 64; s++) {
        const p = b[s]; if (!p || isW(p) !== w) continue;
        const r = s >> 3, c = s & 7, t = p.toLowerCase();
        if (t === 'p') {
          const dir = w ? -1 : 1, start = w ? 6 : 1, last = w ? 0 : 7, r1 = r + dir;
          if (r1 < 0 || r1 > 7) continue;
          const f1 = r1 * 8 + c;
          if (!b[f1]) { add(s, f1, p, '', r1 === last); const f2 = (r + 2 * dir) * 8 + c; if (r === start && !b[f2]) add(s, f2, p, '', false); }
          for (const dc of [-1, 1]) {
            const cc = c + dc; if (cc < 0 || cc > 7) continue;
            const t2 = r1 * 8 + cc, q = b[t2];
            if (q && isW(q) !== w) add(s, t2, p, q, r1 === last);
            else if (!q && t2 === pos.ep) out.push({ f: s, to: t2, p, c: w ? 'p' : 'P', pr: '', ep: true });
          }
        } else if (t === 'n' || t === 'k') {
          for (const [dr, dc] of (t === 'n' ? NO : KO)) {
            const R = r + dr, C = c + dc; if (R < 0 || R > 7 || C < 0 || C > 7) continue;
            const t2 = R * 8 + C, q = b[t2];
            if (!q) add(s, t2, p, '', false); else if (isW(q) !== w) add(s, t2, p, q, false);
          }
        } else {
          for (const [dr, dc] of (t === 'b' ? BD : t === 'r' ? RD : QD)) {
            let R = r + dr, C = c + dc;
            while (R >= 0 && R < 8 && C >= 0 && C < 8) {
              const t2 = R * 8 + C, q = b[t2];
              if (!q) add(s, t2, p, '', false); else { if (isW(q) !== w) add(s, t2, p, q, false); break; }
              R += dr; C += dc;
            }
          }
        }
      }
      if (w) {
        if ((pos.cr & 1) && b[60] === 'K' && b[63] === 'R' && !b[61] && !b[62] && !attacked(b, 60, false) && !attacked(b, 61, false) && !attacked(b, 62, false)) out.push({ f: 60, to: 62, p: 'K', c: '', pr: '', cs: 1 });
        if ((pos.cr & 2) && b[60] === 'K' && b[56] === 'R' && !b[59] && !b[58] && !b[57] && !attacked(b, 60, false) && !attacked(b, 59, false) && !attacked(b, 58, false)) out.push({ f: 60, to: 58, p: 'K', c: '', pr: '', cs: 2 });
      } else {
        if ((pos.cr & 4) && b[4] === 'k' && b[7] === 'r' && !b[5] && !b[6] && !attacked(b, 4, true) && !attacked(b, 5, true) && !attacked(b, 6, true)) out.push({ f: 4, to: 6, p: 'k', c: '', pr: '', cs: 1 });
        if ((pos.cr & 8) && b[4] === 'k' && b[0] === 'r' && !b[3] && !b[2] && !b[1] && !attacked(b, 4, true) && !attacked(b, 3, true) && !attacked(b, 2, true)) out.push({ f: 4, to: 2, p: 'k', c: '', pr: '', cs: 2 });
      }
      return out;
    }
    function make(pos, m) {
      const b = pos.b.slice(), w = isW(m.p);
      b[m.to] = m.pr || m.p; b[m.f] = '';
      if (m.ep) b[m.to + (w ? 8 : -8)] = '';
      if (m.cs) {
        if (w) { if (m.cs === 1) { b[61] = 'R'; b[63] = ''; } else { b[59] = 'R'; b[56] = ''; } }
        else { if (m.cs === 1) { b[5] = 'r'; b[7] = ''; } else { b[3] = 'r'; b[0] = ''; } }
      }
      let cr = pos.cr;
      if (m.p === 'K') cr &= ~3; if (m.p === 'k') cr &= ~12;
      if (m.f === 63 || m.to === 63) cr &= ~1; if (m.f === 56 || m.to === 56) cr &= ~2;
      if (m.f === 7 || m.to === 7) cr &= ~4; if (m.f === 0 || m.to === 0) cr &= ~8;
      const pawn = m.p === 'P' || m.p === 'p';
      const ep = pawn && Math.abs(m.to - m.f) === 16 ? (m.f + m.to) / 2 : -1;
      return { b, t: w ? 'b' : 'w', cr, ep, hm: pawn || m.c ? 0 : pos.hm + 1 };
    }
    const kingSq = (b, w) => b.indexOf(w ? 'K' : 'k');
    const inCheck = (pos) => attacked(pos.b, kingSq(pos.b, pos.t === 'w'), pos.t !== 'w');
    function legal(pos) {
      const w = pos.t === 'w';
      return gen(pos).filter((m) => { const n = make(pos, m); return !attacked(n.b, kingSq(n.b, w), !w); });
    }
    function mob(b, w) {
      let n = 0;
      for (let s = 0; s < 64; s++) {
        const p = b[s]; if (!p || isW(p) !== w) continue;
        const t = p.toLowerCase(); if (t === 'p' || t === 'k') continue;
        const r = s >> 3, c = s & 7;
        if (t === 'n') { for (const [dr, dc] of NO) { const R = r + dr, C = c + dc; if (R >= 0 && R < 8 && C >= 0 && C < 8) { const q = b[R * 8 + C]; if (!q || isW(q) !== w) n++; } } continue; }
        for (const [dr, dc] of (t === 'b' ? BD : t === 'r' ? RD : QD)) {
          let R = r + dr, C = c + dc;
          while (R >= 0 && R < 8 && C >= 0 && C < 8) { const q = b[R * 8 + C]; if (!q) n++; else { if (isW(q) !== w) n++; break; } R += dr; C += dc; }
        }
      }
      return n;
    }
    // Turochamp-style: material first, then small mobility/center/safety bonuses (white-centric)
    function evaluate(b) {
      let e = 0;
      for (let s = 0; s < 64; s++) {
        const p = b[s]; if (!p) continue;
        const w = isW(p), t = p.toLowerCase(), r = s >> 3;
        let v = VAL[t];
        if (t === 'n') v += CB[s] * 4;
        else if (t === 'b') v += CB[s] * 3;
        else if (t === 'q') v += CB[s];
        else if (t === 'p') v += (w ? 6 - r : r - 1) * 4 + (CB[s] >= 5 ? 10 : 0);
        else if (t === 'k') { const home = w ? r === 7 : r === 0; v += home ? 10 : -15; if (home && ((s & 7) === 6 || (s & 7) === 2 || (s & 7) === 1)) v += 15; }
        e += w ? v : -v;
      }
      return e + (mob(b, true) - mob(b, false)) * 3;
    }
    const ordKey = (m) => (m.c ? 1000 + VAL[m.c.toLowerCase()] * 10 - VAL[m.p.toLowerCase()] / 10 : 0) + (m.pr ? 800 : 0);
    const order = (ms) => ms.sort((a, b) => ordKey(b) - ordKey(a));
    let deadline = 0, nodes = 0, aborted = false;
    function negamax(pos, d, a, beta, ply) {
      if ((++nodes & 255) === 0 && performance.now() > deadline) aborted = true;
      if (aborted) return 0;
      if (d === 0) { const e = evaluate(pos.b); return pos.t === 'w' ? e : -e; }
      const ms = order(gen(pos)), w = pos.t === 'w';
      let any = false, best = -INF;
      for (const m of ms) {
        const n = make(pos, m);
        if (attacked(n.b, kingSq(n.b, w), !w)) continue;
        any = true;
        const sc = -negamax(n, d - 1, -beta, -a, ply + 1);
        if (aborted) return 0;
        if (sc > best) best = sc;
        if (sc > a) a = sc;
        if (a >= beta) break;
      }
      if (!any) return inCheck(pos) ? -MATE + ply : 0;
      return best;
    }
    function think(pos, depth, random, budget) {
      deadline = performance.now() + (budget || 360); aborted = false; nodes = 0;
      let moves = legal(pos);
      for (let i = moves.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [moves[i], moves[j]] = [moves[j], moves[i]]; }
      order(moves);
      if (!moves.length) return null;
      if (random && depth <= 1) {
        const sc = moves.map((m) => { const n = make(pos, m); const mated = !legal(n).length && inCheck(n); return mated ? MATE : -negamax(n, 0, -INF, INF, 1); });
        const best = Math.max(...sc);
        const margin = diff <= 0 ? 90 : diff === 1 ? 60 : 40;
        const c = moves.filter((m, i) => sc[i] >= best - margin);
        return c[(Math.random() * c.length) | 0];
      }
      let bestMove = moves[0];
      for (let d = 1; d <= depth; d++) {
        let a = -INF, bm = null;
        for (const m of moves) {
          const sc = -negamax(make(pos, m), d - 1, -INF, -a, 1);
          if (aborted) break;
          if (sc > a) { a = sc; bm = m; }
        }
        if (bm) { bestMove = bm; moves = [bm].concat(moves.filter((x) => x !== bm)); }
        if (aborted || a > MATE - 1000) break;
      }
      return bestMove;
    }
    function fenPos(f) {
      const [bd, t, c, e] = f.split(' '); const b = [];
      bd.split('/').join('').split('').forEach((ch) => { if (/\d/.test(ch)) for (let i = 0; i < +ch; i++) b.push(''); else b.push(ch); });
      let cr = 0; if (c.includes('K')) cr |= 1; if (c.includes('Q')) cr |= 2; if (c.includes('k')) cr |= 4; if (c.includes('q')) cr |= 8;
      const ep = e && e !== '-' ? (8 - +e[1]) * 8 + 'abcdefgh'.indexOf(e[0]) : -1;
      return { b, t, cr, ep, hm: 0 };
    }
    function insufficient(b) {
      const rest = b.filter((p) => p && p.toLowerCase() !== 'k');
      return rest.length === 0 || (rest.length === 1 && 'nb'.includes(rest[0].toLowerCase()));
    }

    // ---------- styles ----------
    const LS = mix(P.b, P.l, 0.42), DS = mix(P.gr, P.d, 0.25);
    const css = `
.arc-chess{position:relative;box-sizing:border-box;width:100%;padding:10px;border-radius:18px;color:${P.l};font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
 background:radial-gradient(ellipse at 30% 0%,${P.g},transparent 60%),linear-gradient(180deg,${P.sky[0]},${P.sky[1]});user-select:none;-webkit-user-select:none;
 display:grid;gap:8px;justify-content:center;align-content:start;overflow:hidden}
.arc-chess *{box-sizing:border-box}
.arc-chess.narrow{grid-template-columns:var(--bs);grid-template-areas:"opp" "board" "stat" "me"}
.arc-chess.wide{grid-template-columns:var(--bs) minmax(230px,290px);grid-template-areas:"board opp" "board stat" "board me";grid-template-rows:auto 1fr auto;column-gap:16px}
.arc-chess .ac-card{display:flex;align-items:center;gap:10px;padding:6px 10px;border-radius:14px;background:rgba(0,0,0,.28);border:1px solid ${P.b}55}
.arc-chess .ac-opp{grid-area:opp}.arc-chess .ac-me{grid-area:me;flex-wrap:wrap}
.arc-chess .ac-stat{grid-area:stat;display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;justify-content:center;font-size:15px;align-content:center}
.arc-chess.wide .ac-stat{flex-direction:column;justify-content:center}
.arc-chess .ac-name{font-weight:800;font-size:16px;line-height:1.1}
.arc-chess .ac-sub{font-size:12px;opacity:.8}
.arc-chess .ac-caps{font-size:20px;line-height:1;min-height:20px;letter-spacing:-2px;font-family:"DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols2",serif;word-break:break-all}
.arc-chess .ac-robot{width:50px;height:50px;flex:none}
.arc-chess .ac-robot .eye{transition:opacity .2s}
.arc-chess.thinking .ac-robot .eye{animation:acBlink .5s infinite alternate}
.arc-chess.thinking .ac-robot .ant{animation:acBlink .25s infinite alternate}
@keyframes acBlink{from{opacity:1}to{opacity:.2}}
.arc-chess .ac-bee{width:58px;height:58px;object-fit:contain;flex:none;filter:${api.skin && api.skin !== 'none' ? api.skin : 'none'} drop-shadow(0 0 6px ${P.g})}
.arc-chess .ac-who{flex:1;min-width:0}
.arc-chess .ac-btns{display:flex;gap:8px;margin-left:auto}
.arc-chess button{font:inherit;cursor:pointer;touch-action:manipulation}
.arc-chess .ac-btn{min-height:48px;min-width:48px;padding:6px 14px;border-radius:12px;border:2px solid ${P.b};background:${P.d};color:${P.l};font-weight:700;font-size:15px}
.arc-chess .ac-btn:hover:not(:disabled){background:${P.gr}}
.arc-chess .ac-btn.hot{background:${P.b};color:#04140e;border-color:${P.acc};box-shadow:0 0 12px ${P.g}}
.arc-chess .ac-btn:disabled{opacity:.4;cursor:default}
.arc-chess .ac-pill{padding:4px 10px;border-radius:999px;background:rgba(0,0,0,.35);border:1px solid ${P.b}66;white-space:nowrap}
.arc-chess .ac-check{background:#c8283c;color:#fff;border-color:#ff8090;font-weight:800;animation:acPulse .6s infinite alternate}
@keyframes acPulse{from{transform:scale(1)}to{transform:scale(1.08)}}
.arc-chess .ac-bw{grid-area:board;position:relative;width:var(--bs);height:var(--bs);border-radius:10px;padding:0;
 box-shadow:0 0 0 3px ${P.b},0 0 0 6px ${P.d},0 0 24px ${P.g}}
.arc-chess .ac-board{display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:100%;height:100%;border-radius:10px;overflow:hidden;touch-action:none}
.arc-chess .ac-sq{position:relative;display:flex;align-items:center;justify-content:center;cursor:pointer}
.arc-chess .ac-sq.l{background:${LS}}
.arc-chess .ac-sq.d{background:${DS};background-image:linear-gradient(90deg,transparent 46%,${P.b}33 46%,${P.b}33 54%,transparent 54%),radial-gradient(circle at 50% 50%,${P.acc}22 0 7%,transparent 8%)}
.arc-chess .ac-sq.last.l{background:${mix(LS, P.acc, 0.45)}}.arc-chess .ac-sq.last.d{background-color:${mix(DS, P.acc, 0.35)}}
.arc-chess .ac-sq.sel{box-shadow:inset 0 0 0 4px ${P.acc}}
.arc-chess .ac-sq.cur{outline:3px dashed #fff;outline-offset:-5px}
.arc-chess .ac-sq.hint{animation:acHint .7s infinite alternate}
@keyframes acHint{from{box-shadow:inset 0 0 0 3px #ffd54a}to{box-shadow:inset 0 0 0 7px #ffd54a,inset 0 0 18px #ffd54a}}
.arc-chess .ac-sq.chk{background:radial-gradient(circle,#ff3b55 0 35%,#a3132a 70%)!important}
.arc-chess .ac-sq.mv::after{content:"";position:absolute;width:30%;height:30%;clip-path:polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%);background:${P.acc};opacity:.85;pointer-events:none}
.arc-chess .ac-sq.cap::after{content:"";position:absolute;inset:4%;border-radius:50%;border:4px solid ${P.acc};opacity:.9;pointer-events:none}
.arc-chess .ac-co{position:absolute;z-index:2;font-size:calc(var(--bs)/40 + 3px);font-weight:700;opacity:.7;pointer-events:none;line-height:1}
.arc-chess .ac-co.f{right:3px;bottom:2px}.arc-chess .ac-co.r{left:3px;top:2px}
.arc-chess .ac-sq.l .ac-co{color:${P.d}}.arc-chess .ac-sq.d .ac-co{color:${P.l}}
.arc-chess .ac-pc{font-family:"DejaVu Sans","Segoe UI Symbol","Noto Sans Symbols2",serif;font-size:calc(var(--bs)/8*.78);line-height:1;pointer-events:none;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:1}
.arc-chess .ac-pc.w{color:#fbfff9;text-shadow:0 0 2px #000,0 1px 1px #000,0 0 1px #000}
.arc-chess .ac-pc.b{color:#0d1210;text-shadow:0 0 2px ${P.acc},0 0 5px ${P.acc}aa}
.arc-chess .ac-ov{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:8px;padding:12px;text-align:center;overflow-y:auto;
 background:${P.d}ee;border-radius:10px;backdrop-filter:blur(2px)}
.arc-chess .ac-ov[hidden]{display:none}
.arc-chess .ac-q{font-size:clamp(16px,calc(var(--bs)/22),21px);font-weight:700;line-height:1.3;max-width:520px}
.arc-chess .ac-tag{font-size:13px;font-weight:800;color:${P.acc};letter-spacing:.06em;text-transform:uppercase}
.arc-chess .ac-opts{display:flex;flex-direction:column;gap:8px;width:100%;max-width:440px}
.arc-chess .ac-opt{min-height:48px;padding:8px 12px;border-radius:12px;border:2px solid ${P.b};background:rgba(0,0,0,.35);color:${P.l};font-size:16px;font-weight:600;text-align:left}
.arc-chess .ac-opt:hover:not(:disabled){border-color:${P.acc}}
.arc-chess .ac-opt.ok{background:#1f8a4c;border-color:#7dffb0;color:#fff}.arc-chess .ac-opt.bad{background:#a3243a;border-color:#ff8a9c;color:#fff}
.arc-chess .ac-why{font-size:15px;line-height:1.35;max-width:460px}
.arc-chess .ac-res{font-size:20px;font-weight:900}
.arc-chess .ac-start{position:absolute;inset:0;z-index:9;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(2,10,6,.72);backdrop-filter:blur(3px)}
.arc-chess .ac-startc{max-width:480px;width:100%;padding:18px;border-radius:18px;background:${P.d};border:2px solid ${P.b};box-shadow:0 0 30px ${P.g};text-align:center}
.arc-chess .ac-startc h2{margin:4px 0 8px;font-size:26px;color:${P.acc}}
.arc-chess .ac-startc p{margin:6px 0;font-size:15px;line-height:1.4}
.arc-chess .ac-startc .hist{font-size:14px;opacity:.9;font-style:italic}
.arc-chess .ac-play{margin-top:10px;font-size:20px;padding:10px 30px;background:${P.b};color:#04140e;border-color:${P.acc}}
.arc-chess .ac-banner{font-size:clamp(24px,calc(var(--bs)/11),44px);font-weight:900;color:${P.acc};text-shadow:0 0 14px ${P.g}}
.arc-chess .ac-big{width:40%;max-width:180px}
`;

    // ---------- DOM ----------
    const wrap = document.createElement('div');
    wrap.className = 'arc-chess narrow';
    const style = document.createElement('style'); style.textContent = css;
    root.appendChild(style); root.appendChild(wrap);
    const robotSVG = (cls) => `<svg class="${cls}" viewBox="0 0 64 64" aria-hidden="true">
<line x1="32" y1="5" x2="32" y2="14" stroke="${P.b}" stroke-width="3"/><circle class="ant" cx="32" cy="5" r="4" fill="${P.acc}"/>
<rect x="4" y="29" width="6" height="12" rx="2" fill="${P.b}"/><rect x="54" y="29" width="6" height="12" rx="2" fill="${P.b}"/>
<polygon points="32,12 55,23 55,47 32,59 9,47 9,23" fill="${P.d}" stroke="${P.b}" stroke-width="3"/>
<rect x="16" y="25" width="32" height="14" rx="6" fill="#030a06" stroke="${P.acc}" stroke-width="1"/>
<circle class="eye" cx="25" cy="32" r="4" fill="${P.acc}"/><circle class="eye" cx="39" cy="32" r="4" fill="${P.acc}"/>
<g stroke="${P.l}" stroke-width="2" opacity=".75"><line x1="25" y1="44" x2="25" y2="50"/><line x1="30" y1="44" x2="30" y2="51"/><line x1="35" y1="44" x2="35" y2="51"/><line x1="40" y1="44" x2="40" y2="50"/></g>
<path d="M14 21 L22 17 M50 21 L42 17" stroke="${P.acc}" stroke-width="1.5" opacity=".6"/></svg>`;
    wrap.innerHTML = `
<div class="ac-card ac-opp">${robotSVG('ac-robot')}<div class="ac-who"><div class="ac-name">Turochamp</div><div class="ac-sub">Algoritmo de Turing y Champernowne · 1948</div><div class="ac-caps" data-k="capAI"></div></div></div>
<div class="ac-stat"><span class="ac-pill" data-k="turn">Tu turno</span><span class="ac-pill ac-check" data-k="check" hidden>¡Jaque!</span><span class="ac-pill" data-k="qnext"></span><span class="ac-pill" data-k="ply"></span></div>
<div class="ac-bw"><div class="ac-board" data-k="board"></div>
 <div class="ac-ov" data-k="qov" hidden></div>
 <div class="ac-ov" data-k="cov" hidden><div class="ac-q">¿Seguro que quieres rendirte ante Turochamp?</div><div class="ac-btns" style="margin:0"><button class="ac-btn" data-k="cyes">Sí, me rindo</button><button class="ac-btn hot" data-k="cno">Seguir jugando</button></div></div>
 <div class="ac-ov" data-k="pov" hidden><div class="ac-banner">Pausa</div><button class="ac-btn hot" data-k="resume">Continuar</button></div>
 <div class="ac-ov" data-k="eov" hidden></div>
</div>
<div class="ac-card ac-me"><img class="ac-bee" data-k="bee" alt="Bee.AI"><div class="ac-who"><div class="ac-name">Bee.AI <span class="ac-sub">(tú, blancas)</span></div><div class="ac-caps" data-k="capMe"></div></div>
 <div class="ac-btns"><button class="ac-btn" data-k="hint" disabled>Pista (0)</button><button class="ac-btn" data-k="resign">Rendirse</button></div></div>
<div class="ac-start" data-k="start"><div class="ac-startc">${robotSVG('ac-robot')}<h2>Ajedrez de Turing</h2>
 <p class="hist">En 1948 Alan Turing y David Champernowne crearon Turochamp, uno de los primeros programas de ajedrez. Ninguna computadora podía ejecutarlo, así que Turing lo jugó a mano, ¡calculando en papel!</p>
 <p>Juegas con blancas. Toca una pieza y luego su casilla destino (o usa flechas + Enter). Cada 4 jugadas, el reloj de Turing te hace una pregunta: si aciertas ganas una <b>pista</b>; si fallas, Turochamp piensa más profundo.</p>
 <button class="ac-btn ac-play" data-k="play">¡Jugar!</button></div></div>`;
    const $ = (k) => wrap.querySelector(`[data-k="${k}"]`);
    const el = {}; ['capAI', 'turn', 'check', 'qnext', 'ply', 'board', 'qov', 'cov', 'pov', 'eov', 'cyes', 'cno', 'resume', 'bee', 'capMe', 'hint', 'resign', 'start', 'play'].forEach((k) => (el[k] = $(k)));
    el.bee.src = api.img ? api.img('bee-think') : '';
    const imgs = {}; ['bee-cheer', 'bee-think', 'nyx'].forEach((n) => { if (api.img) { const i = new Image(); i.src = api.img(n); imgs[n] = i; } });

    const GLY = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };
    const glyph = (p) => GLY[p.toLowerCase()] + '\uFE0E';
    const cells = [];
    for (let s = 0; s < 64; s++) {
      const d = document.createElement('div');
      const r = s >> 3, c = s & 7;
      d.className = 'ac-sq ' + ((r + c) % 2 ? 'd' : 'l');
      d.dataset.s = s;
      let co = '';
      if (r === 7) co += `<span class="ac-co f">${'abcdefgh'[c]}</span>`;
      if (c === 0) co += `<span class="ac-co r">${8 - r}</span>`;
      d.innerHTML = co + '<span class="ac-pc"></span>';
      cells.push({ d, pc: d.lastChild });
      el.board.appendChild(d);
    }

    // ---------- game state ----------
    let pos = initPos();
    let phase = 'start'; // start | player | ai | over
    let modal = null; // question | confirm | pause
    let paused = false, pendingAI = false;
    let sel = -1, cur = 52, lm = null, hintMove = null;
    let moves = legal(pos);
    let plies = 0, playerMoves = 0, hints = 0, hintsUsed = 0, bonusThink = false, qi = 0;
    const capMe = [], capAI = [];
    const MAXPLY = 120;

    function layout() {
      if (stopped) return;
      const W = root.clientWidth || wrap.clientWidth || 360, H = window.innerHeight || 800;
      const wide = W >= 700;
      wrap.classList.toggle('wide', wide); wrap.classList.toggle('narrow', !wide);
      let bs = wide ? Math.min(W - 20 - 16 - 280, H * 0.68, 620) : Math.min(W - 20, H * 0.7 - 215, 560);
      bs = Math.max(240, Math.floor(bs / 8) * 8);
      wrap.style.setProperty('--bs', bs + 'px');
    }
    layout();

    function render(anim) {
      const b = pos.b;
      const chk = inCheck(pos) ? kingSq(b, pos.t === 'w') : -1;
      const targets = new Map();
      if (sel >= 0 && phase === 'player') moves.forEach((m) => { if (m.f === sel) targets.set(m.to, m); });
      for (let s = 0; s < 64; s++) {
        const { d, pc } = cells[s];
        const p = b[s];
        const txt = p ? glyph(p) : '';
        if (pc.textContent !== txt) pc.textContent = txt;
        pc.className = 'ac-pc ' + (p ? (isW(p) ? 'w' : 'b') : '');
        const cl = d.classList;
        cl.toggle('last', !!lm && (lm.f === s || lm.to === s));
        cl.toggle('sel', s === sel);
        cl.toggle('mv', targets.has(s) && !b[s] && !targets.get(s).ep);
        cl.toggle('cap', targets.has(s) && (!!b[s] || !!targets.get(s).ep));
        cl.toggle('chk', s === chk);
        cl.toggle('cur', kbUsed && s === cur && phase === 'player');
        cl.toggle('hint', !!hintMove && (hintMove.f === s || hintMove.to === s));
      }
      if (anim) {
        const pc = cells[anim.to].pc;
        const dx = (anim.f & 7) - (anim.to & 7), dy = (anim.f >> 3) - (anim.to >> 3);
        pc.style.transition = 'none'; pc.style.transform = `translate(${dx * 100}%,${dy * 100}%)`;
        void pc.offsetWidth;
        pc.style.transition = 'transform .22s ease-out'; pc.style.transform = '';
      }
      el.capMe.textContent = capMe.map(glyph).join('');
      el.capAI.textContent = capAI.map(glyph).join('');
      el.check.hidden = chk < 0 || phase === 'over';
      el.turn.textContent = phase === 'ai' ? 'Turochamp piensa…' : phase === 'over' ? 'Fin de la partida' : 'Tu turno';
      wrap.classList.toggle('thinking', phase === 'ai');
      const left = 4 - (playerMoves % 4);
      el.qnext.textContent = `Pregunta en ${left} jugada${left > 1 ? 's' : ''}`;
      el.ply.textContent = `Jugada ${Math.min(60, Math.floor(plies / 2) + 1)}/60`;
      el.hint.textContent = `Pista (${hints})`;
      el.hint.disabled = !(hints > 0 && phase === 'player' && !modal && !hintMove);
      el.hint.classList.toggle('hot', hints > 0 && phase === 'player');
      el.resign.disabled = !(phase === 'player' || phase === 'ai') || !!modal;
    }

    function applyMove(m) {
      if (m.c) (isW(m.p) ? capMe : capAI).push(m.c);
      pos = make(pos, m);
      plies++;
      lm = m;
      if (m.c) sfx.hit(); else sfx.whoosh();
      if (inCheck(pos)) later(() => sfx.power(), 120);
      render(m);
    }

    function checkEnd() {
      const ms = legal(pos);
      if (!ms.length) {
        if (inCheck(pos)) finish(pos.t === 'b' ? 'win' : 'lose');
        else finish('draw', 'Ahogado: nadie puede moverse sin quedar en jaque. ¡Tablas!');
        return true;
      }
      if (insufficient(pos.b)) { finish('draw', '¡Tablas! No queda material para dar jaque mate.'); return true; }
      if (pos.hm >= 100) { finish('draw', '¡Tablas! 50 jugadas sin capturas ni avances de peón.'); return true; }
      if (plies >= MAXPLY) { finish('draw', '¡Tablas! Se acabaron las 60 jugadas del reloj de Turing.'); return true; }
      moves = ms;
      return false;
    }

    function clickSq(s) {
      if (phase !== 'player' || modal || paused) return;
      const m = moves.find((x) => x.f === sel && x.to === s);
      if (sel >= 0 && m) { sel = -1; playerMove(m); return; }
      if (pos.b[s] && isW(pos.b[s])) { sel = s === sel ? -1 : s; if (sel >= 0) sfx.click(); }
      else sel = -1;
      render();
    }

    function playerMove(m) {
      hintMove = null;
      applyMove(m);
      playerMoves++;
      if (checkEnd()) return;
      phase = 'ai';
      render();
      if (playerMoves % 4 === 0 && QS.length) askQuestion(scheduleAI);
      else scheduleAI();
    }

    function scheduleAI() { phase = 'ai'; render(); later(runAI, 420); }
    function runAI() {
      if (phase !== 'ai') return;
      if (paused) { pendingAI = true; return; }
      const base = diff <= 2 ? 1 : 2;
      const depth = base + (bonusThink ? 1 : 0);
      const m = think(pos, depth, diff <= 2 && !bonusThink, 360);
      bonusThink = false;
      if (!m) { checkEnd(); return; }
      applyMove(m);
      if (checkEnd()) return;
      phase = 'player';
      render();
    }

    function useHint() {
      if (!(hints > 0 && phase === 'player') || modal || hintMove) return;
      const m = think(pos, 2, false, 350);
      if (!m) return;
      hints--; hintsUsed++;
      hintMove = m; sel = m.f;
      sfx.honey();
      render();
    }

    // ---------- questions ----------
    function askQuestion(cb) {
      const q = QS[qi++ % QS.length];
      modal = 'question';
      sfx.tick();
      const ov = el.qov;
      ov.innerHTML = `<div class="ac-tag">Pregunta del reloj de Turing</div><div class="ac-q">${q.t}</div><div class="ac-opts">${q.o.map((o, i) => `<button class="ac-opt" data-i="${i}">${i + 1}. ${o}</button>`).join('')}</div>`;
      ov.hidden = false;
      render();
      let answered = false, closer = null;
      const close = () => {
        if (!answered || ov.hidden) return;
        clearTimeout(closer); timers.delete(closer);
        ov.hidden = true; modal = null; ov.onclick = null; qHandler = null;
        cb();
      };
      const answer = (i) => {
        if (answered || stopped) return;
        answered = true;
        const ok = i === q.a;
        const bs = ov.querySelectorAll('.ac-opt');
        bs.forEach((b, j) => { b.disabled = true; if (j === q.a) b.classList.add('ok'); else if (j === i) b.classList.add('bad'); else b.style.display = 'none'; });
        if (ok) { hints++; sfx.ok(); } else { bonusThink = true; sfx.bad(); }
        const fb = document.createElement('div');
        fb.innerHTML = `<div class="ac-res" style="color:${ok ? '#8dffb8' : '#ff9aaa'}">${ok ? '¡Correcto! +1 pista' : 'Incorrecto: Turochamp pensará una jugada más'}</div><div class="ac-why">${q.why || ''}</div>`;
        ov.appendChild(fb);
        const nb = document.createElement('button'); nb.className = 'ac-btn hot'; nb.textContent = 'Seguir';
        nb.onclick = close; ov.appendChild(nb);
        closer = later(close, 3200);
        render();
      };
      ov.onclick = (e) => { const b = e.target.closest('.ac-opt'); if (b) answer(+b.dataset.i); };
      qHandler = (k) => { if (!answered) { const n = +k - 1; if (n >= 0 && n < q.o.length) answer(n); } else if (k === 'Enter' || k === ' ') close(); };
    }
    let qHandler = null;

    // ---------- end ----------
    function finish(kind, drawMsg) {
      if (phase === 'over' || ended) return;
      phase = 'over'; modal = null; sel = -1; hintMove = null;
      el.qov.hidden = true; el.cov.hidden = true;
      render();
      const win = kind === 'win';
      let mat = 0; pos.b.forEach((p) => { if (p) mat += (isW(p) ? 1 : -1) * VAL[p.toLowerCase()]; });
      const adv = Math.round(mat / 100);
      const capPts = capMe.reduce((a, p) => a + VAL[p.toLowerCase()] / 100, 0);
      const honey = Math.min(60, 10 + capPts);
      const score = Math.max(0, adv * 10) + (win ? 100 : 0);
      const msg = win ? '¡Jaque mate! Bee.AI venció a Turochamp, el algoritmo de Turing.'
        : kind === 'lose' ? 'Turochamp te dio jaque mate. ¡Pide la revancha!'
        : kind === 'resign' ? 'Te rendiste: Turochamp gana esta vez. ¡Vuelve a intentarlo!'
        : (drawMsg || '¡Tablas! Nadie ganó esta partida.');
      const title = win ? '¡Jaque mate!' : kind === 'lose' ? 'Jaque mate…' : kind === 'resign' ? 'Te rendiste' : '¡Tablas!';
      (win ? sfx.win : sfx.lose)();
      el.eov.innerHTML = `${win ? `<img class="ac-big" src="${imgs['bee-cheer'] ? imgs['bee-cheer'].src : ''}" style="filter:${api.skin || 'none'}" alt="">` : robotSVG('ac-big')}<div class="ac-banner">${title}</div><div class="ac-why">${esc(msg)}</div>`;
      el.eov.hidden = false;
      if (win) el.bee.src = imgs['bee-cheer'] ? imgs['bee-cheer'].src : el.bee.src;
      later(() => {
        if (ended) return; ended = true;
        api.end && api.end({ win, score, honey, msg,
          stats: [['star', playerMoves, 'Jugadas'], ['trophy', capMe.length, 'Piezas capturadas'], ['key', hintsUsed, 'Pistas usadas']] });
      }, 1100);
    }

    // ---------- input ----------
    let kbUsed = false;
    el.board.addEventListener('pointerdown', (e) => {
      const d = e.target.closest('.ac-sq'); if (!d) return;
      e.preventDefault(); kbUsed = false; clickSq(+d.dataset.s);
    });
    el.hint.addEventListener('click', useHint);
    el.resign.addEventListener('click', () => {
      if (!(phase === 'player' || phase === 'ai') || modal) return;
      modal = 'confirm'; el.cov.hidden = false; sfx.click(); render();
    });
    el.cno.addEventListener('click', () => { if (modal !== 'confirm') return; modal = null; el.cov.hidden = true; render(); });
    el.cyes.addEventListener('click', () => { if (modal !== 'confirm') return; modal = null; el.cov.hidden = true; finish('resign'); });
    el.resume.addEventListener('click', resume);
    el.play.addEventListener('click', () => {
      if (phase !== 'start') return;
      el.start.remove(); phase = 'player'; sfx.boss(); render();
    });
    function resume() {
      if (!paused) return;
      paused = false; el.pov.hidden = true;
      if (pendingAI) { pendingAI = false; later(runAI, 250); }
    }
    on(document, 'visibilitychange', () => {
      if (document.hidden && !paused && phase !== 'start' && phase !== 'over') { paused = true; el.pov.hidden = false; }
    });
    on(window, 'resize', layout);
    on(window, 'keydown', (e) => {
      if (stopped || phase === 'over') return;
      const k = e.key;
      if (phase === 'start') { if (k === 'Enter') { e.preventDefault(); el.play.click(); } return; }
      if (paused) { if (k === 'Enter' || k === ' ') { e.preventDefault(); resume(); } return; }
      if (modal === 'question' && qHandler) { if (/^[1-9]$/.test(k) || k === 'Enter' || k === ' ') { e.preventDefault(); qHandler(k); } return; }
      if (modal === 'confirm') { if (k === 'Escape') el.cno.click(); return; }
      const dirs = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 };
      if (k in dirs) {
        e.preventDefault(); kbUsed = true;
        const r = cur >> 3, c = cur & 7;
        if (k === 'ArrowUp' && r > 0) cur -= 8; else if (k === 'ArrowDown' && r < 7) cur += 8;
        else if (k === 'ArrowLeft' && c > 0) cur -= 1; else if (k === 'ArrowRight' && c < 7) cur += 1;
        render();
      } else if (k === 'Enter' || k === ' ') { e.preventDefault(); kbUsed = true; clickSq(cur); }
      else if (k === 'h' || k === 'H') useHint();
      else if (k === 'Escape') { sel = -1; render(); }
    });

    if (api.debug) {
      window.__arcWin = () => finish('win');
      window.__arcChess = { get pos() { return pos; }, legal: () => legal(pos), think: (d) => think(pos, d, false, 400), play: (f, to) => { const m = moves.find((x) => x.f === f && x.to === to); if (m && phase === 'player' && !modal) playerMove(m); return !!m; }, perft: (fen, d) => { const pf = (p, n) => n === 0 ? 1 : legal(p).reduce((a, m) => a + pf(make(p, m), n - 1), 0); return pf(fen ? fenPos(fen) : initPos(), d); }, setFen: (f) => { pos = fenPos(f); plies = 0; checkEnd(); render(); }, state: () => ({ phase, modal, plies, playerMoves, hints, bonusThink }) };
    }
    render();

    return {
      stop() {
        if (stopped) return;
        stopped = true;
        timers.forEach((id) => clearTimeout(id)); timers.clear();
        winL.forEach(([t, ev, fn, o]) => t.removeEventListener(ev, fn, o)); winL.length = 0;
        if (api.debug) { try { delete window.__arcWin; delete window.__arcChess; } catch (e) {} }
        root.innerHTML = '';
      },
    };
  };
})();
