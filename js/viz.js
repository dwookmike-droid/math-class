/* 수학 3D 튜터 — 시각화 코어 + 3D 씬 (Three.js r128 전역 THREE 사용) */
const VIZ = (function () {
  'use strict';

  const registry = {};
  const listeners = [];       // 상태가 바뀌면 알림 (수업판 동기화용)
  let silent = false;
  let current = null;         // { api, type, ctx }
  let els = null;             // { container, hud, ctl }

  const COL = {
    face: 0x3B82F6, face2: 0x14B8A6, face3: 0xEC4899,
    edge: 0x1F2328, hi: 0xEA580C, dim: 0xC2C6CC, axis: 0x5B6470,
    water: 0x38BDF8, grid: 0xD9D4C7, red: 0xE5484D, green: 0x16A34A
  };
  const TAU = Math.PI * 2;
  const fmt = (v, d = 2) => (Math.round(v * 10 ** d) / 10 ** d).toString();

  /* ───────── 3D 공용 ───────── */
  function three(container, opts = {}) {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));  // 구형 iPad 부하 줄이기
    renderer.setClearColor(0xFFFFFF, 1);  // 밝은 종이 화면
    renderer.localClippingEnabled = true;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.05, 500);
    scene.add(new THREE.HemisphereLight(0xFFFFFF, 0x1A2340, 0.9));
    const dir = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    dir.position.set(4, 8, 6);
    scene.add(dir);
    const dir2 = new THREE.DirectionalLight(0xFFFFFF, 0.25);
    dir2.position.set(-6, -2, -4);
    scene.add(dir2);

    // 궤도 카메라 (드래그 회전 · 휠 줌 · 핀치)
    const orbit = { theta: opts.theta ?? 0.6, phi: opts.phi ?? 1.05, dist: opts.dist ?? 9, target: new THREE.Vector3(0, opts.ty ?? 0, 0), auto: false };
    let drag = null, pinch = null;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; el.setPointerCapture(e.pointerId); orbit.auto = false; });
    el.addEventListener('pointermove', e => {
      if (!drag) return;
      orbit.theta -= (e.clientX - drag.x) * 0.008;
      orbit.phi = Math.min(Math.PI - 0.08, Math.max(0.08, orbit.phi - (e.clientY - drag.y) * 0.008));
      drag = { x: e.clientX, y: e.clientY };
    });
    el.addEventListener('pointerup', () => { drag = null; });
    el.addEventListener('pointercancel', () => { drag = null; });
    el.addEventListener('wheel', e => { e.preventDefault(); orbit.dist = Math.min(60, Math.max(2, orbit.dist * (1 + e.deltaY * 0.0012))); }, { passive: false });
    el.addEventListener('touchstart', e => { if (e.touches.length === 2) pinch = dist2(e.touches); }, { passive: true });
    el.addEventListener('touchmove', e => {
      if (e.touches.length === 2 && pinch) { const d = dist2(e.touches); orbit.dist = Math.min(60, Math.max(2, orbit.dist * pinch / d)); pinch = d; }
    }, { passive: true });
    function dist2(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }

    function resize() {
      const w = container.clientWidth || 1, h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize); ro.observe(container); resize();

    const hooks = [];
    let raf = 0, last = performance.now();
    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (document.hidden || !container.isConnected || container.offsetParent === null) return;  // 안 보이면 그리지 않음
      if (orbit.auto && !drag) orbit.theta += dt * 0.35;
      const sp = Math.sin(orbit.phi);
      camera.position.set(
        orbit.target.x + orbit.dist * sp * Math.sin(orbit.theta),
        orbit.target.y + orbit.dist * Math.cos(orbit.phi),
        orbit.target.z + orbit.dist * sp * Math.cos(orbit.theta));
      camera.lookAt(orbit.target);
      for (const h of hooks) h(dt, now / 1000);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);

    function clear(group) {
      while (group.children.length) {
        const c = group.children.pop();
        c.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });
      }
    }
    function dispose() {
      cancelAnimationFrame(raf); ro.disconnect();
      clear(scene);
      renderer.dispose();
      if (el.parentNode) el.parentNode.removeChild(el);
    }
    return { scene, camera, renderer, orbit, onFrame: fn => hooks.push(fn), clear, dispose, resize };
  }

  /* ── 재료·메시 헬퍼 ── */
  const mat = {
    face: (color = COL.face, opacity = 0.42) => new THREE.MeshStandardMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide, roughness: 0.55, metalness: 0.05, depthWrite: opacity >= 1 }),
    solid: (color = COL.face) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.05 }),
    line: (color = COL.edge, opacity = 1) => new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
    dash: (color = COL.axis) => new THREE.LineDashedMaterial({ color, dashSize: 0.18, gapSize: 0.12 })
  };
  function edges(geometry, color = COL.edge, opacity = 1, angle = 15) {
    return new THREE.LineSegments(new THREE.EdgesGeometry(geometry, angle), mat.line(color, opacity));
  }
  function polyline(points, color = COL.edge, dashed = false, closed = false) {
    const pts = points.map(p => p instanceof THREE.Vector3 ? p : new THREE.Vector3(...p));
    if (closed) pts.push(pts[0].clone());
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const l = new THREE.Line(g, dashed ? mat.dash(color) : mat.line(color));
    if (dashed) l.computeLineDistances();
    return l;
  }
  function dot(pos, color = COL.hi, r = 0.07) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat.solid(color));
    m.position.copy(pos instanceof THREE.Vector3 ? pos : new THREE.Vector3(...pos));
    return m;
  }
  function label(text, { color = '#1F2328', size = 0.42, bg = null } = {}) {
    const c = document.createElement('canvas'); const s = 128; c.width = s * 2; c.height = s;
    const g = c.getContext('2d');
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); }
    g.font = '700 56px Pretendard, "Noto Sans KR", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = color; g.fillText(text, c.width / 2, c.height / 2);
    const tex = new THREE.CanvasTexture(c); tex.minFilter = THREE.LinearFilter;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    sp.scale.set(size * 2, size, 1);
    return sp;
  }
  function floorGrid(size = 10, div = 10, y = 0) {
    const g = new THREE.GridHelper(size, div, COL.grid, COL.grid);
    g.position.y = y; g.material.transparent = true; g.material.opacity = 0.6;
    return g;
  }
  function axes(len = 4, showLabels = true) {
    const grp = new THREE.Group();
    const cfg = [[[len, 0, 0], 0xE5484D, 'x'], [[0, len, 0], 0x16A34A, 'y'], [[0, 0, len], 0x2563EB, 'z']];
    for (const [d, col, name] of cfg) {
      const dir = new THREE.Vector3(...d).normalize();
      grp.add(new THREE.ArrowHelper(dir, new THREE.Vector3(-d[0] * 0.9, -d[1] * 0.9, -d[2] * 0.9), len * 1.9, col, 0.3, 0.16));
      if (showLabels) { const l = label(name, { color: '#' + col.toString(16).padStart(6, '0'), size: 0.5 }); l.position.set(d[0] * 1.08, d[1] * 1.08 + 0.15, d[2] * 1.08); grp.add(l); }
    }
    return grp;
  }
  // n각형 꼭짓점 (xz 평면, 반지름 r, y 높이)
  function ngon(n, r, y = 0) {
    const pts = [];
    for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + TAU * i / n; pts.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))); }
    return pts;
  }
  function polygonMesh(points3, material) {
    // points3: 같은 평면 위의 점들 (순서대로). 삼각 부채꼴로 채움
    const g = new THREE.BufferGeometry();
    const pos = [];
    for (let i = 1; i < points3.length - 1; i++) pos.push(...points3[0].toArray(), ...points3[i].toArray(), ...points3[i + 1].toArray());
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.computeVertexNormals();
    return new THREE.Mesh(g, material);
  }

  /* ───────── 컨트롤 렌더 ───────── */
  function buildControls(list, params, onChange) {
    const root = els.ctl; root.innerHTML = '';
    for (const c of list) {
      const wrap = document.createElement('div'); wrap.className = 'ctl';
      if (c.type === 'range') {
        const lab = document.createElement('label'); lab.textContent = c.label;
        const inp = document.createElement('input'); inp.type = 'range'; inp.min = c.min; inp.max = c.max; inp.step = c.step ?? 1; inp.value = params[c.key];
        const val = document.createElement('span'); val.className = 'val'; val.textContent = c.fmt ? c.fmt(params[c.key]) : params[c.key];
        inp.addEventListener('input', () => { params[c.key] = parseFloat(inp.value); val.textContent = c.fmt ? c.fmt(params[c.key]) : params[c.key]; onChange(c.key); });
        wrap.append(lab, inp, val);
      } else if (c.type === 'select') {
        const lab = document.createElement('label'); lab.textContent = c.label;
        const sel = document.createElement('select');
        for (const [v, t] of c.options) { const o = document.createElement('option'); o.value = v; o.textContent = t; if (String(params[c.key]) === String(v)) o.selected = true; sel.appendChild(o); }
        sel.addEventListener('change', () => { params[c.key] = sel.value; onChange(c.key); });
        wrap.append(lab, sel);
      } else if (c.type === 'seg') {
        if (c.label) { const lab = document.createElement('label'); lab.textContent = c.label; wrap.appendChild(lab); }
        const seg = document.createElement('div'); seg.className = 'seg';
        for (const [v, t] of c.options) {
          const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (String(params[c.key]) === String(v)) b.classList.add('on');
          b.addEventListener('click', () => { params[c.key] = v; seg.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on'); onChange(c.key); });
          seg.appendChild(b);
        }
        wrap.appendChild(seg);
      } else if (c.type === 'check') {
        const lab = document.createElement('label');
        const inp = document.createElement('input'); inp.type = 'checkbox'; inp.checked = !!params[c.key];
        inp.addEventListener('change', () => { params[c.key] = inp.checked; onChange(c.key); });
        lab.append(inp, ' ' + c.label); wrap.appendChild(lab);
      } else if (c.type === 'button') {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'ctl-btn' + (c.primary ? ' primary' : ''); b.textContent = c.label;
        b.addEventListener('click', () => c.onClick());
        wrap.appendChild(b);
      }
      root.appendChild(wrap);
    }
  }
  function hudSet(lines) {
    if (!els) return;
    els.hud.innerHTML = lines.map(l => `<div class="hud-chip">${l}</div>`).join('');
  }

  /* ───────── 공개 API ───────── */
  function register(name, factory) { registry[name] = factory; }
  function mount(container, hud, ctl, spec) {
    dispose();
    els = { container, hud, ctl };
    container.innerHTML = ''; hud.innerHTML = ''; ctl.innerHTML = '';
    if (!spec || !registry[spec.type]) {
      container.innerHTML = '<div class="viz-empty">이 단원은 글과 예제로 설명합니다.<br>왼쪽에서 다른 단원을 고르면 3D 시각화가 열립니다.</div>';
      return;
    }
    const factory = registry[spec.type];
    const presets = factory.presets || {};
    const params = Object.assign({}, factory.defaults || {}, presets[spec.preset] || {}, spec.params || {});
    const ctx = {
      container, params, hud: hudSet,
      emit() { if (!silent) listeners.forEach(fn => { try { fn(getState()); } catch (e) { /* ignore */ } }); },
      refreshControls() { if (current && current.list) buildControls(current.list, params, key => current.api.update(params, key)); }
    };
    const onCtl = key => { if (current) { current.api.update(params, key); ctx.emit(); } };
    ctx.controls = list => { buildControls(list, params, onCtl); if (current) current.list = list; };
    ctx.refreshControls = () => { if (current && current.list) buildControls(current.list, params, onCtl); };
    const api = factory(ctx);
    current = { api, type: spec.type, ctx, list: null };
    if (api.controls) ctx.controls(api.controls);
    api.update(params, null);
    ctx.emit();
  }
  // 다른 기기에서 온 상태로 덮어쓰기. 같은 type 이면 다시 만들지 않고 params 만 바꾼다.
  function setParams(type, params) {
    if (!current || current.type !== type) { if (!els) return; silent = true; try { mount(els.container, els.hud, els.ctl, { type, params }); } finally { silent = false; } return; }
    const p = current.ctx.params; for (const k of Object.keys(p)) delete p[k]; Object.assign(p, JSON.parse(JSON.stringify(params)));
    silent = true; try { current.ctx.refreshControls(); current.api.update(p, '__sync'); } finally { silent = false; }
  }
  function onChange(fn) { listeners.push(fn); }
  function setPreset(preset, extra) {
    if (!current) return;
    const factory = registry[current.type];
    const p = Object.assign({}, (factory.presets || {})[preset] || {}, extra || {});
    Object.assign(current.ctx.params, p);
    current.ctx.refreshControls();
    current.api.update(current.ctx.params, null);
    current.ctx.emit();
  }
  function getState() {
    if (!current) return null;
    const p = current.ctx.params;
    return { type: current.type, params: JSON.parse(JSON.stringify(p)), describe: current.api.describe ? current.api.describe(p) : '' };
  }
  function dispose() {
    if (current) { try { current.api.dispose(); } catch (e) { /* ignore */ } current = null; }
    if (els) { els.container.innerHTML = ''; els.hud.innerHTML = ''; els.ctl.innerHTML = ''; }
  }
  const helpers = { three, mat, edges, polyline, dot, label, floorGrid, axes, ngon, polygonMesh, COL, TAU, fmt };
  return { register, mount, setPreset, getState, setParams, onChange, dispose, helpers };
})();

/* ═══════════════════════ 3D 씬들 ═══════════════════════ */
(function () {
  'use strict';
  const H = VIZ.helpers, { mat, edges, polyline, dot, label, floorGrid, axes, ngon, polygonMesh, COL, TAU, fmt } = H;

  /* ───── 1. 다면체·회전체 뷰어 ───── */
  function solids(ctx) {
    const T = H.three(ctx.container, { dist: 7.5 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(floorGrid(8, 8, -1.6));
    const NAMES = { cube: '정육면체', tetra: '정사면체', octa: '정팔면체', dodeca: '정십이면체', icosa: '정이십면체', prism: '각기둥', pyramid: '각뿔', frustum: '각뿔대', cylinder: '원기둥', cone: '원뿔', sphere: '구', cfrustum: '원뿔대' };
    function build(p) {
      T.clear(grp);
      const n = Math.round(p.n);
      let geo, round = false, vef = null;
      switch (p.shape) {
        case 'cube': geo = new THREE.BoxGeometry(2, 2, 2); vef = [8, 12, 6]; break;
        case 'tetra': geo = new THREE.TetrahedronGeometry(1.7); vef = [4, 6, 4]; break;
        case 'octa': geo = new THREE.OctahedronGeometry(1.6); vef = [6, 12, 8]; break;
        case 'dodeca': geo = new THREE.DodecahedronGeometry(1.5); vef = [20, 30, 12]; break;
        case 'icosa': geo = new THREE.IcosahedronGeometry(1.5); vef = [12, 30, 20]; break;
        case 'prism': geo = new THREE.CylinderGeometry(1.3, 1.3, 2.2, n, 1); vef = [2 * n, 3 * n, n + 2]; break;
        case 'pyramid': geo = new THREE.CylinderGeometry(0, 1.5, 2.2, n, 1); vef = [n + 1, 2 * n, n + 1]; break;
        case 'frustum': geo = new THREE.CylinderGeometry(0.8, 1.5, 1.8, n, 1); vef = [2 * n, 3 * n, n + 2]; break;
        case 'cylinder': geo = new THREE.CylinderGeometry(1.3, 1.3, 2.2, 64, 1); round = true; break;
        case 'cone': geo = new THREE.CylinderGeometry(0, 1.5, 2.2, 64, 1); round = true; break;
        case 'cfrustum': geo = new THREE.CylinderGeometry(0.8, 1.5, 1.8, 64, 1); round = true; break;
        default: geo = new THREE.SphereGeometry(1.5, 48, 32); round = true;
      }
      const mesh = new THREE.Mesh(geo, mat.face(COL.face, p.wire ? 0.12 : 0.45)); grp.add(mesh);
      if (!round) {
        if (p.showE) grp.add(edges(geo, COL.edge));
        if (p.showV && vef) {
          const pos = geo.attributes.position; const seen = new Set();
          for (let i = 0; i < pos.count; i++) {
            const v = new THREE.Vector3().fromBufferAttribute(pos, i);
            const k = v.toArray().map(x => x.toFixed(3)).join(',');
            if (seen.has(k)) continue; seen.add(k);
            if (p.shape === 'pyramid' && Math.abs(v.y - 1.1) < 1e-3 && seen.size > 1 && [...seen].some(s => s.split(',')[1] === '1.100')) { }
            grp.add(dot(v, COL.hi, 0.07));
          }
        }
      } else {
        grp.add(edges(geo, COL.edge, 0.9, 40));
        // 모선·회전축
        if (p.shape !== 'sphere') grp.add(polyline([[0, -1.6, 0], [0, 1.6, 0]], COL.axis, true));
        else grp.add(polyline([[0, -1.9, 0], [0, 1.9, 0]], COL.axis, true));
      }
      T.orbit.auto = !!p.spin;
      const lines = [`<b>${NAMES[p.shape]}</b>${['prism', 'pyramid', 'frustum'].includes(p.shape) ? ` (밑면 ${n}각형)` : ''}`];
      if (vef) {
        lines.push(`꼭짓점 v = <b>${vef[0]}</b> · 모서리 e = <b>${vef[1]}</b> · 면 f = <b>${vef[2]}</b>`);
        lines.push(`v − e + f = ${vef[0]} − ${vef[1]} + ${vef[2]} = <b>${vef[0] - vef[1] + vef[2]}</b>`);
      } else lines.push(p.shape === 'sphere' ? '회전체 · 평면으로 자른 단면은 항상 원' : '회전체 · 축을 품은 평면으로 자르면 ' + (p.shape === 'cylinder' ? '직사각형' : p.shape === 'cone' ? '이등변삼각형' : '등변사다리꼴'));
      ctx.hud(lines);
    }
    return {
      controls: [
        { type: 'select', key: 'shape', label: '도형', options: [['cube', '정육면체'], ['tetra', '정사면체'], ['octa', '정팔면체'], ['dodeca', '정십이면체'], ['icosa', '정이십면체'], ['prism', 'n각기둥'], ['pyramid', 'n각뿔'], ['frustum', 'n각뿔대'], ['cylinder', '원기둥'], ['cone', '원뿔'], ['cfrustum', '원뿔대'], ['sphere', '구']] },
        { type: 'range', key: 'n', label: 'n', min: 3, max: 10, step: 1 },
        { type: 'check', key: 'showV', label: '꼭짓점' }, { type: 'check', key: 'showE', label: '모서리' },
        { type: 'check', key: 'wire', label: '투명' }, { type: 'check', key: 'spin', label: '자동 회전' }
      ],
      update: build, dispose: () => T.dispose(),
      describe: p => `${NAMES[p.shape]}${['prism', 'pyramid', 'frustum'].includes(p.shape) ? '(밑면 ' + Math.round(p.n) + '각형)' : ''}을 보고 있음`
    };
  }
  solids.defaults = { shape: 'prism', n: 6, showV: true, showE: true, wire: false, spin: true };
  solids.presets = { cube: { shape: 'cube' }, tetra: { shape: 'tetra' }, octa: { shape: 'octa' }, dodeca: { shape: 'dodeca' }, icosa: { shape: 'icosa' }, prism: { shape: 'prism', n: 6 }, pyramid: { shape: 'pyramid', n: 5 }, frustum: { shape: 'frustum', n: 4 }, cylinder: { shape: 'cylinder' }, cone: { shape: 'cone' }, cfrustum: { shape: 'cfrustum' }, sphere: { shape: 'sphere' }, tri: { shape: 'prism', n: 3 } };
  VIZ.register('solids', solids);

  /* ───── 2. 전개도 펼치기 ───── */
  function net(ctx) {
    const T = H.three(ctx.container, { dist: 9.5, phi: 0.95, ty: 0.4 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(floorGrid(14, 14, -0.02));
    let foldTarget = 1, fold = 1, cfg = null;
    const NM = { prism: '각기둥', pyramid: '각뿔', cylinder: '원기둥', cone: '원뿔' };

    function build(p, key) {
      if (key === 'fold') { foldTarget = p.fold; return; }
      T.clear(grp);
      const r = p.r, h = p.h;
      const round = p.shape === 'cylinder' || p.shape === 'cone';
      const k = round ? 48 : Math.round(p.n);
      const isPrism = p.shape === 'prism' || p.shape === 'cylinder';
      const base = ngon(k, r);
      const side = 2 * r * Math.sin(Math.PI / k);
      const apo = r * Math.cos(Math.PI / k);
      const slant = Math.sqrt(h * h + apo * apo);
      const rise = isPrism ? Math.PI / 2 : Math.atan2(h, apo);
      const fm = c => mat.face(c, 0.55);
      cfg = { k, side, apo, slant, rise, isPrism, round, r, h, flower: [], chain: [], top: null, s1: 1, s2: 1, s3: 1, shape: p.shape };

      // 밑면
      grp.add(polygonMesh(base, fm(COL.face2)));
      grp.add(polyline(base, COL.edge, false, true));

      // 옆면 하나(로컬: 밑변 0→side 가 x축, 면은 xy평면 y>0)
      function sideFace(i, outline) {
        const g = new THREE.Group();
        const pts = isPrism ? [[0, 0, 0], [side, 0, 0], [side, h, 0], [0, h, 0]] : [[0, 0, 0], [side, 0, 0], [side / 2, slant, 0]];
        const v3 = pts.map(q => new THREE.Vector3(...q));
        g.add(polygonMesh(v3, fm(i % 2 ? COL.face : COL.face3)));
        if (outline) g.add(polyline(v3, COL.edge, false, true)); else g.add(polyline([v3[0], v3[1]], COL.edge));
        return g;
      }
      // 밑면 변 i 에 붙는 경첩 그룹 (꽃잎식)
      function baseHinge(i) {
        const a = base[i], b = base[(i + 1) % k];
        const hg = new THREE.Group(); hg.position.copy(a);
        const d = b.clone().sub(a);
        hg.rotation.order = 'YXZ'; hg.rotation.y = Math.atan2(-d.z, d.x);
        grp.add(hg); return hg;
      }
      const usesChain = isPrism || p.shape === 'cone';
      if (usesChain) {
        // 첫 옆면은 밑면 변 0 에 경첩, 나머지는 이전 옆면에 체인
        const h0 = baseHinge(0); const f0 = sideFace(0, !round); h0.add(f0);
        cfg.flower.push(h0);
        let parent = f0;
        const alpha = isPrism ? 0 : 2 * Math.atan((side / 2) / slant);        // 뿔 옆면 꼭지각
        let psi;
        if (isPrism) psi = TAU / k;
        else {
          // 인접 옆면 바깥 법선 사이 각
          const apex = new THREE.Vector3(0, h, 0);
          const nrm = i => { const a = base[i], b = base[(i + 1) % k]; return new THREE.Vector3().crossVectors(b.clone().sub(a), apex.clone().sub(a)).normalize(); };
          psi = Math.acos(Math.max(-1, Math.min(1, nrm(0).dot(nrm(1)))));
        }
        cfg.psi = psi; cfg.alpha = alpha;
        cfg.axis = isPrism ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(-side / 2, slant, 0).normalize();
        for (let i = 1; i < k; i++) {
          const hg = new THREE.Group(); hg.position.set(side, 0, 0); parent.add(hg);
          const f = sideFace(i, !round || i === k - 1); hg.add(f);
          cfg.chain.push(hg); parent = f;
        }
        if (isPrism) {
          // 윗면: 옆면 0 의 윗변에 경첩. 로컬: 변 0 이 x축, 몸통은 +y
          const th = new THREE.Group(); th.position.set(0, h, 0); f0.add(th);
          const a0 = base[0], b0 = base[1]; const e = b0.clone().sub(a0).normalize();
          const cen = new THREE.Vector3(0, 0, 0); const inward = cen.clone().sub(a0); inward.sub(e.clone().multiplyScalar(inward.dot(e))).normalize();
          const loc = base.map(q => { const w = q.clone().sub(a0); return new THREE.Vector3(w.dot(e), w.dot(inward), 0); });
          th.add(polygonMesh(loc, fm(COL.face2))); th.add(polyline(loc, COL.edge, false, true));
          cfg.top = th;
        }
      } else {
        // 각뿔: 옆면 각각을 자기 밑변에 경첩 (꽃잎식)
        for (let i = 0; i < k; i++) { const hg = baseHinge(i); hg.add(sideFace(i, true)); cfg.flower.push(hg); }
      }
      calibrate();
      fold = foldTarget = p.fold; apply(fold);

      const baseArea = round ? Math.PI * r * r : 0.5 * k * side * apo;
      const lateral = isPrism ? (round ? TAU * r * h : k * side * h) : (round ? Math.PI * r * slant : 0.5 * k * side * slant);
      const total = isPrism ? 2 * baseArea + lateral : baseArea + lateral;
      const lines = [`<b>${round ? NM[p.shape] : k + NM[p.shape]}</b> · r = ${fmt(r, 1)}, h = ${fmt(h, 1)}`];
      if (p.shape === 'cylinder') lines.push(`밑면 πr² = <b>${fmt(baseArea)}</b> ×2`, `옆면 = 직사각형 (가로 2πr = ${fmt(TAU * r)}) × (세로 h) = <b>${fmt(lateral)}</b>`);
      else if (p.shape === 'cone') lines.push(`밑면 πr² = <b>${fmt(baseArea)}</b>`, `옆면 = 부채꼴, 반지름 l = ${fmt(slant)} · 호 = 2πr → ½·l·2πr = πrl = <b>${fmt(lateral)}</b>`);
      else if (p.shape === 'prism') lines.push(`밑면 ${k}각형 넓이 <b>${fmt(baseArea)}</b> ×2`, `옆면 = 직사각형 ${k}개 = (밑면 둘레 ${fmt(k * side)}) × h = <b>${fmt(lateral)}</b>`);
      else lines.push(`밑면 ${k}각형 넓이 <b>${fmt(baseArea)}</b>`, `옆면 = 이등변삼각형 ${k}개 = ½ × ${fmt(side)} × ${fmt(slant)} × ${k} = <b>${fmt(lateral)}</b>`);
      lines.push(`겉넓이 = <b>${fmt(total)}</b>`);
      ctx.hud(lines);
    }

    function apply(f) {
      if (!cfg) return;
      // 꽃잎 경첩: 평면(-π/2·s1) → 접힘(rise)
      for (const hg of cfg.flower) hg.rotation.x = cfg.s1 * (-(Math.PI / 2) + cfg.rise * f);
      // 체인
      const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
      for (const hg of cfg.chain) {
        if (cfg.isPrism) { hg.rotation.set(0, cfg.s2 * cfg.psi * f, 0); }
        else {
          q1.setFromAxisAngle(new THREE.Vector3(0, 0, 1), cfg.alpha);
          q2.setFromAxisAngle(cfg.axis, cfg.s2 * cfg.psi * f);
          hg.quaternion.copy(q2).multiply(q1);
        }
      }
      if (cfg.top) cfg.top.rotation.x = cfg.s3 * (Math.PI / 2) * f;
    }
    function worldOf(obj, v) { grp.updateMatrixWorld(true); return obj.localToWorld(v.clone()); }
    function calibrate() {
      const { k, side, h, slant } = cfg;
      const base = ngon(k, cfg.r);
      // s1: 펼쳤을 때 옆면이 바깥쪽으로 눕는가
      cfg.s1 = 1; apply(0);
      const f0 = cfg.flower[0].children[0];
      const test = worldOf(f0, new THREE.Vector3(side / 2, 1, 0));
      const mid = base[0].clone().add(base[1]).multiplyScalar(0.5);
      if (test.length() < mid.length()) cfg.s1 = -1;
      // s2: 접었을 때 체인 두 번째 면의 먼 밑변 끝이 base[2] 에 오는가
      if (cfg.chain.length) {
        cfg.s2 = 1; apply(1);
        const f1 = cfg.chain[0].children[0];
        const far = worldOf(f1, new THREE.Vector3(side, 0, 0));
        if (far.distanceTo(base[2 % k]) > side * 0.5) cfg.s2 = -1;
      }
      // s3: 접었을 때 윗면 중심이 (0,h,0) 근처인가
      if (cfg.top) {
        cfg.s3 = 1; apply(1);
        const c = worldOf(cfg.top, new THREE.Vector3(side / 2, cfg.apo, 0));
        if (c.distanceTo(new THREE.Vector3(0, h, 0)) > cfg.r) cfg.s3 = -1;
      }
    }
    T.onFrame(dt => {
      if (Math.abs(fold - foldTarget) < 0.0005) return;
      fold += (foldTarget - fold) * Math.min(1, dt * 4); apply(fold);
    });
    return {
      controls: [
        { type: 'seg', key: 'shape', options: [['prism', '각기둥'], ['pyramid', '각뿔'], ['cylinder', '원기둥'], ['cone', '원뿔']] },
        { type: 'range', key: 'n', label: 'n', min: 3, max: 8, step: 1 },
        { type: 'range', key: 'fold', label: '접기', min: 0, max: 1, step: 0.01, fmt: v => v >= 0.99 ? '입체' : v <= 0.01 ? '전개도' : Math.round(v * 100) + '%' },
        { type: 'range', key: 'r', label: '반지름 r', min: 0.6, max: 2, step: 0.1, fmt: v => fmt(v, 1) },
        { type: 'range', key: 'h', label: '높이 h', min: 0.6, max: 3, step: 0.1, fmt: v => fmt(v, 1) },
        { type: 'button', key: 'toggle', label: '펼치기 / 접기', primary: true, onClick: () => { ctx.params.fold = ctx.params.fold > 0.5 ? 0 : 1; foldTarget = ctx.params.fold; ctx.refreshControls(); } }
      ],
      update: build, dispose: () => T.dispose(),
      describe: p => `${NM[p.shape]} 전개도(r=${p.r}, h=${p.h}), 접힘 ${Math.round(p.fold * 100)}%`
    };
  }
  net.defaults = { shape: 'prism', n: 5, fold: 1, r: 1.2, h: 1.8 };
  net.presets = { prism: { shape: 'prism', n: 5 }, pyramid: { shape: 'pyramid', n: 4 }, cylinder: { shape: 'cylinder' }, cone: { shape: 'cone' }, open: { fold: 0 }, cylinderOpen: { shape: 'cylinder', fold: 0 }, coneOpen: { shape: 'cone', fold: 0 } };
  VIZ.register('net', net);

  /* ───── 3. 회전체 생성 ───── */
  function revolve(ctx) {
    const T = H.three(ctx.container, { dist: 8.5, phi: 1.1 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(floorGrid(8, 8, -2.2));
    let angle = 0, target = 0, profile = [];
    const PROF = {
      rect: { name: '직사각형 → 원기둥', pts: [[0, -1.2], [1.2, -1.2], [1.2, 1.2], [0, 1.2]] },
      tri: { name: '직각삼각형 → 원뿔', pts: [[0, -1.2], [1.4, -1.2], [0, 1.4]] },
      semi: { name: '반원 → 구', pts: (() => { const a = []; for (let i = 0; i <= 24; i++) { const t = -Math.PI / 2 + Math.PI * i / 24; a.push([1.5 * Math.cos(t), 1.5 * Math.sin(t)]); } return a; })() },
      trap: { name: '사다리꼴 → 원뿔대', pts: [[0, -1.2], [1.5, -1.2], [0.8, 1.0], [0, 1.0]] },
      tri2: { name: '축에서 떨어진 삼각형 → 구멍 난 회전체', pts: [[0.6, -1.0], [1.6, -1.0], [0.6, 1.0]] },
      L: { name: 'ㄴ자 → 계단 모양', pts: [[0, -1.3], [1.6, -1.3], [1.6, -0.3], [0.8, -0.3], [0.8, 1.2], [0, 1.2]] }
    };
    function build(p, key) {
      if (key === 'angle') { target = p.angle * Math.PI / 180; return; }
      T.clear(grp); target = p.angle * Math.PI / 180; angle = target;
      const pr = PROF[p.profile]; profile = pr.pts;
      // 회전축
      grp.add(polyline([[0, -2.2, 0], [0, 2.2, 0]], COL.hi, true));
      const axl = label('회전축', { color: '#F59E0B', size: 0.45 }); axl.position.set(0.5, 2.3, 0); grp.add(axl);
      // 원래 단면 (xy 평면)
      const shape = new THREE.Shape(profile.map(q => new THREE.Vector2(q[0], q[1])));
      const flat = new THREE.Mesh(new THREE.ShapeGeometry(shape), mat.face(COL.hi, 0.6)); grp.add(flat);
      grp.add(polyline(profile.map(q => [q[0], q[1], 0]), COL.hi, false, true));
      const lathe = new THREE.Mesh(new THREE.BufferGeometry(), mat.face(COL.face, 0.5)); lathe.name = 'lathe'; grp.add(lathe);
      const lathEdge = new THREE.LineSegments(new THREE.BufferGeometry(), mat.line(COL.edge, 0.5)); lathEdge.name = 'lathEdge'; grp.add(lathEdge);
      const mirror = new THREE.Line(new THREE.BufferGeometry(), mat.line(COL.face2)); mirror.name = 'mirror'; grp.add(mirror);
      refresh(p);
      ctx.hud([`<b>${pr.name}</b>`, `회전각 <b>${Math.round(p.angle)}°</b>`, '축을 품은 평면으로 자른 단면 = 처음 도형을 축에 대칭한 모양 (파란 선)']);
    }
    function refresh(p) {
      const lathe = grp.getObjectByName('lathe'); if (!lathe) return;
      const closed = profile.concat([profile[0]]);
      const pts = closed.map(q => new THREE.Vector2(Math.max(q[0], 0.0001), q[1]));
      const seg = Math.max(2, Math.round(64 * angle / TAU));
      const g = new THREE.LatheGeometry(pts, seg, 0, Math.max(0.0001, angle));
      lathe.geometry.dispose(); lathe.geometry = g;
      const e = grp.getObjectByName('lathEdge'); e.geometry.dispose(); e.geometry = new THREE.EdgesGeometry(g, 35);
      const m = grp.getObjectByName('mirror');
      const mp = profile.map(q => new THREE.Vector3(-q[0], q[1], 0)); mp.push(mp[0].clone());
      m.geometry.dispose(); m.geometry = new THREE.BufferGeometry().setFromPoints(mp);
      m.visible = angle > TAU - 0.05 && !!p.showSection;
      const w = grp.getObjectByName('wedgeLabel');
    }
    T.onFrame(dt => {
      const p = ctx.params;
      if (p.play) { target = p.angle * Math.PI / 180; p.angle = Math.min(360, p.angle + dt * 90); if (p.angle >= 360) { p.play = false; ctx.refreshControls(); } target = p.angle * Math.PI / 180; }
      if (Math.abs(angle - target) > 0.002) { angle += (target - angle) * Math.min(1, dt * 6); refresh(p); ctx.hud([`<b>${PROF[p.profile].name}</b>`, `회전각 <b>${Math.round(angle * 180 / Math.PI)}°</b>`, '축을 품은 평면으로 자른 단면 = 처음 도형을 축에 대칭한 모양 (파란 선)']); }
    });
    return {
      controls: [
        { type: 'select', key: 'profile', label: '평면도형', options: Object.entries(PROF).map(([k, v]) => [k, v.name]) },
        { type: 'range', key: 'angle', label: '회전각', min: 0, max: 360, step: 1, fmt: v => Math.round(v) + '°' },
        { type: 'check', key: 'showSection', label: '축 단면 표시' },
        { type: 'button', key: 'play', label: '처음부터 돌리기', primary: true, onClick: () => { ctx.params.angle = 0; ctx.params.play = true; angle = 0; target = 0; ctx.refreshControls(); } }
      ],
      update: build, dispose: () => T.dispose(),
      describe: p => `${PROF[p.profile].name}, 회전각 ${Math.round(p.angle)}°`
    };
  }
  revolve.defaults = { profile: 'rect', angle: 360, showSection: true, play: false };
  revolve.presets = { cylinder: { profile: 'rect' }, cone: { profile: 'tri' }, sphere: { profile: 'semi' }, frustum: { profile: 'trap' }, hole: { profile: 'tri2' }, half: { profile: 'rect', angle: 180 } };
  VIZ.register('revolve', revolve);

  /* ───── 4. 부피 비교 (원뿔 : 원기둥 : 구 = 1 : 2 : 3) ───── */
  function volume(ctx) {
    const T = H.three(ctx.container, { dist: 11, phi: 1.15, ty: 0 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(floorGrid(14, 14, -2.05));
    let water = {}, anim = null;
    function build(p) {
      T.clear(grp); water = {}; anim = null;
      const r = 1.2, h = 2 * r;
      const mk = (geo, x, name) => { const m = new THREE.Mesh(geo, mat.face(COL.face, 0.22)); m.position.x = x; grp.add(m); const e = edges(geo, COL.edge, 0.7, 40); e.position.x = x; grp.add(e); const l = label(name, { size: 0.55 }); l.position.set(x, 1.9, 0); grp.add(l); };
      const xs = p.mode === 'pyramid' ? [-2.6, 2.6] : [-3.4, 0, 3.4];
      if (p.mode === 'pyramid') {
        mk(new THREE.CylinderGeometry(0, 1.5, h, 4, 1), xs[0], '사각뿔'); mk(new THREE.CylinderGeometry(1.5, 1.5, h, 4, 1), xs[1], '사각기둥');
      } else {
        mk(new THREE.CylinderGeometry(0, r, h, 48, 1), xs[0], '원뿔'); mk(new THREE.CylinderGeometry(r, r, h, 48, 1), xs[1], '원기둥'); mk(new THREE.SphereGeometry(r, 48, 32), xs[2], '구');
      }
      for (let i = 0; i < xs.length; i++) { const g = new THREE.Group(); g.position.x = xs[i]; grp.add(g); water[i] = { g, level: 0 }; }
      setLevels(p, p.mode === 'pyramid' ? [p.fill, p.fill] : [p.fill, p.fill, p.fill]);
    }
    function setLevels(p, levels) {
      const r = 1.2, h = 2 * r; const rp = 1.5;
      levels.forEach((t, i) => {
        const w = water[i]; if (!w) return; T.clear(w.g); w.level = t;
        if (t <= 0.001) return;
        let geo;
        const kind = p.mode === 'pyramid' ? ['pyr', 'pri'][i] : ['cone', 'cyl', 'sph'][i];
        if (kind === 'cone' || kind === 'pyr') {
          const R = kind === 'pyr' ? rp : r, seg = kind === 'pyr' ? 4 : 48;
          geo = new THREE.CylinderGeometry(R * (1 - t), R, h * t, seg, 1); geo.translate(0, -h / 2 + h * t / 2, 0);
        } else if (kind === 'cyl' || kind === 'pri') {
          const R = kind === 'pri' ? rp : r, seg = kind === 'pri' ? 4 : 48;
          geo = new THREE.CylinderGeometry(R, R, h * t, seg, 1); geo.translate(0, -h / 2 + h * t / 2, 0);
        } else {
          const y = -r + 2 * r * t; const th = Math.acos(Math.max(-1, Math.min(1, y / r)));
          geo = new THREE.SphereGeometry(r, 48, 24, 0, TAU, th, Math.PI - th);
          const cap = new THREE.Mesh(new THREE.CircleGeometry(Math.sqrt(Math.max(0, r * r - y * y)), 48), mat.face(COL.water, 0.85)); cap.rotation.x = -Math.PI / 2; cap.position.y = y; w.g.add(cap);
        }
        w.g.add(new THREE.Mesh(geo, mat.face(COL.water, 0.75)));
      });
      const Vc = Math.PI * r * r * h / 3, Vy = Math.PI * r * r * h, Vs = 4 / 3 * Math.PI * r ** 3;
      if (p.mode === 'pyramid') {
        const B = rp * rp * 2; // 대각선 길이 2rp인 정사각형 넓이 = (2rp)²/2
        ctx.hud([`<b>같은 밑면·같은 높이</b> h = 2r`, `사각뿔 = ⅓ × ${fmt(B)} × ${fmt(h)} = <b>${fmt(B * h / 3)}</b>`, `사각기둥 = ${fmt(B)} × ${fmt(h)} = <b>${fmt(B * h)}</b>`, `뿔 : 기둥 = <b>1 : 3</b>`]);
      } else {
        ctx.hud([`<b>같은 r, 높이 h = 2r</b> (r = ${fmt(r, 1)})`, `원뿔 ⅓πr²h = <b>${fmt(Vc)}</b>`, `구 ⁴⁄₃πr³ = <b>${fmt(Vs)}</b>`, `원기둥 πr²h = <b>${fmt(Vy)}</b>`, `원뿔 : 구 : 원기둥 = <b>1 : 2 : 3</b>`, `채움 ${Math.round(levels[0] * 100)}%`]);
      }
    }
    // 붓기 애니메이션: 뿔에 가득 → 기둥으로 3번
    T.onFrame(dt => {
      if (!anim) return;
      anim.t += dt * 0.6;
      const p = ctx.params, isP = p.mode === 'pyramid';
      const step = Math.floor(anim.t), f = anim.t - step;
      const n = isP ? 3 : 3;
      if (step >= n) { anim = null; setLevels(p, isP ? [0, 1] : [0, 1, 0]); return; }
      const coneLevel = 1 - f;               // 뿔이 비워짐 (높이 비율)
      const cylLevel = (step + f) / n;       // 기둥은 1/3씩 참
      setLevels(p, isP ? [coneLevel, cylLevel] : [coneLevel, cylLevel, 0]);
    });
    return {
      controls: [
        { type: 'seg', key: 'mode', options: [['round', '원뿔·구·원기둥'], ['pyramid', '사각뿔·사각기둥']] },
        { type: 'range', key: 'fill', label: '물 높이', min: 0, max: 1, step: 0.01, fmt: v => Math.round(v * 100) + '%' },
        { type: 'button', key: 'pour', label: '뿔에서 기둥으로 3번 붓기', primary: true, onClick: () => { anim = { t: 0 }; } }
      ],
      update: (p, key) => { if (key === 'fill') { anim = null; setLevels(p, p.mode === 'pyramid' ? [p.fill, p.fill] : [p.fill, p.fill, p.fill]); } else build(p); },
      dispose: () => T.dispose(),
      describe: p => `부피 비교 ${p.mode === 'pyramid' ? '사각뿔:사각기둥' : '원뿔:구:원기둥'}, 물 높이 ${Math.round(p.fill * 100)}%`
    };
  }
  volume.defaults = { mode: 'round', fill: 1 };
  volume.presets = { round: { mode: 'round' }, pyramid: { mode: 'pyramid' }, empty: { fill: 0 } };
  VIZ.register('volume', volume);

  /* ───── 5. 단면 ───── */
  function section(ctx) {
    const T = H.three(ctx.container, { dist: 8, phi: 1.05 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(floorGrid(8, 8, -2.2));
    let geo = null, mesh = null, planeMesh = null, secMesh = null, secLine = null;
    const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
    function build(p, key) {
      if (key !== 'shape' && key !== null && geo) { updatePlane(p); return; }
      T.clear(grp);
      const n = 6;
      switch (p.shape) {
        case 'cube': geo = new THREE.BoxGeometry(2.4, 2.4, 2.4); break;
        case 'prism': geo = new THREE.CylinderGeometry(1.4, 1.4, 2.4, 3, 1); break;
        case 'pyramid': geo = new THREE.CylinderGeometry(0, 1.6, 2.6, 4, 1); break;
        case 'cylinder': geo = new THREE.CylinderGeometry(1.3, 1.3, 2.6, 48, 1); break;
        case 'cone': geo = new THREE.CylinderGeometry(0, 1.5, 2.6, 48, 1); break;
        case 'sphere': geo = new THREE.SphereGeometry(1.5, 40, 28); break;
        case 'hexprism': geo = new THREE.CylinderGeometry(1.3, 1.3, 2.4, n, 1); break;
        default: geo = new THREE.BoxGeometry(2.4, 2.4, 2.4);
      }
      geo = geo.toNonIndexed();
      const m = mat.face(COL.face, 0.55); m.clippingPlanes = [plane]; m.clipShadows = true;
      mesh = new THREE.Mesh(geo, m); grp.add(mesh);
      const ghost = new THREE.Mesh(geo, mat.face(COL.face, 0.08)); grp.add(ghost);
      grp.add(edges(geo, COL.edge, 0.35, 30));
      planeMesh = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat.face(COL.hi, 0.18)); grp.add(planeMesh);
      secMesh = new THREE.Mesh(new THREE.BufferGeometry(), mat.face(COL.hi, 0.85)); grp.add(secMesh);
      secLine = new THREE.LineLoop(new THREE.BufferGeometry(), mat.line(COL.hi)); grp.add(secLine);
      updatePlane(p);
    }
    function updatePlane(p) {
      const tilt = p.tilt * Math.PI / 180, az = p.azimuth * Math.PI / 180;
      const nrm = new THREE.Vector3(Math.sin(tilt) * Math.cos(az), Math.cos(tilt), Math.sin(tilt) * Math.sin(az)).normalize();
      const point = new THREE.Vector3(0, p.height, 0);
      // 잘라내는 방향: 법선 위쪽 부분을 숨김
      plane.setFromNormalAndCoplanarPoint(nrm.clone().negate(), point);
      planeMesh.position.copy(point);
      planeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nrm);
      // 단면 다각형 계산
      const pts = []; const pos = geo.attributes.position; const cut = new THREE.Plane().setFromNormalAndCoplanarPoint(nrm, point);
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); const line = new THREE.Line3(); const hit = new THREE.Vector3();
      for (let i = 0; i < pos.count; i += 3) {
        a.fromBufferAttribute(pos, i); b.fromBufferAttribute(pos, i + 1); c.fromBufferAttribute(pos, i + 2);
        for (const [u, v] of [[a, b], [b, c], [c, a]]) { line.set(u, v); if (cut.intersectLine(line, hit)) pts.push(hit.clone()); }
      }
      // 중복 제거 + 각도 정렬
      const uniq = []; for (const q of pts) if (!uniq.some(u => u.distanceToSquared(q) < 1e-4)) uniq.push(q);
      if (uniq.length >= 3) {
        const cen = uniq.reduce((s, q) => s.add(q), new THREE.Vector3()).multiplyScalar(1 / uniq.length);
        const ex = new THREE.Vector3().crossVectors(nrm, Math.abs(nrm.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
        const ey = new THREE.Vector3().crossVectors(nrm, ex);
        uniq.sort((q1, q2) => Math.atan2(q1.clone().sub(cen).dot(ey), q1.clone().sub(cen).dot(ex)) - Math.atan2(q2.clone().sub(cen).dot(ey), q2.clone().sub(cen).dot(ex)));
        // 볼록껍질 정리(거의 일직선인 점 제거)
        const hull = []; for (let i = 0; i < uniq.length; i++) { const p0 = uniq[(i + uniq.length - 1) % uniq.length], p1 = uniq[i], p2 = uniq[(i + 1) % uniq.length]; const d1 = p1.clone().sub(p0).normalize(), d2 = p2.clone().sub(p1).normalize(); if (d1.dot(d2) < 0.9995) hull.push(p1); }
        const use = hull.length >= 3 ? hull : uniq;
        const arr = []; for (let i = 1; i < use.length - 1; i++) arr.push(...use[0].toArray(), ...use[i].toArray(), ...use[i + 1].toArray());
        secMesh.geometry.dispose(); secMesh.geometry = new THREE.BufferGeometry(); secMesh.geometry.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); secMesh.geometry.computeVertexNormals();
        secLine.geometry.dispose(); secLine.geometry = new THREE.BufferGeometry().setFromPoints(use);
        secMesh.visible = secLine.visible = true;
        const round = ['cylinder', 'cone', 'sphere'].includes(p.shape);
        let name;
        if (round) {
          if (p.shape === 'sphere') name = '원';
          else if (Math.abs(p.tilt) < 0.5) name = '원';
          else if (p.shape === 'cylinder' && Math.abs(p.tilt - 90) < 0.5) name = '직사각형';
          else if (p.shape === 'cone' && Math.abs(p.tilt - 90) < 0.5) name = Math.abs(p.height) < 0.05 && false ? '이등변삼각형' : '삼각형 또는 쌍곡선 모양';
          else name = use.length > 12 ? '타원(또는 그 일부)' : '곡선으로 둘러싸인 도형';
        } else {
          const k = use.length; name = ['', '', '', '삼각형', '사각형', '오각형', '육각형', '칠각형', '팔각형'][k] || k + '각형';
          if (p.shape === 'cube' && k === 6) name = '육각형 (정육면체를 대각으로 자르면 정육각형까지 나옴)';
        }
        ctx.hud([`<b>${{ cube: '정육면체', prism: '삼각기둥', hexprism: '육각기둥', pyramid: '사각뿔', cylinder: '원기둥', cone: '원뿔', sphere: '구' }[p.shape]}</b> 자르기`, `평면 높이 ${fmt(p.height, 1)} · 기울기 ${Math.round(p.tilt)}°`, `단면: <b>${name}</b>${!round ? ` (꼭짓점 ${use.length}개)` : ''}`]);
      } else { secMesh.visible = secLine.visible = false; ctx.hud(['평면이 도형과 만나지 않습니다']); }
    }
    return {
      controls: [
        { type: 'select', key: 'shape', label: '도형', options: [['cube', '정육면체'], ['prism', '삼각기둥'], ['hexprism', '육각기둥'], ['pyramid', '사각뿔'], ['cylinder', '원기둥'], ['cone', '원뿔'], ['sphere', '구']] },
        { type: 'range', key: 'height', label: '평면 높이', min: -1.5, max: 1.5, step: 0.05, fmt: v => fmt(v, 2) },
        { type: 'range', key: 'tilt', label: '기울기', min: 0, max: 90, step: 1, fmt: v => v + '°' },
        { type: 'range', key: 'azimuth', label: '방향', min: 0, max: 180, step: 1, fmt: v => v + '°' }
      ],
      update: build, dispose: () => T.dispose(),
      describe: p => `${p.shape}를 높이 ${fmt(p.height, 1)}, 기울기 ${Math.round(p.tilt)}° 평면으로 자른 단면`
    };
  }
  section.defaults = { shape: 'cube', height: 0, tilt: 0, azimuth: 0 };
  section.presets = { cube: { shape: 'cube' }, cubeDiag: { shape: 'cube', tilt: 55, azimuth: 45, height: 0 }, cylinderH: { shape: 'cylinder', tilt: 0 }, cylinderV: { shape: 'cylinder', tilt: 90 }, coneV: { shape: 'cone', tilt: 90 }, coneH: { shape: 'cone', tilt: 0, height: 0.3 }, sphere: { shape: 'sphere', height: 0.6 }, prism: { shape: 'prism' } };
  VIZ.register('section', section);

  /* ───── 6. 공간에서의 위치 관계 (직육면체 모서리·면) ───── */
  function position(ctx) {
    const T = H.three(ctx.container, { dist: 9, phi: 1.0, theta: 0.7 });
    const grp = new THREE.Group(); T.scene.add(grp);
    const a = 3, b = 2, c = 2.2;
    const V = { A: [-a / 2, -b / 2, c / 2], B: [a / 2, -b / 2, c / 2], C: [a / 2, -b / 2, -c / 2], D: [-a / 2, -b / 2, -c / 2], E: [-a / 2, b / 2, c / 2], F: [a / 2, b / 2, c / 2], G: [a / 2, b / 2, -c / 2], H: [-a / 2, b / 2, -c / 2] };
    const EDGES = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];
    const FACES = { ABCD: '밑면 ABCD', EFGH: '윗면 EFGH', ABFE: '앞면 ABFE', BCGF: '오른쪽 면 BCGF', CDHG: '뒷면 CDHG', DAEH: '왼쪽 면 DAEH' };
    const vec = k => new THREE.Vector3(...V[k]);
    function edgeLine(e, color, width) {
      const g = new THREE.Group();
      const p1 = vec(e[0]), p2 = vec(e[1]);
      const dir = p2.clone().sub(p1); const len = dir.length();
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(width, width, len, 10), mat.solid(color));
      cyl.position.copy(p1.clone().add(p2).multiplyScalar(0.5));
      cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      g.add(cyl);
      return g;
    }
    function extended(e, color) {
      const p1 = vec(e[0]), p2 = vec(e[1]); const d = p2.clone().sub(p1).normalize();
      return polyline([p1.clone().sub(d.clone().multiplyScalar(3)), p2.clone().add(d.clone().multiplyScalar(3))], color, true);
    }
    function relLines(e1, e2) {
      const p1 = vec(e1[0]), d1 = vec(e1[1]).sub(p1).normalize(); const p2 = vec(e2[0]), d2 = vec(e2[1]).sub(p2).normalize();
      const cr = new THREE.Vector3().crossVectors(d1, d2);
      if (cr.length() < 1e-6) return e1 === e2 ? '같은 직선' : '평행하다 (한 평면 위, 만나지 않음)';
      const w = p2.clone().sub(p1); const coplanar = Math.abs(w.dot(cr)) < 1e-6;
      return coplanar ? '한 점에서 만난다' : '꼬인 위치 (평행하지도, 만나지도 않음 — 한 평면 위에 있지 않다)';
    }
    function faceNormal(f) { const p0 = vec(f[0]), p1 = vec(f[1]), p2 = vec(f[2]); return new THREE.Vector3().crossVectors(p1.clone().sub(p0), p2.clone().sub(p0)).normalize(); }
    function relLineFace(e, f) {
      const n = faceNormal(f); const p1 = vec(e[0]), d = vec(e[1]).sub(p1).normalize();
      const onPlane = Math.abs(n.dot(p1.clone().sub(vec(f[0])))) < 1e-6;
      if (Math.abs(n.dot(d)) < 1e-6) return onPlane ? '직선이 평면에 포함된다' : '평행하다 (만나지 않음)';
      return Math.abs(Math.abs(n.dot(d)) - 1) < 1e-6 ? '한 점에서 만난다 — 특히 수직이다' : '한 점에서 만난다';
    }
    function relFaces(f1, f2) {
      if (f1 === f2) return '같은 평면';
      const n1 = faceNormal(f1), n2 = faceNormal(f2);
      if (new THREE.Vector3().crossVectors(n1, n2).length() < 1e-6) return '평행하다';
      const shared = [...f1].filter(ch => f2.includes(ch));
      return `한 직선(교선 ${shared.join('')})에서 만난다 — 직육면체에서는 수직`;
    }
    function build(p) {
      T.clear(grp);
      const box = new THREE.BoxGeometry(a, b, c);
      grp.add(new THREE.Mesh(box, mat.face(COL.face, 0.08)));
      for (const e of EDGES) grp.add(edgeLine(e, COL.dim, 0.02));
      for (const k in V) { const l = label(k, { size: 0.4, color: '#1F2328' }); const v = vec(k); l.position.copy(v.clone().multiplyScalar(1.12)); grp.add(l); }
      const lines = [];
      if (p.mode === 'll') {
        grp.add(edgeLine(p.e1, COL.hi, 0.045)); grp.add(extended(p.e1, COL.hi));
        grp.add(edgeLine(p.e2, COL.face2, 0.045)); grp.add(extended(p.e2, COL.face2));
        lines.push(`직선 <b>${p.e1}</b>와 직선 <b>${p.e2}</b>`, `→ <b>${relLines(p.e1, p.e2)}</b>`);
        const skew = EDGES.filter(e => relLines(p.e1, e).startsWith('꼬인')); const par = EDGES.filter(e => relLines(p.e1, e).startsWith('평행'));
        lines.push(`${p.e1}와 평행한 모서리: ${par.join(', ')}`, `${p.e1}와 꼬인 위치: ${skew.join(', ')} (${skew.length}개)`);
      } else if (p.mode === 'lf') {
        grp.add(edgeLine(p.e1, COL.hi, 0.045)); grp.add(extended(p.e1, COL.hi));
        const f = p.f1; grp.add(polygonMesh([...f].map(vec), mat.face(COL.face2, 0.5)));
        lines.push(`직선 <b>${p.e1}</b>와 ${FACES[f]}`, `→ <b>${relLineFace(p.e1, f)}</b>`);
        const par = EDGES.filter(e => relLineFace(e, f).startsWith('평행')); lines.push(`${FACES[f]}과 평행한 모서리: ${par.join(', ')}`);
      } else {
        grp.add(polygonMesh([...p.f1].map(vec), mat.face(COL.hi, 0.45))); grp.add(polygonMesh([...p.f2].map(vec), mat.face(COL.face2, 0.45)));
        lines.push(`${FACES[p.f1]}과 ${FACES[p.f2]}`, `→ <b>${relFaces(p.f1, p.f2)}</b>`);
      }
      ctx.hud(lines);
      T.orbit.auto = false;
    }
    const edgeOpts = EDGES.map(e => [e, '모서리 ' + e]); const faceOpts = Object.entries(FACES);
    return {
      controls: [
        { type: 'seg', key: 'mode', options: [['ll', '직선·직선'], ['lf', '직선·평면'], ['ff', '평면·평면']] },
        { type: 'select', key: 'e1', label: '직선 1', options: edgeOpts },
        { type: 'select', key: 'e2', label: '직선 2', options: edgeOpts },
        { type: 'select', key: 'f1', label: '평면 1', options: faceOpts },
        { type: 'select', key: 'f2', label: '평면 2', options: faceOpts }
      ],
      update: build, dispose: () => T.dispose(),
      describe: p => p.mode === 'll' ? `직육면체 ABCD-EFGH에서 모서리 ${p.e1}와 ${p.e2}의 위치 관계: ${relLines(p.e1, p.e2)}` : p.mode === 'lf' ? `모서리 ${p.e1}와 ${FACES[p.f1]}: ${relLineFace(p.e1, p.f1)}` : `${FACES[p.f1]}과 ${FACES[p.f2]}: ${relFaces(p.f1, p.f2)}`
    };
  }
  position.defaults = { mode: 'll', e1: 'AB', e2: 'CG', f1: 'ABCD', f2: 'EFGH' };
  position.presets = { skew: { mode: 'll', e1: 'AB', e2: 'CG' }, parallel: { mode: 'll', e1: 'AB', e2: 'HG' }, meet: { mode: 'll', e1: 'AB', e2: 'BC' }, lf: { mode: 'lf', e1: 'EF', f1: 'ABCD' }, lfperp: { mode: 'lf', e1: 'AE', f1: 'ABCD' }, ff: { mode: 'ff', f1: 'ABCD', f2: 'EFGH' }, ffmeet: { mode: 'ff', f1: 'ABCD', f2: 'ABFE' } };
  VIZ.register('position', position);

  /* ───── 7. 피타고라스 3D ───── */
  function pytha(ctx) {
    const T = H.three(ctx.container, { dist: 12, phi: 1.0, theta: 0.5 });
    const grp = new THREE.Group(); T.scene.add(grp);
    function squareBlock(p0, p1, outward, color, thick = 0.25) {
      // p0→p1 변에 붙는 정사각형 블록 (outward: 바깥 방향 단위벡터, xz 평면)
      const d = p1.clone().sub(p0); const len = d.length();
      const g = new THREE.BoxGeometry(len, thick, len);
      const m = new THREE.Mesh(g, mat.face(color, 0.6));
      const center = p0.clone().add(p1).multiplyScalar(0.5).add(outward.clone().multiplyScalar(len / 2));
      m.position.copy(center); m.position.y = thick / 2;
      m.rotation.y = -Math.atan2(d.z, d.x);
      const e = edges(g, COL.edge, 0.8); e.position.copy(m.position); e.rotation.copy(m.rotation);
      const grid = new THREE.GridHelper(len, Math.round(len), 0xFFFFFF, 0xFFFFFF); grid.material.transparent = true; grid.material.opacity = 0.35; grid.position.copy(m.position); grid.position.y = thick + 0.002; grid.rotation.y = m.rotation.y;
      const gg = new THREE.Group(); gg.add(m, e, grid); return gg;
    }
    function build(p) {
      T.clear(grp);
      const a = p.a, b = p.b, c = Math.sqrt(a * a + b * b);
      if (p.mode === 'squares') {
        T.scene.remove(...T.scene.children.filter(o => o.type === 'GridHelper'));
        T.scene.add(floorGrid(16, 16, -0.01));
        const A = new THREE.Vector3(0, 0, 0), B = new THREE.Vector3(a, 0, 0), C = new THREE.Vector3(0, 0, -b);
        // 삼각형
        const tri = polygonMesh([A, B, C], mat.face(COL.hi, 0.7)); tri.position.y = 0.01; grp.add(tri);
        grp.add(polyline([A, B, C], COL.edge, false, true));
        grp.add(squareBlock(A, B, new THREE.Vector3(0, 0, 1), COL.face));      // a² (AB 변, 앞쪽)
        grp.add(squareBlock(C, A, new THREE.Vector3(-1, 0, 0), COL.face2));    // b² (CA 변, 왼쪽)
        const out = new THREE.Vector3(b, 0, a).normalize();                       // BC 변 바깥
        grp.add(squareBlock(B, C, out, COL.face3));                               // c²
        const la = label(`a² = ${a * a}`, { size: 0.7 }); la.position.set(a / 2, 0.6, a / 2 + 0.3); grp.add(la);
        const lb = label(`b² = ${b * b}`, { size: 0.7 }); lb.position.set(-b / 2 - 0.3, 0.6, -b / 2); grp.add(lb);
        const mid = B.clone().add(C).multiplyScalar(0.5).add(out.clone().multiplyScalar(c / 2)); const lc = label(`c² = ${fmt(c * c)}`, { size: 0.8 }); lc.position.set(mid.x, 0.7, mid.z); grp.add(lc);
        T.orbit.target.set(a / 2 - 0.5, 0, -b / 2 + 0.5);
        ctx.hud([`직각삼각형 a=${a}, b=${b}`, `a² + b² = ${a * a} + ${b * b} = <b>${a * a + b * b}</b> = c²`, `c = √${a * a + b * b} = <b>${fmt(c, 3)}</b>${Number.isInteger(c) ? ' (피타고라스 수!)' : ''}`]);
      } else {
        T.scene.remove(...T.scene.children.filter(o => o.type === 'GridHelper'));
        T.scene.add(floorGrid(12, 12, -0.01));
        const h = p.c;
        const g = new THREE.BoxGeometry(a, h, b); g.translate(a / 2, h / 2, -b / 2);
        grp.add(new THREE.Mesh(g, mat.face(COL.face, 0.25))); grp.add(edges(g, COL.edge));
        const O = new THREE.Vector3(0, 0, 0), P = new THREE.Vector3(a, 0, -b), Q = new THREE.Vector3(a, h, -b);
        grp.add(polyline([O, P], COL.face2)); grp.add(polyline([O, Q], COL.hi)); grp.add(polyline([P, Q], COL.face3, true));
        const tri = polygonMesh([O, P, Q], mat.face(COL.hi, 0.35)); grp.add(tri);
        const d1 = Math.sqrt(a * a + b * b), d2 = Math.sqrt(a * a + b * b + h * h);
        const l1 = label(`밑면 대각선 √(a²+b²) = ${fmt(d1)}`, { size: 0.75, color: '#60A5FA' }); l1.position.set(a / 2, -0.4, -b / 2); grp.add(l1);
        const l2 = label(`대각선 √(a²+b²+c²) = ${fmt(d2)}`, { size: 0.8, color: '#F59E0B' }); l2.position.set(a / 2, h / 2 + 0.5, -b / 2); grp.add(l2);
        T.orbit.target.set(a / 2, h / 2, -b / 2);
        ctx.hud([`직육면체 a=${a}, b=${b}, c=${h}`, `밑면 대각선² = a² + b² = <b>${a * a + b * b}</b>`, `대각선² = (밑면 대각선)² + c² = ${a * a + b * b} + ${h * h} = <b>${a * a + b * b + h * h}</b>`, `대각선 = <b>${fmt(d2, 3)}</b> — 피타고라스를 두 번 쓴다`]);
      }
    }
    return {
      controls: [
        { type: 'seg', key: 'mode', options: [['squares', '세 정사각형'], ['box', '직육면체 대각선']] },
        { type: 'range', key: 'a', label: 'a', min: 1, max: 6, step: 1 }, { type: 'range', key: 'b', label: 'b', min: 1, max: 6, step: 1 }, { type: 'range', key: 'c', label: 'c(높이)', min: 1, max: 6, step: 1 }
      ],
      update: build, dispose: () => T.dispose(),
      describe: p => p.mode === 'squares' ? `피타고라스 a=${p.a}, b=${p.b}` : `직육면체 ${p.a}×${p.b}×${p.c}의 대각선`
    };
  }
  pytha.defaults = { mode: 'squares', a: 3, b: 4, c: 2 };
  pytha.presets = { squares: { mode: 'squares', a: 3, b: 4 }, s512: { mode: 'squares', a: 5, b: 12 }, box: { mode: 'box', a: 3, b: 4, c: 2 } };
  VIZ.register('pytha3d', pytha);

  /* ───── 8. 닮음비 → 넓이비 · 부피비 ───── */
  function similar(ctx) {
    const T = H.three(ctx.container, { dist: 12, phi: 1.05 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(floorGrid(16, 16, -0.01));
    function build(p) {
      T.clear(grp);
      const k = Math.round(p.k);
      const g1 = new THREE.BoxGeometry(1, 1, 1); g1.translate(-2.5, 0.5, 0);
      grp.add(new THREE.Mesh(g1, mat.face(COL.face, 0.6))); grp.add(edges(g1));
      const l1 = label('1', { size: 0.6 }); l1.position.set(-2.5, 1.5, 0); grp.add(l1);
      const gap = p.explode ? 0.12 : 0;
      const off = k * (1 + gap) / 2;
      for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) {
        const outer = x === 0 || y === 0 || z === 0 || x === k - 1 || y === k - 1 || z === k - 1;
        if (!p.explode && !outer) continue;
        const g = new THREE.BoxGeometry(1, 1, 1);
        g.translate(1.5 + x * (1 + gap) - off + k / 2, y * (1 + gap) + 0.5, z * (1 + gap) - off + k / 2 - k / 2);
        grp.add(new THREE.Mesh(g, mat.face(x === 0 && y === 0 && z === 0 ? COL.hi : COL.face2, 0.55))); grp.add(edges(g, COL.edge, 0.7));
      }
      const l2 = label(`${k}`, { size: 0.6 }); l2.position.set(1.5 + k / 2, k * (1 + gap) + 0.6, 0); grp.add(l2);
      T.orbit.target.set(0.5, k / 2, 0);
      ctx.hud([`닮음비 1 : <b>${k}</b>`, `한 면의 넓이비 1 : ${k}² = 1 : <b>${k * k}</b>`, `겉넓이비 6 : ${6 * k * k} = 1 : <b>${k * k}</b>`, `부피비 1 : ${k}³ = 1 : <b>${k ** 3}</b>  (작은 정육면체 ${k ** 3}개)`]);
    }
    return {
      controls: [{ type: 'range', key: 'k', label: '닮음비 k', min: 1, max: 5, step: 1 }, { type: 'check', key: 'explode', label: '낱개로 분해' }],
      update: build, dispose: () => T.dispose(), describe: p => `닮음비 1:${Math.round(p.k)} 정육면체 비교`
    };
  }
  similar.defaults = { k: 2, explode: false };
  similar.presets = { k2: { k: 2 }, k3: { k: 3 }, exploded: { k: 3, explode: true } };
  VIZ.register('similar3d', similar);

  /* ───── 9. 공간좌표·공간벡터 ───── */
  function space(ctx) {
    const T = H.three(ctx.container, { dist: 11, phi: 1.1, theta: 0.8 });
    const grp = new THREE.Group(); T.scene.add(grp); T.scene.add(axes(4)); T.scene.add(floorGrid(8, 8, 0));
    function build(p) {
      T.clear(grp);
      const P = new THREE.Vector3(p.x, p.y, p.z);
      grp.add(dot(P, COL.hi, 0.1));
      const lp = label(`P(${p.x}, ${p.y}, ${p.z})`, { size: 0.8, color: '#F59E0B' }); lp.position.copy(P).add(new THREE.Vector3(0, 0.45, 0)); grp.add(lp);
      // 직육면체 보조선 (원점-P)
      const box = new THREE.BoxGeometry(Math.abs(p.x) || 0.001, Math.abs(p.y) || 0.001, Math.abs(p.z) || 0.001); box.translate(p.x / 2, p.y / 2, p.z / 2);
      grp.add(new THREE.Mesh(box, mat.face(COL.face, 0.08))); grp.add(edges(box, COL.axis, 0.6));
      const foot = new THREE.Vector3(p.x, 0, p.z);
      grp.add(polyline([P, foot], COL.axis, true)); grp.add(polyline([foot, [p.x, 0, 0]], COL.axis, true)); grp.add(polyline([foot, [0, 0, p.z]], COL.axis, true));
      if (p.vector) grp.add(new THREE.ArrowHelper(P.clone().normalize(), new THREE.Vector3(0, 0, 0), P.length(), COL.hi, 0.35, 0.18));
      const lines = [`P(${p.x}, ${p.y}, ${p.z})`, `|OP| = √(x²+y²+z²) = √${p.x * p.x + p.y * p.y + p.z * p.z} = <b>${fmt(P.length(), 3)}</b>`];
      if (p.second) {
        const Q = new THREE.Vector3(p.qx, p.qy, p.qz); grp.add(dot(Q, COL.face2, 0.1)); grp.add(polyline([P, Q], COL.face2));
        const lq = label(`Q(${p.qx}, ${p.qy}, ${p.qz})`, { size: 0.8, color: '#60A5FA' }); lq.position.copy(Q).add(new THREE.Vector3(0, 0.45, 0)); grp.add(lq);
        if (p.vector) grp.add(new THREE.ArrowHelper(Q.clone().sub(P).normalize(), P, Q.distanceTo(P), COL.face2, 0.35, 0.18));
        const d = Q.distanceTo(P); lines.push(`PQ = √((Δx)²+(Δy)²+(Δz)²) = <b>${fmt(d, 3)}</b>`, `벡터 PQ = (${p.qx - p.x}, ${p.qy - p.y}, ${p.qz - p.z})`);
        const M = P.clone().add(Q).multiplyScalar(0.5); grp.add(dot(M, COL.green, 0.07)); lines.push(`중점 (${fmt(M.x, 1)}, ${fmt(M.y, 1)}, ${fmt(M.z, 1)})`);
      }
      if (p.plane) {
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), mat.face(COL.face3, 0.2)); pm.position.y = p.y; pm.rotation.x = -Math.PI / 2; grp.add(pm);
        lines.push(`평면 y = ${p.y} (xz평면에 평행)`);
      }
      ctx.hud(lines);
    }
    return {
      controls: [
        { type: 'range', key: 'x', label: 'x', min: -4, max: 4, step: 1 }, { type: 'range', key: 'y', label: 'y', min: -4, max: 4, step: 1 }, { type: 'range', key: 'z', label: 'z', min: -4, max: 4, step: 1 },
        { type: 'check', key: 'vector', label: '벡터로' }, { type: 'check', key: 'second', label: '점 Q' }, { type: 'range', key: 'qx', label: 'Qx', min: -4, max: 4, step: 1 }, { type: 'range', key: 'qy', label: 'Qy', min: -4, max: 4, step: 1 }, { type: 'range', key: 'qz', label: 'Qz', min: -4, max: 4, step: 1 },
        { type: 'check', key: 'plane', label: '평면 y=상수' }
      ],
      update: build, dispose: () => T.dispose(), describe: p => `공간의 점 P(${p.x},${p.y},${p.z})` + (p.second ? `, Q(${p.qx},${p.qy},${p.qz})` : '')
    };
  }
  space.defaults = { x: 3, y: 2, z: 2, vector: false, second: false, qx: -2, qy: 3, qz: -1, plane: false };
  space.presets = { point: {}, vector: { vector: true }, two: { second: true, vector: true }, plane: { plane: true } };
  VIZ.register('space', space);

  /* ───── 10. 회전체 부피 — 원판 쌓기 (적분) ───── */
  function disc(ctx) {
    const T = H.three(ctx.container, { dist: 9, phi: 1.2, theta: 0.9 });
    const grp = new THREE.Group(); T.scene.add(grp);
    const F = { lin: { name: 'y = x (원뿔)', f: x => x, exact: b => Math.PI * b ** 3 / 3, tex: 'π∫x²dx = πb³/3' }, sq: { name: 'y = x²', f: x => x * x, exact: b => Math.PI * b ** 5 / 5, tex: 'π∫x⁴dx = πb⁵/5' }, sqrt: { name: 'y = √x', f: x => Math.sqrt(x), exact: b => Math.PI * b * b / 2, tex: 'π∫x dx = πb²/2' }, const: { name: 'y = 1 (원기둥)', f: () => 1, exact: b => Math.PI * b, tex: 'π∫1 dx = πb' }, circ: { name: 'y = √(1−(x−1)²) (구)', f: x => Math.sqrt(Math.max(0, 1 - (x - 1) ** 2)), exact: () => 4 * Math.PI / 3, tex: 'π∫(1−(x−1)²)dx = 4π/3' } };
    function build(p) {
      T.clear(grp);
      const fn = F[p.f]; const b = p.f === 'circ' ? 2 : p.b; const n = Math.round(p.n);
      const sc = 2.2 / Math.max(1, b);
      // x축을 따라 회전. 표시는 x→화면 x, y→ 반지름
      grp.add(new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(-0.5, 0, 0), b * sc + 1.6, 0xF87171, 0.25, 0.12));
      const cur = []; for (let i = 0; i <= 80; i++) { const x = b * i / 80; cur.push([x * sc, fn.f(x) * sc, 0]); }
      grp.add(polyline(cur, COL.hi)); grp.add(polyline(cur.map(q => [q[0], -q[1], 0]), COL.hi, true));
      let sum = 0; const dx = b / n;
      for (let i = 0; i < n; i++) {
        const x = (i + (p.mid ? 0.5 : 1)) * dx; const r = fn.f(x); sum += Math.PI * r * r * dx;
        const g = new THREE.CylinderGeometry(r * sc, r * sc, dx * sc, 40, 1); g.rotateZ(-Math.PI / 2); g.translate((i + 0.5) * dx * sc, 0, 0);
        grp.add(new THREE.Mesh(g, mat.face(i % 2 ? COL.face : COL.face2, 0.5))); grp.add(edges(g, COL.edge, 0.5, 40));
      }
      if (p.smooth) { const pts = []; for (let i = 0; i <= 60; i++) { const x = b * i / 60; pts.push(new THREE.Vector2(Math.max(0.001, fn.f(x) * sc), x * sc)); } const lg = new THREE.LatheGeometry(pts, 48); lg.rotateZ(-Math.PI / 2); grp.add(new THREE.Mesh(lg, mat.face(COL.face3, 0.25))); }
      T.orbit.target.set(b * sc / 2, 0, 0);
      const ex = fn.exact(b);
      ctx.hud([`<b>${fn.name}</b>, 0 ≤ x ≤ ${b}, x축 둘레로 회전`, `원판 ${n}개: 반지름 f(xᵢ), 두께 Δx = ${fmt(dx, 3)}`, `Σ π f(xᵢ)² Δx = <b>${fmt(sum, 3)}</b>`, `정확한 값 ${fn.tex} = <b>${fmt(ex, 3)}</b>`, `오차 ${fmt(Math.abs(sum - ex) / ex * 100, 1)}% — n을 키우면 0으로`]);
    }
    return {
      controls: [
        { type: 'select', key: 'f', label: '곡선', options: Object.entries(F).map(([k, v]) => [k, v.name]) },
        { type: 'range', key: 'n', label: '원판 수 n', min: 2, max: 60, step: 1 }, { type: 'range', key: 'b', label: '구간 끝 b', min: 1, max: 3, step: 0.5, fmt: v => fmt(v, 1) },
        { type: 'check', key: 'mid', label: '중점 사용' }, { type: 'check', key: 'smooth', label: '실제 회전체' }
      ],
      update: build, dispose: () => T.dispose(), describe: p => `${F[p.f].name}을 x축 둘레로 회전, 원판 ${Math.round(p.n)}개로 근사`
    };
  }
  disc.defaults = { f: 'lin', n: 8, b: 2, mid: false, smooth: false };
  disc.presets = { cone: { f: 'lin' }, sphere: { f: 'circ' }, parab: { f: 'sq' }, fine: { f: 'sq', n: 40 } };
  VIZ.register('disc', disc);
})();
