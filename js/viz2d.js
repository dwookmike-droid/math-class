/* 수학 3D 튜터 — 2D 캔버스 시각화 (함수·삼각비·원·작도·통계·확률·부채꼴·다각형·수직선) */
(function () {
  'use strict';
  const { fmt, TAU } = VIZ.helpers;
  const C = { bg: '#FFFFFF', grid: '#ECE8DF', axis: '#5B6470', ink: '#1F2328', dim: '#8A9099', a: '#2563EB', b: '#0D9488', c: '#DB2777', hi: '#EA580C', red: '#E5484D', green: '#16A34A', hudBg: 'rgba(255,255,255,0.94)', hudInk: '#1F2328' };  // 밝은 종이 화면
  let FONT = '600 15px Pretendard, "Noto Sans KR", sans-serif';

  /* 캔버스 공용: 좌표계 + 리사이즈 + 드래그 */
  function canvas2d(container, opts = {}) {
    const cv = document.createElement('canvas'); container.appendChild(cv);
    const g = cv.getContext('2d');
    const st = { w: 1, h: 1, dpr: 1, xmin: opts.xmin ?? -6, xmax: opts.xmax ?? 6, ymin: opts.ymin ?? -4, ymax: opts.ymax ?? 4, draw: null, drag: null, points: [] };
    function resize() {
      st.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      st.w = container.clientWidth || 1; st.h = container.clientHeight || 1;
      cv.width = st.w * st.dpr; cv.height = st.h * st.dpr;
      cv.style.width = st.w + 'px'; cv.style.height = st.h + 'px';
      if (opts.square !== false) fitAspect();
      render();
    }
    function fitAspect() {
      // x·y 축 단위 길이를 같게 유지 (y 범위 기준으로 x 범위 재조정)
      const yr = st.ymax - st.ymin; const xr = yr * st.w / st.h; const cx = (opts.xmin + opts.xmax) / 2 || 0;
      const keep = opts.keepX ? (opts.xmax - opts.xmin) : xr;
      if (opts.keepX) { const xr2 = keep; const yr2 = xr2 * st.h / st.w; const cy = (opts.ymin + opts.ymax) / 2; st.ymin = cy - yr2 / 2; st.ymax = cy + yr2 / 2; st.xmin = cx - xr2 / 2; st.xmax = cx + xr2 / 2; }
      else { st.xmin = cx - xr / 2; st.xmax = cx + xr / 2; }
    }
    const X = x => (x - st.xmin) / (st.xmax - st.xmin) * st.w;
    const Y = y => st.h - (y - st.ymin) / (st.ymax - st.ymin) * st.h;
    const iX = px => st.xmin + px / st.w * (st.xmax - st.xmin);
    const iY = py => st.ymin + (st.h - py) / st.h * (st.ymax - st.ymin);
    function render() {
      g.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      g.fillStyle = C.bg; g.fillRect(0, 0, st.w, st.h);
      if (st.draw) st.draw(g);
    }
    function grid({ step = 1, labels = true, arrows = true } = {}) {
      g.lineWidth = 1; g.strokeStyle = C.grid;
      for (let x = Math.ceil(st.xmin / step) * step; x <= st.xmax; x += step) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), st.h); g.stroke(); }
      for (let y = Math.ceil(st.ymin / step) * step; y <= st.ymax; y += step) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(st.w, Y(y)); g.stroke(); }
      g.strokeStyle = C.axis; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(st.w, Y(0)); g.stroke();
      g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), st.h); g.stroke();
      if (arrows) { g.fillStyle = C.axis; g.beginPath(); g.moveTo(st.w, Y(0)); g.lineTo(st.w - 10, Y(0) - 5); g.lineTo(st.w - 10, Y(0) + 5); g.fill(); g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0) - 5, 10); g.lineTo(X(0) + 5, 10); g.fill(); }
      if (labels) {
        g.fillStyle = C.dim; g.font = FONT; g.textAlign = 'center'; g.textBaseline = 'top';
        for (let x = Math.ceil(st.xmin / step) * step; x <= st.xmax; x += step) if (Math.abs(x) > 1e-9 && Math.abs(x % (step * (st.w < 500 ? 2 : 1))) < 1e-9) g.fillText(fmt(x), X(x), Y(0) + 4);
        g.textAlign = 'right'; g.textBaseline = 'middle';
        for (let y = Math.ceil(st.ymin / step) * step; y <= st.ymax; y += step) if (Math.abs(y) > 1e-9) g.fillText(fmt(y), X(0) - 5, Y(y));
        g.fillStyle = C.axis; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('x', st.w - 16, Y(0) - 6); g.fillText('y', X(0) + 8, 16);
      }
    }
    function plot(fn, color, { width = 2.5, dash = null, from = st.xmin, to = st.xmax } = {}) {
      g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash || []);
      g.beginPath(); let pen = false; const N = 600;
      for (let i = 0; i <= N; i++) {
        const x = from + (to - from) * i / N; const y = fn(x);
        if (!isFinite(y) || Math.abs(y) > 1e4) { pen = false; continue; }
        const py = Y(y); if (py < -2000 || py > 4000) { pen = false; continue; }
        if (!pen) { g.moveTo(X(x), py); pen = true; } else g.lineTo(X(x), py);
      }
      g.stroke(); g.setLineDash([]);
    }
    function line(x1, y1, x2, y2, color = C.ink, width = 1.5, dash = null) { g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash || []); g.beginPath(); g.moveTo(X(x1), Y(y1)); g.lineTo(X(x2), Y(y2)); g.stroke(); g.setLineDash([]); }
    function point(x, y, color = C.hi, r = 5, lab = null, dx = 8, dy = -8) { g.fillStyle = color; g.beginPath(); g.arc(X(x), Y(y), r, 0, TAU); g.fill(); if (lab) text(lab, x, y, { color, dx, dy }); }
    function text(s, x, y, { color = C.ink, dx = 0, dy = 0, align = 'left', base = 'middle', font = FONT } = {}) { g.fillStyle = color; g.font = font; g.textAlign = align; g.textBaseline = base; g.fillText(s, X(x) + dx, Y(y) + dy); }
    function poly(pts, { fill = null, stroke = C.ink, width = 2, close = true } = {}) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1]))); if (close) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); } }
    function arc(x, y, r, a0, a1, { stroke = C.ink, fill = null, width = 2, ccw = false, sector = false } = {}) {
      // 데이터 좌표 반지름 r (x·y 등척 가정), 각도는 수학 방향(반시계)
      g.beginPath(); if (sector) g.moveTo(X(x), Y(y)); g.arc(X(x), Y(y), r * st.w / (st.xmax - st.xmin), -a0, -a1, !ccw); if (sector) g.closePath();
      if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
    }
    function hud(lines, { x = 12, y = 12 } = {}) {
      g.font = FONT; g.textAlign = 'left'; g.textBaseline = 'top';
      let yy = y;
      for (const l of lines) { const w = g.measureText(l.replace(/<\/?b>/g, '')).width + 14; g.fillStyle = C.hudBg || 'rgba(11,18,32,0.75)'; g.fillRect(x, yy, w, 22); g.fillStyle = C.hudInk || C.ink; g.fillText(l.replace(/<\/?b>/g, ''), x + 7, yy + 4); yy += 26; }
    }
    // 드래그 가능한 점: {x,y,onMove}
    cv.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(); const px = e.clientX - r.left, py = e.clientY - r.top;
      for (const p of st.points) { if (Math.hypot(X(p.x) - px, Y(p.y) - py) < 16) { st.drag = p; cv.setPointerCapture(e.pointerId); return; } }
    });
    cv.addEventListener('pointermove', e => {
      if (!st.drag) return; const r = cv.getBoundingClientRect();
      st.drag.onMove(iX(e.clientX - r.left), iY(e.clientY - r.top)); render();
    });
    cv.addEventListener('pointerup', () => { st.drag = null; }); cv.addEventListener('pointercancel', () => { st.drag = null; });
    const ro = new ResizeObserver(resize); ro.observe(container);
    let raf = 0;
    return {
      g, st, X, Y, grid, plot, line, point, text, poly, arc, hud, render, resize,
      setRange(xmin, xmax, ymin, ymax) { opts.xmin = xmin; opts.xmax = xmax; opts.ymin = ymin; opts.ymax = ymax; st.xmin = xmin; st.xmax = xmax; st.ymin = ymin; st.ymax = ymax; if (opts.square !== false) fitAspect(); },
      setDraw(fn) { st.draw = fn; render(); },
      setPoints(pts) { st.points = pts; },
      animate(fn) { cancelAnimationFrame(raf); let last = performance.now(); const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (fn(dt) !== false) render(); }; raf = requestAnimationFrame(loop); },
      dispose() { cancelAnimationFrame(raf); ro.disconnect(); cv.remove(); }
    };
  }
  VIZ.helpers.canvas2d = canvas2d; VIZ.helpers.C2 = C;
  // 수업판처럼 밝은 화면에서 쓸 때 색·글꼴을 바꾼다
  VIZ.helpers.theme2d = (colors, font) => { Object.assign(C, colors || {}); if (font) FONT = font; };

  /* ───── 11. 함수 그래프 ───── */
  function graph(ctx) {
    const K = canvas2d(ctx.container, { xmin: -6, xmax: 6, ymin: -5, ymax: 5 });
    const TYPES = {
      prop: { name: '정비례 y = ax', ctl: ['a'], f: p => x => p.a * x, info: p => [`y = ${fmt(p.a)}x`, `원점을 지나는 직선 · a${p.a > 0 ? ' > 0: 오른쪽 위로' : p.a < 0 ? ' < 0: 오른쪽 아래로' : ' = 0'}`, `x가 2배, 3배 → y도 2배, 3배`] },
      inv: { name: '반비례 y = a/x', ctl: ['a'], f: p => x => p.a / x, info: p => [`y = ${fmt(p.a)}/x`, `한 쌍의 매끄러운 곡선(쌍곡선) · 축에 닿지 않음`, `x가 2배 → y는 ½배 · xy = ${fmt(p.a)} (일정)`] },
      lin: { name: '일차함수 y = ax + b', ctl: ['a', 'b'], f: p => x => p.a * x + p.b, info: p => [`y = ${fmt(p.a)}x ${p.b >= 0 ? '+' : '−'} ${fmt(Math.abs(p.b))}`, `기울기 a = ${fmt(p.a)} (x가 1 늘면 y는 ${fmt(p.a)} 변함)`, `y절편 b = ${fmt(p.b)} · x절편 ${p.a ? fmt(-p.b / p.a) : '없음'}`] },
      quad: { name: '이차함수 y = a(x−p)² + q', ctl: ['a', 'p', 'q'], f: p => x => p.a * (x - p.p) ** 2 + p.q, info: p => [`y = ${fmt(p.a)}(x ${p.p >= 0 ? '−' : '+'} ${fmt(Math.abs(p.p))})² ${p.q >= 0 ? '+' : '−'} ${fmt(Math.abs(p.q))}`, `꼭짓점 (${fmt(p.p)}, ${fmt(p.q)}) · 축 x = ${fmt(p.p)}`, `a ${p.a > 0 ? '> 0 아래로 볼록' : '< 0 위로 볼록'} · |a| 클수록 폭이 좁음`, `일반형: y = ${fmt(p.a)}x² ${-2 * p.a * p.p >= 0 ? '+' : '−'} ${fmt(Math.abs(2 * p.a * p.p))}x ${p.a * p.p * p.p + p.q >= 0 ? '+' : '−'} ${fmt(Math.abs(p.a * p.p * p.p + p.q))}`] },
      quadgen: { name: '이차함수 y = ax² + bx + c', ctl: ['a', 'b', 'c'], f: p => x => p.a * x * x + p.b * x + p.c, info: p => { const D = p.b * p.b - 4 * p.a * p.c; const px = -p.b / (2 * p.a); return [`y = ${fmt(p.a)}x² ${p.b >= 0 ? '+' : '−'} ${fmt(Math.abs(p.b))}x ${p.c >= 0 ? '+' : '−'} ${fmt(Math.abs(p.c))}`, `꼭짓점 (−b/2a, …) = (${fmt(px)}, ${fmt(p.a * px * px + p.b * px + p.c)})`, `판별식 D = b² − 4ac = ${fmt(D)} → x축과 ${D > 0 ? '두 점' : D === 0 ? '한 점(접함)' : '만나지 않음'}`]; } },
      sys: { name: '연립일차방정식 (두 직선)', ctl: ['a', 'b', 'c', 'd'], f: null, info: p => { const det = p.a - p.c; return [`y = ${fmt(p.a)}x + ${fmt(p.b)}  ·  y = ${fmt(p.c)}x + ${fmt(p.d)}`, Math.abs(det) < 1e-9 ? (Math.abs(p.b - p.d) < 1e-9 ? '두 직선이 일치 → 해가 무수히 많다' : '평행 → 해가 없다') : `교점 (${fmt((p.d - p.b) / det)}, ${fmt(p.a * (p.d - p.b) / det + p.b)}) = 연립방정식의 해`]; } },
      exp: { name: '지수함수 y = aˣ', ctl: ['base'], f: p => x => Math.pow(p.base, x), info: p => [`y = ${fmt(p.base)}ˣ`, `점 (0, 1)을 항상 지남 · 점근선 y = 0`, p.base > 1 ? '밑 > 1: 증가' : '0 < 밑 < 1: 감소'] },
      log: { name: '로그함수 y = log_a x', ctl: ['base'], f: p => x => Math.log(x) / Math.log(p.base), info: p => [`y = log_${fmt(p.base)} x`, `점 (1, 0)을 항상 지남 · 점근선 x = 0 · y = ${fmt(p.base)}ˣ 와 y = x 대칭`] },
      sin: { name: '삼각함수 y = a sin(bx)', ctl: ['a', 'b'], f: p => x => p.a * Math.sin(p.b * x), info: p => [`y = ${fmt(p.a)} sin(${fmt(p.b)}x)`, `최댓값 ${fmt(Math.abs(p.a))} · 최솟값 ${fmt(-Math.abs(p.a))} · 주기 2π/|b| = ${fmt(TAU / Math.abs(p.b))}`] },
      tan: { name: '삼각함수 y = tan x', ctl: [], f: () => x => Math.tan(x), info: () => ['y = tan x', '주기 π · 점근선 x = π/2 + nπ'] },
      abs: { name: '절댓값 y = |x − p| + q', ctl: ['p', 'q'], f: p => x => Math.abs(x - p.p) + p.q, info: p => [`y = |x ${p.p >= 0 ? '−' : '+'} ${fmt(Math.abs(p.p))}| ${p.q >= 0 ? '+' : '−'} ${fmt(Math.abs(p.q))}`, `꺾이는 점 (${fmt(p.p)}, ${fmt(p.q)})`] },
      cubic: { name: '삼차함수 y = x³ − ax', ctl: ['a'], f: p => x => x ** 3 - p.a * x, info: p => [`y = x³ − ${fmt(p.a)}x`, `y' = 3x² − ${fmt(p.a)} → 극값 x = ±√(${fmt(p.a)}/3)${p.a > 0 ? ' = ±' + fmt(Math.sqrt(p.a / 3)) : ' (없음)'}`] },
      ineq: { name: '일차부등식 y > ax + b (영역)', ctl: ['a', 'b'], f: p => x => p.a * x + p.b, info: p => [`경계선 y = ${fmt(p.a)}x + ${fmt(p.b)} (점선: 포함 안 함)`, `y > ax + b 는 직선의 위쪽 영역`] }
    };
    const LAB = { a: 'a', b: 'b', c: 'c', d: 'd', p: 'p', q: 'q', base: '밑 a' };
    let trace = null;
    function draw(g) {
      const p = ctx.params; const t = TYPES[p.type];
      K.grid({ step: 1 });
      if (p.type === 'sys') {
        K.plot(x => p.a * x + p.b, C.a); K.plot(x => p.c * x + p.d, C.b);
        const det = p.a - p.c; if (Math.abs(det) > 1e-9) { const x = (p.d - p.b) / det; K.point(x, p.a * x + p.b, C.hi, 6, `(${fmt(x)}, ${fmt(p.a * x + p.b)})`); }
      } else if (p.type === 'ineq') {
        const f = t.f(p); g.save(); g.beginPath(); g.moveTo(0, K.Y(f(K.st.xmin))); g.lineTo(K.st.w, K.Y(f(K.st.xmax))); g.lineTo(K.st.w, 0); g.lineTo(0, 0); g.closePath(); g.fillStyle = 'rgba(37,99,235,0.18)'; g.fill(); g.restore();
        K.plot(f, C.a, { dash: [8, 6] });
      } else {
        const f = t.f(p); K.plot(f, C.a);
        if (p.type === 'log') { K.plot(x => Math.pow(p.base, x), C.dim, { width: 1.5, dash: [4, 4] }); K.plot(x => x, C.dim, { width: 1, dash: [2, 4] }); }
        if (p.type === 'quad' || p.type === 'quadgen') { const px = p.type === 'quad' ? p.p : -p.b / (2 * p.a); K.line(px, K.st.ymin, px, K.st.ymax, C.dim, 1, [4, 4]); K.point(px, f(px), C.hi, 6, `꼭짓점 (${fmt(px)}, ${fmt(f(px))})`); }
        if (p.type === 'lin') { K.point(0, p.b, C.hi, 5, `(0, ${fmt(p.b)})`); if (p.a) K.point(-p.b / p.a, 0, C.c, 5, `(${fmt(-p.b / p.a)}, 0)`, 8, 14); const x0 = 1; K.line(x0, f(x0), x0 + 1, f(x0), C.hi, 1.5, [3, 3]); K.line(x0 + 1, f(x0), x0 + 1, f(x0 + 1), C.hi, 1.5, [3, 3]); K.text('+1', x0 + 0.5, f(x0), { color: C.hi, dy: 14, align: 'center' }); K.text((p.a >= 0 ? '+' : '') + fmt(p.a), x0 + 1, f(x0) + p.a / 2, { color: C.hi, dx: 6 }); }
        if (p.type === 'exp') K.point(0, 1, C.hi, 5, '(0, 1)'); if (p.type === 'log') K.point(1, 0, C.hi, 5, '(1, 0)');
        if (p.type === 'abs') K.point(p.p, p.q, C.hi, 5);
        if (p.trace && trace !== null) { const y = f(trace); if (isFinite(y)) { K.line(trace, 0, trace, y, C.hi, 1, [3, 3]); K.line(0, y, trace, y, C.hi, 1, [3, 3]); K.point(trace, y, C.hi, 6, `x=${fmt(trace)}, y=${fmt(y)}`); } }
      }
      K.hud(t.info(p));
    }
    K.setPoints([{ get x() { return trace ?? 1; }, get y() { const t = TYPES[ctx.params.type]; return t.f ? t.f(ctx.params)(trace ?? 1) : 0; }, onMove(x) { trace = Math.round(x * 4) / 4; } }]);
    function update(p, key) {
      if (key === 'type' || key === null) {
        const ctl = [{ type: 'select', key: 'type', label: '함수', options: Object.entries(TYPES).map(([k, v]) => [k, v.name]) }];
        for (const k of TYPES[p.type].ctl) ctl.push({ type: 'range', key: k, label: LAB[k], min: k === 'base' ? 0.25 : -5, max: k === 'base' ? 4 : 5, step: k === 'base' ? 0.25 : 0.5, fmt: v => fmt(v) });
        if (TYPES[p.type].f && p.type !== 'ineq') ctl.push({ type: 'check', key: 'trace', label: '점 따라가기(드래그)' });
        ctx.controls(ctl);
        if (p.type === 'exp' || p.type === 'log') K.setRange(-4, 6, -3, 6); else if (p.type === 'sin' || p.type === 'tan') K.setRange(-7, 7, -3, 3); else K.setRange(-6, 6, -5, 5);
        if (p.trace) trace = 1;
      }
      if (key === 'trace') trace = p.trace ? 1 : null;
      if (p.type === 'inv' && p.a === 0) p.a = 1; if ((p.type === 'quad' || p.type === 'quadgen' || p.type === 'cubic') && p.a === 0) p.a = 1; if ((p.type === 'exp' || p.type === 'log') && Math.abs(p.base - 1) < 1e-9) p.base = 2;
      K.render();
    }
    K.setDraw(draw);
    return { update, dispose: () => K.dispose(), describe: p => TYPES[p.type].info(p).join(' / ') };
  }
  graph.defaults = { type: 'lin', a: 1, b: 1, c: -1, d: 3, p: 1, q: -2, base: 2, trace: false };
  graph.presets = { prop: { type: 'prop', a: 2 }, inv: { type: 'inv', a: 4 }, lin: { type: 'lin', a: 2, b: -1 }, quad: { type: 'quad', a: 1, p: 1, q: -2 }, quadgen: { type: 'quadgen', a: 1, b: -2, c: -3 }, sys: { type: 'sys', a: 1, b: 1, c: -1, d: 3 }, exp: { type: 'exp', base: 2 }, log: { type: 'log', base: 2 }, sin: { type: 'sin', a: 1, b: 1 }, tan: { type: 'tan' }, abs: { type: 'abs' }, cubic: { type: 'cubic', a: 3 }, ineq: { type: 'ineq', a: 1, b: -1 }, quad0: { type: 'quad', a: 1, p: 0, q: 0 } };
  VIZ.register('graph', graph);

  /* ───── 12. 삼각비 (직각삼각형 + 단위원) ───── */
  function trig(ctx) {
    const K = canvas2d(ctx.container, { xmin: -1.6, xmax: 3.2, ymin: -1.4, ymax: 1.4 });
    function draw(g) {
      const p = ctx.params; const th = p.deg * Math.PI / 180; const c = Math.cos(th), s = Math.sin(th);
      K.grid({ step: 0.5, labels: false, arrows: false });
      if (p.unit) {
        K.arc(0, 0, 1, 0, TAU, { stroke: C.dim, width: 1.5 });
        K.arc(0, 0, 0.25, 0, th, { stroke: C.hi, width: 2 });
        K.poly([[0, 0], [c, 0], [c, s]], { fill: 'rgba(37,99,235,0.18)', stroke: null });
        K.line(0, 0, c, s, C.ink, 2.5); K.line(c, 0, c, s, C.a, 3); K.line(0, 0, c, 0, C.b, 3);
        if (p.showTan && Math.abs(c) > 0.02) { K.line(1, -1.3, 1, 1.3, C.dim, 1, [4, 4]); const t = Math.tan(th); if (Math.abs(t) < 1.35) { K.line(1, 0, 1, t, C.c, 3); K.line(0, 0, 1, t, C.dim, 1, [3, 3]); K.point(1, t, C.c, 4, `tan θ = ${fmt(t, 3)}`, 8, 0); } }
        K.point(c, s, C.hi, 6, `(cos θ, sin θ) = (${fmt(c, 3)}, ${fmt(s, 3)})`, 10, -10);
        K.text('θ', 0.32 * Math.cos(th / 2), 0.32 * Math.sin(th / 2), { color: C.hi });
        K.text('sin θ', c, s / 2, { color: C.a, dx: 6 }); K.text('cos θ', c / 2, 0, { color: C.b, dy: 14, align: 'center' });
        K.text('반지름 1', -0.9, 0.95, { color: C.dim });
      } else {
        const b = 2.0, a = b * Math.tan(th); const h = Math.hypot(a, b);
        const A = [-1, -0.9], Bp = [-1 + b, -0.9], Cp = [-1 + b, -0.9 + a];
        K.poly([A, Bp, Cp], { fill: 'rgba(37,99,235,0.12)', stroke: C.ink, width: 2 });
        K.line(A[0], A[1], Bp[0], Bp[1], C.b, 3); K.line(Bp[0], Bp[1], Cp[0], Cp[1], C.a, 3); K.line(A[0], A[1], Cp[0], Cp[1], C.c, 3);
        K.poly([[Bp[0] - 0.12, Bp[1]], [Bp[0] - 0.12, Bp[1] + 0.12], [Bp[0], Bp[1] + 0.12]], { close: false, stroke: C.ink, width: 1.5 });
        K.arc(A[0], A[1], 0.35, 0, th, { stroke: C.hi, width: 2 }); K.text('θ', A[0] + 0.45 * Math.cos(th / 2), A[1] + 0.45 * Math.sin(th / 2), { color: C.hi });
        K.text('A', A[0], A[1], { dx: -14, dy: 8 }); K.text('B', Bp[0], Bp[1], { dx: 8, dy: 8 }); K.text('C', Cp[0], Cp[1], { dx: 8, dy: -8 });
        K.text(`밑변 AB = ${fmt(b, 2)}`, A[0] + b / 2, A[1], { color: C.b, dy: 16, align: 'center' });
        K.text(`높이 BC = ${fmt(a, 2)}`, Bp[0], Bp[1] + a / 2, { color: C.a, dx: 8 });
        K.text(`빗변 AC = ${fmt(h, 2)}`, A[0] + b / 2, A[1] + a / 2, { color: C.c, dx: -10, dy: -12, align: 'right' });
      }
      const special = { 30: ['1/2', '√3/2', '√3/3'], 45: ['√2/2', '√2/2', '1'], 60: ['√3/2', '1/2', '√3'] }[p.deg];
      K.hud([`θ = ${p.deg}°`, `sin θ = 높이/빗변 = ${fmt(s, 4)}${special ? ' = ' + special[0] : ''}`, `cos θ = 밑변/빗변 = ${fmt(c, 4)}${special ? ' = ' + special[1] : ''}`, `tan θ = 높이/밑변 = ${Math.abs(c) < 1e-9 ? '정의 안 됨' : fmt(s / c, 4)}${special ? ' = ' + special[2] : ''}`, `sin²θ + cos²θ = ${fmt(s * s + c * c, 4)}`], { x: K.st.w - 300, y: 12 });
    }
    K.setPoints([{ get x() { const p = ctx.params; return p.unit ? Math.cos(p.deg * Math.PI / 180) : -1 + 2; }, get y() { const p = ctx.params; return p.unit ? Math.sin(p.deg * Math.PI / 180) : -0.9 + 2 * Math.tan(p.deg * Math.PI / 180); }, onMove(x, y) { const p = ctx.params; let d = p.unit ? Math.atan2(y, x) * 180 / Math.PI : Math.atan2(y + 0.9, 2) * 180 / Math.PI; if (!p.unit) d = Math.max(1, Math.min(75, d)); if (p.unit && d < 0) d += 360; p.deg = Math.round(d); ctx.refreshControls(); } }]);
    K.setDraw(draw);
    return {
      controls: [{ type: 'seg', key: 'unit', options: [[false, '직각삼각형'], [true, '단위원']] }, { type: 'range', key: 'deg', label: 'θ', min: 0, max: 360, step: 1, fmt: v => v + '°' }, { type: 'check', key: 'showTan', label: 'tan 선분' }, { type: 'button', key: 's30', label: '30°', onClick: () => { ctx.params.deg = 30; ctx.refreshControls(); K.render(); } }, { type: 'button', key: 's45', label: '45°', onClick: () => { ctx.params.deg = 45; ctx.refreshControls(); K.render(); } }, { type: 'button', key: 's60', label: '60°', onClick: () => { ctx.params.deg = 60; ctx.refreshControls(); K.render(); } }],
      update: (p, key) => { if (key === 'unit' || key === null) { p.unit = p.unit === true || p.unit === 'true'; if (!p.unit) p.deg = Math.max(1, Math.min(75, p.deg)); ctx.refreshControls(); } K.render(); },
      dispose: () => K.dispose(), describe: p => `θ=${p.deg}°, ${p.unit ? '단위원' : '직각삼각형'}`
    };
  }
  trig.defaults = { unit: false, deg: 35, showTan: false };
  trig.presets = { tri: { unit: false, deg: 35 }, unit: { unit: true, deg: 40 }, unitTan: { unit: true, deg: 40, showTan: true }, s30: { unit: false, deg: 30 }, s45: { unit: false, deg: 45 }, s60: { unit: false, deg: 60 }, wide: { unit: true, deg: 150 } };
  VIZ.register('trig', trig);

  /* ───── 13. 원의 성질 ───── */
  function circle(ctx) {
    const K = canvas2d(ctx.container, { xmin: -3, xmax: 3, ymin: -2.2, ymax: 2.2 });
    const S = { A: 200, B: 320, P: 100, Q: 150, T: [2.6, 1.0], chord: 0.9, chordAng: 20 };
    const R = 1.5; const pt = deg => [R * Math.cos(deg * Math.PI / 180), R * Math.sin(deg * Math.PI / 180)];
    const angAt = (V, X1, X2) => { const a1 = Math.atan2(X1[1] - V[1], X1[0] - V[0]), a2 = Math.atan2(X2[1] - V[1], X2[0] - V[0]); let d = Math.abs(a1 - a2) * 180 / Math.PI; if (d > 180) d = 360 - d; return d; };
    function draw(g) {
      const p = ctx.params; K.grid({ step: 1, labels: false, arrows: false });
      K.arc(0, 0, R, 0, TAU, { stroke: C.ink, width: 2 }); K.point(0, 0, C.dim, 3, 'O', 6, 12);
      let lines = [];
      if (p.mode === 'inscribed') {
        const A = pt(S.A), B = pt(S.B), P = pt(S.P), Q = pt(S.Q);
        K.poly([A, B], { close: false, stroke: C.dim, width: 1.5 });
        // 호 AB (P 반대편) 강조
        K.arc(0, 0, R, S.A * Math.PI / 180, S.B * Math.PI / 180, { stroke: C.hi, width: 4 });
        K.poly([A, P, B], { close: false, stroke: C.a, width: 2.5 });
        if (p.second) K.poly([A, Q, B], { close: false, stroke: C.b, width: 2.5 });
        if (p.central) { K.poly([A, [0, 0], B], { close: false, stroke: C.c, width: 2.5 }); K.text(`∠AOB = ${fmt(angAt([0, 0], A, B), 1)}°`, 0, 0, { color: C.c, dx: 10, dy: -12 }); }
        K.point(A[0], A[1], C.hi, 5, 'A', -14, 10); K.point(B[0], B[1], C.hi, 5, 'B', 8, 10); K.point(P[0], P[1], C.a, 6, 'P', 6, -10); if (p.second) K.point(Q[0], Q[1], C.b, 6, 'Q', 6, -10);
        const apb = angAt(P, A, B), aob = angAt([0, 0], A, B);
        lines = [`∠APB = ${fmt(apb, 1)}° (원주각)`, `∠AOB = ${fmt(aob, 1)}° (중심각) = 2 × 원주각`, p.second ? `∠AQB = ${fmt(angAt(Q, A, B), 1)}° — 같은 호에 대한 원주각은 모두 같다` : 'P를 드래그해 보세요 (같은 호 위에서는 각이 변하지 않음)'];
        if (Math.abs(aob - 180) < 1) lines.push('AB가 지름 → 원주각은 90° (반원에 대한 원주각)');
      } else if (p.mode === 'tangent') {
        const T = S.T; const d = Math.hypot(T[0], T[1]);
        if (d > R + 0.05) {
          const ang = Math.atan2(T[1], T[0]); const off = Math.acos(R / d);
          const T1 = [R * Math.cos(ang + off), R * Math.sin(ang + off)], T2 = [R * Math.cos(ang - off), R * Math.sin(ang - off)];
          K.line(T[0], T[1], T1[0], T1[1], C.a, 2.5); K.line(T[0], T[1], T2[0], T2[1], C.b, 2.5);
          K.line(0, 0, T1[0], T1[1], C.dim, 1.5, [4, 4]); K.line(0, 0, T2[0], T2[1], C.dim, 1.5, [4, 4]); K.line(0, 0, T[0], T[1], C.dim, 1, [2, 4]);
          K.point(T1[0], T1[1], C.a, 5, 'A', 8, -8); K.point(T2[0], T2[1], C.b, 5, 'B', 8, 12); K.point(T[0], T[1], C.hi, 6, 'P', 10, 0);
          const len = Math.sqrt(d * d - R * R);
          lines = [`PA = PB = √(OP² − r²) = ${fmt(len, 3)} (접선의 길이는 같다)`, `OA ⊥ PA, OB ⊥ PB (접선 ⊥ 반지름)`, `OP = ${fmt(d, 3)}, r = ${R}`];
        } else lines = ['P를 원 밖으로 옮기세요'];
      } else {
        // 현의 수직이등분선
        const a = S.chordAng * Math.PI / 180; const dist = S.chord; const nx = Math.cos(a), ny = Math.sin(a); const half = Math.sqrt(Math.max(0, R * R - dist * dist));
        const M = [dist * nx, dist * ny]; const A = [M[0] - half * ny, M[1] + half * nx], B = [M[0] + half * ny, M[1] - half * nx];
        K.line(A[0], A[1], B[0], B[1], C.a, 3); K.line(0, 0, M[0], M[1], C.c, 2); K.line(-R * 1.3 * nx, -R * 1.3 * ny, R * 1.3 * nx, R * 1.3 * ny, C.dim, 1, [4, 4]);
        K.line(0, 0, A[0], A[1], C.dim, 1.5, [3, 3]); K.line(0, 0, B[0], B[1], C.dim, 1.5, [3, 3]);
        K.point(A[0], A[1], C.hi, 5, 'A', -14, -6); K.point(B[0], B[1], C.hi, 5, 'B', 8, 8); K.point(M[0], M[1], C.c, 5, 'M', 8, -8);
        lines = [`AM = BM = ${fmt(half, 3)} (중심에서 현에 내린 수선은 현을 이등분)`, `OM = ${fmt(dist, 3)}, OA = r = ${R} → AM = √(r² − OM²)`, `현의 길이 AB = ${fmt(2 * half, 3)} — 중심에 가까울수록(OM 작을수록) 길다`];
      }
      K.hud(lines, { x: 12, y: 12 });
    }
    function pts() {
      const p = ctx.params;
      if (p.mode === 'inscribed') return [
        { get x() { return pt(S.P)[0]; }, get y() { return pt(S.P)[1]; }, onMove(x, y) { S.P = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; } },
        { get x() { return pt(S.A)[0]; }, get y() { return pt(S.A)[1]; }, onMove(x, y) { S.A = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; } },
        { get x() { return pt(S.B)[0]; }, get y() { return pt(S.B)[1]; }, onMove(x, y) { S.B = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; } },
        { get x() { return pt(S.Q)[0]; }, get y() { return pt(S.Q)[1]; }, onMove(x, y) { S.Q = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360; } }];
      if (p.mode === 'tangent') return [{ get x() { return S.T[0]; }, get y() { return S.T[1]; }, onMove(x, y) { S.T = [x, y]; } }];
      return [{ get x() { const a = S.chordAng * Math.PI / 180; return S.chord * Math.cos(a); }, get y() { const a = S.chordAng * Math.PI / 180; return S.chord * Math.sin(a); }, onMove(x, y) { S.chord = Math.min(R - 0.05, Math.hypot(x, y)); S.chordAng = Math.atan2(y, x) * 180 / Math.PI; } }];
    }
    K.setDraw(draw);
    return {
      controls: [{ type: 'seg', key: 'mode', options: [['inscribed', '원주각'], ['tangent', '접선'], ['chord', '현']] }, { type: 'check', key: 'central', label: '중심각 표시' }, { type: 'check', key: 'second', label: '점 Q 추가' }, { type: 'button', key: 'diam', label: 'AB를 지름으로', onClick: () => { S.A = 180; S.B = 0; K.render(); } }],
      update: p => { K.setPoints(pts()); K.render(); }, dispose: () => K.dispose(),
      describe: p => ({ inscribed: '원주각과 중심각', tangent: '원의 접선', chord: '현의 수직이등분선' })[p.mode]
    };
  }
  circle.defaults = { mode: 'inscribed', central: true, second: false };
  circle.presets = { inscribed: { mode: 'inscribed' }, same: { mode: 'inscribed', second: true, central: false }, tangent: { mode: 'tangent' }, chord: { mode: 'chord' } };
  VIZ.register('circle', circle);

  /* ───── 14. 작도 ───── */
  function construct(ctx) {
    const K = canvas2d(ctx.container, { xmin: -4, xmax: 4, ymin: -2.5, ymax: 2.5 });
    const A = [-1.5, -0.6], B = [1.5, -0.6], r1 = 2.0;
    const STEPS = {
      perp: { name: '선분의 수직이등분선', steps: [
        { d: '선분 AB를 그린다.', f: () => { K.line(...A, ...B, C.ink, 2.5); K.point(...A, C.hi, 5, 'A', -14, 10); K.point(...B, C.hi, 5, 'B', 8, 10); } },
        { d: 'A를 중심으로, AB의 절반보다 긴 반지름의 원(호)을 그린다.', f: () => K.arc(...A, r1, 0, TAU, { stroke: C.a, width: 1.5 }) },
        { d: '같은 반지름으로 B를 중심으로 하는 원을 그린다. (반지름이 같아야 한다!)', f: () => K.arc(...B, r1, 0, TAU, { stroke: C.b, width: 1.5 }) },
        { d: '두 원의 교점 P, Q를 잇는다 → 이 직선이 AB의 수직이등분선.', f: () => { const h = Math.sqrt(r1 * r1 - 2.25); K.line(0, -0.6 + h * 1.3, 0, -0.6 - h * 1.3, C.hi, 2.5); K.point(0, -0.6 + h, C.c, 5, 'P', 8, -8); K.point(0, -0.6 - h, C.c, 5, 'Q', 8, 12); K.point(0, -0.6, C.ink, 4, 'M', 8, 12); } },
        { d: '이유: PA = PB, QA = QB (모두 같은 반지름) → P, Q는 A, B에서 같은 거리 → 수직이등분선 위의 점.', f: () => { const h = Math.sqrt(r1 * r1 - 2.25); K.poly([A, [0, -0.6 + h], B, [0, -0.6 - h]], { stroke: C.dim, width: 1.5, fill: 'rgba(245,158,11,0.10)' }); } }
      ] },
      bisect: { name: '각의 이등분선', steps: [
        { d: '각 ∠XOY를 그린다.', f: () => { K.line(-2.5, -1.5, 2.5, -1.5, C.ink, 2.5); K.line(-2.5, -1.5, 2.5 * Math.cos(0.9) - 2.5, 5 * Math.sin(0.9) - 1.5, C.ink, 2.5); K.point(-2.5, -1.5, C.hi, 5, 'O', -14, 10); K.text('X', 2.3, -1.5, { dy: 16 }); K.text('Y', 2.5 * Math.cos(0.9) - 2.5, 5 * Math.sin(0.9) - 1.5, { dx: 8 }); } },
        { d: 'O를 중심으로 원을 그려 두 변과 만나는 점 P, Q를 잡는다. (OP = OQ)', f: () => { K.arc(-2.5, -1.5, 1.8, 0, TAU, { stroke: C.a, width: 1.5 }); K.point(-2.5 + 1.8, -1.5, C.c, 5, 'P', 4, 12); K.point(-2.5 + 1.8 * Math.cos(0.9), -1.5 + 1.8 * Math.sin(0.9), C.c, 5, 'Q', 6, -8); } },
        { d: 'P, Q를 중심으로 같은 반지름의 원을 그려 교점 R를 잡는다.', f: () => { const P = [-2.5 + 1.8, -1.5], Q = [-2.5 + 1.8 * Math.cos(0.9), -1.5 + 1.8 * Math.sin(0.9)]; K.arc(...P, 1.5, 0, TAU, { stroke: C.b, width: 1.2 }); K.arc(...Q, 1.5, 0, TAU, { stroke: C.b, width: 1.2 }); } },
        { d: 'O와 R를 잇는 반직선이 각의 이등분선. (△OPR ≡ △OQR, SSS 합동)', f: () => { const a = 0.45; K.line(-2.5, -1.5, -2.5 + 4.5 * Math.cos(a), -1.5 + 4.5 * Math.sin(a), C.hi, 2.5); const P = [-2.5 + 1.8, -1.5], Q = [-2.5 + 1.8 * Math.cos(0.9), -1.5 + 1.8 * Math.sin(0.9)]; const mid = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2]; const dm = Math.hypot(mid[0] + 2.5, mid[1] + 1.5); const R = [-2.5 + (dm + Math.sqrt(1.5 * 1.5 - Math.hypot(P[0] - mid[0], P[1] - mid[1]) ** 2)) * Math.cos(a), -1.5 + (dm + Math.sqrt(1.5 * 1.5 - Math.hypot(P[0] - mid[0], P[1] - mid[1]) ** 2)) * Math.sin(a)]; K.point(...R, C.hi, 5, 'R', 8, -8); } }
      ] },
      equi: { name: '정삼각형 (한 변이 주어졌을 때)', steps: [
        { d: '선분 AB를 그린다.', f: () => { K.line(...A, ...B, C.ink, 2.5); K.point(...A, C.hi, 5, 'A', -14, 10); K.point(...B, C.hi, 5, 'B', 8, 10); } },
        { d: 'A를 중심으로 반지름 AB인 원을 그린다.', f: () => K.arc(...A, 3, 0, TAU, { stroke: C.a, width: 1.5 }) },
        { d: 'B를 중심으로 반지름 AB인 원을 그린다.', f: () => K.arc(...B, 3, 0, TAU, { stroke: C.b, width: 1.5 }) },
        { d: '교점 C와 A, B를 잇는다 → AB = BC = CA인 정삼각형.', f: () => { const Cc = [0, -0.6 + 3 * Math.sqrt(3) / 2]; K.poly([A, B, Cc], { stroke: C.hi, width: 2.5, fill: 'rgba(245,158,11,0.12)' }); K.point(...Cc, C.hi, 5, 'C', 8, -8); } }
      ] },
      copyAngle: { name: '크기가 같은 각 옮기기', steps: [
        { d: '각 ∠XOY와, 옮길 곳의 반직선 O′X′를 준비한다.', f: () => { K.line(-3.5, -1.2, -1.2, -1.2, C.ink, 2.5); K.line(-3.5, -1.2, -3.5 + 2.3 * Math.cos(0.8), -1.2 + 2.3 * Math.sin(0.8), C.ink, 2.5); K.point(-3.5, -1.2, C.hi, 4, 'O', -12, 10); K.line(0.5, -1.2, 3.5, -1.2, C.ink, 2.5); K.point(0.5, -1.2, C.hi, 4, "O′", -12, 10); } },
        { d: 'O 중심의 원을 그려 P, Q를 잡고, 같은 반지름으로 O′ 중심의 원을 그려 P′를 잡는다.', f: () => { K.arc(-3.5, -1.2, 1.4, 0, TAU, { stroke: C.a, width: 1.2 }); K.arc(0.5, -1.2, 1.4, 0, TAU, { stroke: C.a, width: 1.2 }); K.point(-2.1, -1.2, C.c, 4, 'P', 4, 12); K.point(-3.5 + 1.4 * Math.cos(0.8), -1.2 + 1.4 * Math.sin(0.8), C.c, 4, 'Q', 6, -8); K.point(1.9, -1.2, C.c, 4, "P′", 4, 12); } },
        { d: 'PQ의 길이를 컴퍼스로 재어, P′ 중심 반지름 PQ인 원을 그려 Q′를 잡는다.', f: () => { const pq = Math.hypot(1.4 - 1.4 * Math.cos(0.8), 1.4 * Math.sin(0.8)); K.arc(1.9, -1.2, pq, 0, TAU, { stroke: C.b, width: 1.2 }); K.point(0.5 + 1.4 * Math.cos(0.8), -1.2 + 1.4 * Math.sin(0.8), C.c, 4, "Q′", 6, -8); } },
        { d: 'O′Q′를 그으면 ∠X′O′Y′ = ∠XOY. (△OPQ ≡ △O′P′Q′, SSS)', f: () => { K.line(0.5, -1.2, 0.5 + 2.3 * Math.cos(0.8), -1.2 + 2.3 * Math.sin(0.8), C.hi, 2.5); } }
      ] }
    };
    function draw(g) {
      const p = ctx.params; const S = STEPS[p.kind]; K.grid({ step: 1, labels: false, arrows: false });
      for (let i = 0; i <= Math.min(p.step, S.steps.length - 1); i++) S.steps[i].f();
      K.hud([`${S.name} — ${p.step + 1}/${S.steps.length}`, S.steps[Math.min(p.step, S.steps.length - 1)].d]);
    }
    K.setDraw(draw);
    let timer = null;
    function ctl() {
      return [{ type: 'select', key: 'kind', label: '작도', options: Object.entries(STEPS).map(([k, v]) => [k, v.name]) },
      { type: 'button', key: 'prev', label: '◀ 이전', onClick: () => { ctx.params.step = Math.max(0, ctx.params.step - 1); K.render(); } },
      { type: 'button', key: 'next', label: '다음 ▶', primary: true, onClick: () => { ctx.params.step = Math.min(STEPS[ctx.params.kind].steps.length - 1, ctx.params.step + 1); K.render(); } },
      { type: 'button', key: 'auto', label: '자동 재생', onClick: () => { clearInterval(timer); ctx.params.step = 0; K.render(); timer = setInterval(() => { if (ctx.params.step >= STEPS[ctx.params.kind].steps.length - 1) { clearInterval(timer); return; } ctx.params.step++; K.render(); }, 1400); } }];
    }
    return { controls: ctl(), update: (p, key) => { if (key === 'kind') p.step = 0; K.render(); }, dispose: () => { clearInterval(timer); K.dispose(); }, describe: p => `${STEPS[p.kind].name} 작도 ${p.step + 1}단계` };
  }
  construct.defaults = { kind: 'perp', step: 0 };
  construct.presets = { perp: { kind: 'perp' }, bisect: { kind: 'bisect' }, equi: { kind: 'equi' }, copyAngle: { kind: 'copyAngle' } };
  VIZ.register('construct', construct);

  /* ───── 15. 통계 ───── */
  function stats(ctx) {
    const K = canvas2d(ctx.container, { xmin: 0, xmax: 10, ymin: 0, ymax: 10, square: false });
    const DATA = {
      height: { name: '학생 20명 키(cm)', v: [152, 158, 161, 163, 165, 165, 167, 168, 168, 170, 171, 172, 173, 174, 175, 177, 178, 181, 184, 190] },
      score: { name: '수학 점수 25명', v: [42, 55, 58, 61, 63, 66, 68, 70, 72, 73, 75, 75, 76, 78, 80, 81, 82, 84, 85, 88, 90, 91, 94, 97, 100] },
      sleep: { name: '수면 시간 15명', v: [5, 5.5, 6, 6, 6.5, 6.5, 7, 7, 7, 7.5, 7.5, 8, 8, 8.5, 9] },
      skew: { name: '치우친 자료 (용돈, 만원)', v: [2, 2, 3, 3, 3, 3, 4, 4, 4, 5, 5, 6, 7, 8, 12, 20] }
    };
    const SCATTER = { pos: { name: '양의 상관관계 (공부시간·점수)', pts: [[1, 45], [1.5, 52], [2, 55], [2.5, 62], [3, 58], [3, 66], [3.5, 70], [4, 72], [4.5, 78], [5, 75], [5.5, 84], [6, 88], [6.5, 86], [7, 92], [7.5, 95]] }, neg: { name: '음의 상관관계 (게임시간·점수)', pts: [[0.5, 92], [1, 88], [1.5, 90], [2, 80], [2.5, 76], [3, 78], [3.5, 70], [4, 65], [4.5, 68], [5, 58], [5.5, 55], [6, 50], [6.5, 46], [7, 40]] }, none: { name: '상관관계 없음 (신발 크기·점수)', pts: [[230, 70], [235, 88], [240, 55], [240, 92], [245, 63], [250, 78], [250, 45], [255, 84], [260, 60], [260, 95], [265, 72], [270, 50], [275, 81], [280, 66]] } };
    const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
    const median = a => { const s = [...a].sort((x, y) => x - y); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const mode = a => { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); const mx = Math.max(...Object.values(c)); const ms = Object.keys(c).filter(k => c[k] === mx); return ms.length === a.length ? '없음' : ms.join(', '); };
    function draw(g) {
      const p = ctx.params; const W = K.st.w, Hh = K.st.h; const L = 56, Rr = 20, Tt = 28, Bb = 40;
      if (p.mode === 'scatter') {
        const d = SCATTER[p.sc]; const xs = d.pts.map(q => q[0]), ys = d.pts.map(q => q[1]);
        const xmin = Math.min(...xs), xmax = Math.max(...xs), ymin = Math.min(...ys) - 5, ymax = Math.max(...ys) + 5;
        const X = x => L + (x - xmin) / (xmax - xmin) * (W - L - Rr), Y = y => Hh - Bb - (y - ymin) / (ymax - ymin) * (Hh - Tt - Bb);
        g.strokeStyle = C.axis; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, Tt); g.lineTo(L, Hh - Bb); g.lineTo(W - Rr, Hh - Bb); g.stroke();
        const mx = mean(xs), my = mean(ys); let sxy = 0, sxx = 0, syy = 0; d.pts.forEach(([x, y]) => { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; });
        const r = sxy / Math.sqrt(sxx * syy); const b = sxy / sxx, a = my - b * mx;
        if (p.fit) { g.strokeStyle = C.hi; g.lineWidth = 2; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(X(xmin), Y(a + b * xmin)); g.lineTo(X(xmax), Y(a + b * xmax)); g.stroke(); g.setLineDash([]); }
        d.pts.forEach(([x, y]) => { g.fillStyle = C.a; g.beginPath(); g.arc(X(x), Y(y), 5, 0, TAU); g.fill(); });
        g.fillStyle = C.dim; g.font = FONT; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(d.name.split('(')[1].replace(')', '').split('·')[0], (L + W - Rr) / 2, Hh - Bb + 8);
        K.hud([d.name, `상관계수 r = ${fmt(r, 3)} → ${r > 0.6 ? '강한 양의 상관관계' : r > 0.2 ? '약한 양의 상관관계' : r < -0.6 ? '강한 음의 상관관계' : r < -0.2 ? '약한 음의 상관관계' : '상관관계가 거의 없음'}`, `점들이 ${Math.abs(r) > 0.6 ? '한 직선 가까이 모여 있다' : '흩어져 있다'}`], { x: L + 10, y: Tt + 4 });
        return;
      }
      const d = DATA[p.data]; const v = d.v; const w = p.width; const lo = Math.floor(Math.min(...v) / w) * w; const hi = Math.floor(Math.max(...v) / w) * w + w;
      const bins = []; for (let s = lo; s < hi; s += w) bins.push({ s, e: s + w, n: v.filter(x => x >= s && x < s + w).length });
      const nmax = Math.max(...bins.map(b => b.n)); const N = v.length;
      const X = x => L + (x - lo) / (hi - lo) * (W - L - Rr); const Y = n => Hh - Bb - n / (nmax + 1) * (Hh - Tt - Bb);
      g.strokeStyle = C.axis; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, Tt); g.lineTo(L, Hh - Bb); g.lineTo(W - Rr, Hh - Bb); g.stroke();
      g.font = FONT; g.fillStyle = C.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      for (let n = 0; n <= nmax + 1; n++) { g.fillText(p.rel ? fmt(n / N, 2) : n, L - 6, Y(n)); g.strokeStyle = C.grid; g.beginPath(); g.moveTo(L, Y(n)); g.lineTo(W - Rr, Y(n)); g.stroke(); }
      g.textAlign = 'center'; g.textBaseline = 'top';
      bins.forEach((b, i) => {
        g.fillStyle = i % 2 ? 'rgba(96,165,250,0.75)' : 'rgba(37,99,235,0.75)'; g.fillRect(X(b.s) + 1, Y(b.n), X(b.e) - X(b.s) - 2, Hh - Bb - Y(b.n));
        g.fillStyle = C.dim; g.fillText(fmt(b.s), X(b.s), Hh - Bb + 6); g.fillStyle = C.ink; if (b.n) g.fillText(p.rel ? fmt(b.n / N, 2) : b.n, (X(b.s) + X(b.e)) / 2, Y(b.n) - 16);
      });
      g.fillStyle = C.dim; g.fillText(fmt(hi), X(hi), Hh - Bb + 6);
      if (p.polygon) { g.strokeStyle = C.hi; g.lineWidth = 2; g.beginPath(); g.moveTo(X(lo - w / 2), Y(0)); bins.forEach(b => g.lineTo((X(b.s) + X(b.e)) / 2, Y(b.n))); g.lineTo(X(hi + w / 2), Y(0)); g.stroke(); bins.forEach(b => { g.fillStyle = C.hi; g.beginPath(); g.arc((X(b.s) + X(b.e)) / 2, Y(b.n), 4, 0, TAU); g.fill(); }); }
      const m = mean(v); const varc = v.reduce((s, x) => s + (x - m) ** 2, 0) / N; const sd = Math.sqrt(varc);
      if (p.showMean) { g.strokeStyle = C.c; g.lineWidth = 2; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(X(m), Tt); g.lineTo(X(m), Hh - Bb); g.stroke(); g.setLineDash([]); g.fillStyle = C.c; g.textAlign = 'left'; g.fillText(`평균 ${fmt(m, 1)}`, X(m) + 4, Tt); g.strokeStyle = C.c; g.lineWidth = 3; g.beginPath(); g.moveTo(X(m - sd), Tt + 24); g.lineTo(X(m + sd), Tt + 24); g.stroke(); g.fillText(`±표준편차 ${fmt(sd, 1)}`, X(m + sd) + 4, Tt + 18); }
      K.hud([`${d.name} · 계급의 크기 ${w} · 계급 ${bins.length}개`, `평균 ${fmt(m, 2)} · 중앙값 ${fmt(median(v), 1)} · 최빈값 ${mode(v)}`, `분산 ${fmt(varc, 2)} · 표준편차 ${fmt(sd, 2)}`, p.rel ? `상대도수 합 = ${fmt(bins.reduce((s, b) => s + b.n / N, 0), 2)}` : `도수의 총합 = ${N}`], { x: W - 330, y: Tt + 4 });
    }
    K.setDraw(draw);
    return {
      controls: [{ type: 'seg', key: 'mode', options: [['hist', '히스토그램'], ['scatter', '산점도']] }, { type: 'select', key: 'data', label: '자료', options: Object.entries(DATA).map(([k, v]) => [k, v.name]) }, { type: 'range', key: 'width', label: '계급의 크기', min: 1, max: 20, step: 1 }, { type: 'check', key: 'rel', label: '상대도수' }, { type: 'check', key: 'polygon', label: '도수분포다각형' }, { type: 'check', key: 'showMean', label: '평균·표준편차' }, { type: 'select', key: 'sc', label: '산점도', options: Object.entries(SCATTER).map(([k, v]) => [k, v.name]) }, { type: 'check', key: 'fit', label: '추세선' }],
      update: (p, key) => { if (key === 'data' || key === null) { p.width = { height: 5, score: 10, sleep: 1, skew: 2 }[p.data] ?? p.width; ctx.refreshControls(); } K.render(); },
      dispose: () => K.dispose(), describe: p => p.mode === 'scatter' ? SCATTER[p.sc].name : `${DATA[p.data].name} 히스토그램, 계급 크기 ${p.width}`
    };
  }
  stats.defaults = { mode: 'hist', data: 'height', width: 5, rel: false, polygon: false, showMean: false, sc: 'pos', fit: true };
  stats.presets = { hist: { mode: 'hist' }, rel: { mode: 'hist', rel: true, polygon: true }, spread: { mode: 'hist', data: 'score', showMean: true }, scatter: { mode: 'scatter' }, neg: { mode: 'scatter', sc: 'neg' } };
  VIZ.register('stats', stats);

  /* ───── 16. 확률 시뮬레이션 ───── */
  function prob(ctx) {
    const K = canvas2d(ctx.container, { xmin: 0, xmax: 10, ymin: 0, ymax: 10, square: false });
    let counts = [], total = 0, running = false, history = [];
    const EXP = {
      die: { name: '주사위 1개', faces: ['1', '2', '3', '4', '5', '6'], p: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6], roll: () => Math.floor(Math.random() * 6), target: 0, tname: '1이 나올 확률' },
      coin: { name: '동전 1개', faces: ['앞', '뒤'], p: [0.5, 0.5], roll: () => Math.random() < 0.5 ? 0 : 1, target: 0, tname: '앞면이 나올 확률' },
      coin2: { name: '동전 2개 (앞면 개수)', faces: ['0개', '1개', '2개'], p: [0.25, 0.5, 0.25], roll: () => (Math.random() < 0.5) + (Math.random() < 0.5), target: 1, tname: '앞면이 1개일 확률' },
      dice2: { name: '주사위 2개의 합', faces: ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], p: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(x => x / 36), roll: () => Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6), target: 5, tname: '합이 7일 확률' }
    };
    function reset() { counts = EXP[ctx.params.exp].faces.map(() => 0); total = 0; history = []; }
    function run(n) { const e = EXP[ctx.params.exp]; for (let i = 0; i < n; i++) { counts[e.roll()]++; total++; if (total % Math.max(1, Math.floor(n / 200)) === 0) history.push(counts[e.target] / total); } K.render(); }
    function draw(g) {
      const e = EXP[ctx.params.exp]; const W = K.st.w, Hh = K.st.h; const L = 46, Tt = 30, Bb = 36; const half = W * 0.55;
      const pmax = Math.max(...e.p) * 1.6;
      const bw = (half - L - 10) / e.faces.length; const Y = v => Hh - Bb - v / pmax * (Hh - Tt - Bb);
      g.strokeStyle = C.axis; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, Tt); g.lineTo(L, Hh - Bb); g.lineTo(half, Hh - Bb); g.stroke();
      g.font = FONT; g.textAlign = 'center'; g.textBaseline = 'top';
      e.faces.forEach((f, i) => {
        const x = L + i * bw; const rel = total ? counts[i] / total : 0;
        g.fillStyle = 'rgba(37,99,235,0.75)'; g.fillRect(x + 4, Y(rel), bw * 0.55, Hh - Bb - Y(rel));
        g.fillStyle = 'rgba(245,158,11,0.55)'; g.fillRect(x + 4 + bw * 0.55, Y(e.p[i]), bw * 0.35, Hh - Bb - Y(e.p[i]));
        g.fillStyle = C.dim; g.fillText(f, x + bw / 2, Hh - Bb + 6); g.fillStyle = C.ink; if (total) g.fillText(fmt(rel, 3), x + bw * 0.32, Y(rel) - 16);
      });
      g.fillStyle = C.a; g.textAlign = 'left'; g.fillText('■ 상대도수(실험)', L, 6); g.fillStyle = C.hi; g.fillText('■ 수학적 확률', L + 130, 6);
      // 오른쪽: 수렴 그래프
      const x0 = half + 40, x1 = W - 16, y0 = Tt + 10, y1 = Hh - Bb;
      g.strokeStyle = C.axis; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0, y1); g.lineTo(x1, y1); g.stroke();
      const pt = e.p[e.target]; const ymax = Math.min(1, pt * 3);
      const Yc = v => y1 - v / ymax * (y1 - y0);
      g.strokeStyle = C.hi; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(x0, Yc(pt)); g.lineTo(x1, Yc(pt)); g.stroke(); g.setLineDash([]);
      g.fillStyle = C.hi; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(`${e.tname} = ${fmt(pt, 4)}`, x1, Yc(pt) - 2);
      if (history.length > 1) { g.strokeStyle = C.a; g.lineWidth = 2; g.beginPath(); history.forEach((v, i) => { const x = x0 + (i / (history.length - 1)) * (x1 - x0); i ? g.lineTo(x, Yc(v)) : g.moveTo(x, Yc(v)); }); g.stroke(); }
      g.fillStyle = C.dim; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('시행 횟수 →', (x0 + x1) / 2, y1 + 6);
      K.hud([`${e.name} · 시행 ${total}회`, total ? `${e.tname}: 상대도수 ${fmt(counts[e.target] / total, 4)} vs 확률 ${fmt(pt, 4)}` : '버튼을 눌러 시행하세요', '시행을 많이 할수록 상대도수 → 수학적 확률 (큰 수의 법칙)'], { x: half + 44, y: y0 - 2 });
    }
    K.setDraw(draw);
    K.animate(dt => { if (!running) return false; run(20); if (total >= 3000) running = false; return true; });
    return {
      controls: [{ type: 'select', key: 'exp', label: '실험', options: Object.entries(EXP).map(([k, v]) => [k, v.name]) }, { type: 'button', key: 'r1', label: '1회', onClick: () => run(1) }, { type: 'button', key: 'r10', label: '10회', onClick: () => run(10) }, { type: 'button', key: 'r100', label: '100회', onClick: () => run(100) }, { type: 'button', key: 'r1000', label: '1000회', primary: true, onClick: () => run(1000) }, { type: 'button', key: 'auto', label: '자동 시행', onClick: () => { running = !running; } }, { type: 'button', key: 'reset', label: '초기화', onClick: () => { reset(); K.render(); } }],
      update: (p, key) => { reset(); K.render(); }, dispose: () => K.dispose(), describe: p => `${EXP[p.exp].name} 시뮬레이션, ${total}회 시행`
    };
  }
  prob.defaults = { exp: 'die' };
  prob.presets = { die: { exp: 'die' }, coin: { exp: 'coin' }, coin2: { exp: 'coin2' }, dice2: { exp: 'dice2' } };
  VIZ.register('prob', prob);

  /* ───── 17. 부채꼴 ───── */
  function sector(ctx) {
    const K = canvas2d(ctx.container, { xmin: -3, xmax: 3, ymin: -2.2, ymax: 2.2 });
    function draw(g) {
      const p = ctx.params; const r = p.r * 0.5, a = p.deg * Math.PI / 180;
      K.grid({ step: 0.5, labels: false, arrows: false });
      K.arc(0, 0, r, 0, TAU, { stroke: C.dim, width: 1.5 });
      K.arc(0, 0, r, 0, a, { stroke: null, fill: 'rgba(37,99,235,0.25)', sector: true });
      K.arc(0, 0, r, 0, a, { stroke: C.a, width: 4 });
      K.line(0, 0, r, 0, C.ink, 2); K.line(0, 0, r * Math.cos(a), r * Math.sin(a), C.ink, 2);
      K.arc(0, 0, 0.3, 0, a, { stroke: C.hi, width: 2 }); K.text(`${p.deg}°`, 0.45 * Math.cos(a / 2), 0.45 * Math.sin(a / 2), { color: C.hi });
      K.text(`r = ${p.r}`, r / 2, 0, { dy: 14, align: 'center' }); K.point(0, 0, C.ink, 3, 'O', -12, 10);
      const l = TAU * p.r * p.deg / 360, S = Math.PI * p.r * p.r * p.deg / 360;
      K.text('호 l', r * 1.08 * Math.cos(a / 2), r * 1.08 * Math.sin(a / 2), { color: C.a });
      K.hud([`반지름 r = ${p.r}, 중심각 ${p.deg}°`, `호의 길이 l = 2πr × ${p.deg}/360 = ${fmt(l, 3)}  (${fmt(2 * p.r * p.deg / 360, 3)}π)`, `넓이 S = πr² × ${p.deg}/360 = ${fmt(S, 3)}  (${fmt(p.r * p.r * p.deg / 360, 3)}π)`, `S = ½ r l = ½ × ${p.r} × ${fmt(l, 3)} = ${fmt(0.5 * p.r * l, 3)} ✓`, `원 전체의 ${fmt(p.deg / 360 * 100, 1)}%`]);
    }
    K.setDraw(draw);
    return { controls: [{ type: 'range', key: 'r', label: '반지름 r', min: 1, max: 4, step: 0.5, fmt: v => fmt(v, 1) }, { type: 'range', key: 'deg', label: '중심각', min: 0, max: 360, step: 5, fmt: v => v + '°' }], update: () => K.render(), dispose: () => K.dispose(), describe: p => `반지름 ${p.r}, 중심각 ${p.deg}° 부채꼴` };
  }
  sector.defaults = { r: 3, deg: 120 };
  sector.presets = { s120: { deg: 120 }, s90: { deg: 90 }, s60: { deg: 60 }, half: { deg: 180 } };
  VIZ.register('sector', sector);

  /* ───── 18. 다각형 (내각의 합·대각선) ───── */
  function polygon(ctx) {
    const K = canvas2d(ctx.container, { xmin: -3, xmax: 3, ymin: -2.2, ymax: 2.2 });
    function draw(g) {
      const p = ctx.params; const n = Math.round(p.n); const r = 1.7;
      K.grid({ step: 1, labels: false, arrows: false });
      const P = []; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + TAU * i / n; P.push([r * Math.cos(a), r * Math.sin(a)]); }
      if (p.mode === 'tri') { for (let i = 2; i < n - 1; i++) K.line(...P[0], ...P[i], C.hi, 1.5, [5, 4]); for (let i = 1; i < n - 1; i++) K.poly([P[0], P[i], P[i + 1]], { stroke: null, fill: i % 2 ? 'rgba(37,99,235,0.18)' : 'rgba(96,165,250,0.18)' }); }
      if (p.mode === 'diag') { for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) K.line(...P[i], ...P[j], i === 0 ? C.hi : C.dim, i === 0 ? 2 : 1); }
      if (p.mode === 'ext') { for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; const dx = b[0] - a[0], dy = b[1] - a[1]; K.line(b[0], b[1], b[0] + dx * 0.45, b[1] + dy * 0.45, C.c, 1.5, [4, 3]); } }
      K.poly(P, { stroke: C.ink, width: 2.5, fill: p.mode === 'tri' ? null : 'rgba(37,99,235,0.10)' });
      P.forEach((q, i) => { K.point(q[0], q[1], C.hi, 4); K.text(String.fromCharCode(65 + i), q[0] * 1.15, q[1] * 1.15, { align: 'center' }); });
      const interior = (n - 2) * 180; const each = interior / n; const diag = n * (n - 3) / 2;
      K.hud([`${n}각형`, p.mode === 'tri' ? `한 꼭짓점에서 대각선을 그으면 삼각형 ${n - 2}개 → 내각의 합 = 180° × ${n - 2} = ${interior}°` : p.mode === 'diag' ? `한 꼭짓점에서 대각선 ${n - 3}개 · 전체 대각선 = ${n}×${n - 3}/2 = ${diag}개` : `외각의 합은 항상 360° · 정${n}각형 한 외각 = 360/${n} = ${fmt(360 / n, 1)}°`, `정${n}각형 한 내각 = ${interior}/${n} = ${fmt(each, 1)}°`]);
    }
    K.setDraw(draw);
    return { controls: [{ type: 'range', key: 'n', label: 'n', min: 3, max: 12, step: 1 }, { type: 'seg', key: 'mode', options: [['tri', '삼각형으로 나누기'], ['diag', '대각선'], ['ext', '외각']] }], update: () => K.render(), dispose: () => K.dispose(), describe: p => `${Math.round(p.n)}각형 ${p.mode}` };
  }
  polygon.defaults = { n: 6, mode: 'tri' };
  polygon.presets = { tri: { mode: 'tri' }, diag: { mode: 'diag' }, ext: { mode: 'ext' }, pent: { n: 5 } };
  VIZ.register('polygon', polygon);

  /* ───── 19. 수직선 (정수와 유리수의 덧셈·뺄셈, 절댓값) ───── */
  function numberline(ctx) {
    const K = canvas2d(ctx.container, { xmin: -8, xmax: 8, ymin: -2, ymax: 2, keepX: true });
    let t = 0;
    function draw(g) {
      const p = ctx.params; const a = p.a, b = p.b; const y = 0;
      g.strokeStyle = C.axis; g.lineWidth = 2; g.beginPath(); g.moveTo(0, K.Y(y)); g.lineTo(K.st.w, K.Y(y)); g.stroke();
      for (let x = -8; x <= 8; x++) { K.line(x, -0.12, x, 0.12, C.axis, x === 0 ? 2.5 : 1.5); K.text(String(x), x, -0.35, { align: 'center', color: x === 0 ? C.ink : C.dim }); }
      const op = p.op === 'add' ? 1 : -1; const res = a + op * b;
      const jump = (from, to, col, lab, h) => { const mid = (from + to) / 2; g.strokeStyle = col; g.lineWidth = 2.5; g.beginPath(); g.moveTo(K.X(from), K.Y(0)); g.quadraticCurveTo(K.X(mid), K.Y(h), K.X(to), K.Y(0)); g.stroke(); const ex = from + (to - from) * Math.min(1, t); K.point(ex, 0, col, 6); K.text(lab, mid, h * 0.6, { color: col, align: 'center' }); };
      jump(0, a, C.b, (a >= 0 ? '+' : '') + a, 1.0);
      if (t > 0.5) jump(a, res, C.hi, (op * b >= 0 ? '+' : '') + (op * b), 1.4);
      K.point(0, 0, C.dim, 4); K.point(res, 0, C.a, 7, `= ${res}`, 0, -22);
      if (p.abs) { K.line(0, 0.05, res, 0.05, C.c, 5); K.text(`|${res}| = ${Math.abs(res)} (원점에서의 거리)`, res / 2, -0.8, { color: C.c, align: 'center' }); }
      K.hud([`${a} ${p.op === 'add' ? '+' : '−'} (${b}) = ${res}`, p.op === 'add' ? `${b >= 0 ? '양수를 더하면 오른쪽' : '음수를 더하면 왼쪽'}으로 ${Math.abs(b)}칸` : `빼기는 부호 바꿔 더하기: ${a} + (${-b}) → ${-b >= 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(b)}칸`]);
    }
    K.setDraw(draw);
    K.animate(dt => { if (t >= 1) return false; t = Math.min(1, t + dt * 0.8); return true; });
    return { controls: [{ type: 'range', key: 'a', label: 'a', min: -6, max: 6, step: 1 }, { type: 'seg', key: 'op', options: [['add', '+'], ['sub', '−']] }, { type: 'range', key: 'b', label: 'b', min: -6, max: 6, step: 1 }, { type: 'check', key: 'abs', label: '절댓값' }, { type: 'button', key: 'replay', label: '다시 보기', onClick: () => { t = 0; K.animate(dt => { if (t >= 1) return false; t = Math.min(1, t + dt * 0.8); return true; }); } }], update: () => { t = 0; K.animate(dt => { if (t >= 1) return false; t = Math.min(1, t + dt * 0.8); return true; }); }, dispose: () => K.dispose(), describe: p => `수직선에서 ${p.a} ${p.op === 'add' ? '+' : '−'} (${p.b})` };
  }
  numberline.defaults = { a: 3, op: 'add', b: -5, abs: false };
  numberline.presets = { add: { a: 3, op: 'add', b: -5 }, sub: { a: -2, op: 'sub', b: -4 }, abs: { a: -3, op: 'add', b: -2, abs: true } };
  VIZ.register('numberline', numberline);
})();
