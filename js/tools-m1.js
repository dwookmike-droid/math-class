/* 수학 3D 튜터 — 예비중1 조작 도구 (12월 확정본 T01·T02·T07·T08·T11 + 1~2월 셈돌·식 타일·좌표 찍기)
   모든 도구는 상태를 ctx.params 하나에만 둔다 → VIZ.getState()/setParams() 로 두 기기가 맞춰진다.
   손가락 조작 기준: 버튼·칸 44px 이상, 드래그 없이 탭으로 끝까지. */
(function () {
  'use strict';
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const isPrime = n => { if (n < 2 || n !== Math.floor(n)) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const divisors = n => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
  const factorize = n => { const f = []; let m = n; for (let d = 2; d * d <= m; d++) while (m % d === 0) { f.push(d); m /= d; } if (m > 1) f.push(m); return f; };
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const sup = n => String(n).split('').map(c => SUP[c]).join('');
  const powForm = fs => { const c = {}; fs.forEach(x => c[x] = (c[x] || 0) + 1); return Object.keys(c).map(Number).sort((a, b) => a - b).map(p => c[p] > 1 ? p + sup(c[p]) : String(p)).join(' × '); };
  const prod = a => a.reduce((x, y) => x * y, 1);
  const parseNums = s => (String(s || '').match(/-?\d+/g) || []).map(Number);
  function numInput(value, onSet, { min = -999, max = 999, label = '' } = {}) {
    const w = el('div', 'tl-num');
    if (label) w.appendChild(el('span', 'tl-num-lab', label));
    const minus = el('button', 'tl-btn', '−'); minus.type = 'button';
    const inp = el('input', 'tl-input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.value = value; inp.setAttribute('aria-label', label || '수');
    const plus = el('button', 'tl-btn', '+'); plus.type = 'button';
    const set = v => { v = Math.max(min, Math.min(max, Math.round(v))); if (isFinite(v)) onSet(v); };
    minus.onclick = () => set((parseInt(inp.value, 10) || 0) - 1);
    plus.onclick = () => set((parseInt(inp.value, 10) || 0) + 1);
    inp.onchange = () => set(parseInt(inp.value, 10));
    inp.onkeydown = e => { if (e.key === 'Enter') { inp.blur(); set(parseInt(inp.value, 10)); } };
    w.append(minus, inp, plus); return w;
  }
  function shell(ctx, title) {
    const root = el('div', 'tool'); ctx.container.appendChild(root);
    const head = el('div', 'tool-head'); head.appendChild(el('span', 'tool-tag', title));
    const bar = el('div', 'tool-bar'); head.appendChild(bar);
    const body = el('div', 'tool-body'); const foot = el('div', 'tool-foot');
    root.append(head, body, foot);
    return { root, bar, body, foot, clear() { bar.innerHTML = ''; body.innerHTML = ''; foot.innerHTML = ''; } };
  }
  const changed = ctx => ctx.emit();
  // 숫자 뒤 조사: 끝자리 읽기(영·일·삼·육·칠·팔·십…)에 받침이 있으면 앞 것. jp 는 조사만, jo 는 수+조사
  const jp = (n, a, b) => [0, 1, 3, 6, 7, 8].includes(Math.abs(n) % 10) ? a : b;
  const jo = (n, a, b) => n + jp(n, a, b);

  /* ═════ T01 직사각형 배열 ═════ */
  function rectarray(ctx) {
    const S = shell(ctx, '직사각형 만들기');
    function render() {
      const p = ctx.params; const n = p.n; S.clear();
      S.bar.appendChild(numInput(n, v => { p.n = Math.max(1, Math.min(60, v)); p.w = 0; p.found = []; render(); changed(ctx); }, { min: 1, max: 60, label: '타일' }));
      // 가로 고르기
      const pick = el('div', 'tl-row tl-wrap'); pick.appendChild(el('span', 'tl-lab', '한 줄에 놓을 타일 수:'));
      for (let w = 1; w <= n; w++) {
        const b = el('button', 'tl-chip', String(w)); b.type = 'button';
        if (p.found.includes(w)) b.classList.add('ok'); if (p.w === w) b.classList.add('on');
        b.onclick = () => { p.w = w; if (n % w === 0 && !p.found.includes(w)) p.found = p.found.concat(w).sort((a, b) => a - b); render(); changed(ctx); };
        pick.appendChild(b);
      }
      S.body.appendChild(pick);
      // 타일 그림
      const area = el('div', 'tl-tiles');
      if (p.w) {
        const w = p.w, full = Math.floor(n / w), left = n % w; const rows = full + (left ? 1 : 0);
        const size = Math.max(14, Math.min(46, Math.floor(Math.min(620 / w, 260 / rows))));
        area.style.gridTemplateColumns = `repeat(${w}, ${size}px)`;
        for (let i = 0; i < n; i++) { const t = el('div', 'tl-tile' + (left && i >= full * w ? ' bad' : '')); t.style.width = t.style.height = size + 'px'; area.appendChild(t); }
        S.body.appendChild(area);
        S.body.appendChild(el('div', 'tl-say ' + (left ? 'bad' : 'ok'), left ? `한 줄에 ${w}개씩 놓으면 ${left}개가 남아서 직사각형이 안 돼요. (${jo(n, '은', '는')} ${w}${[0, 3, 6].includes(w % 10) ? '으로' : '로'} 나누어떨어지지 않아요)` : `한 줄에 ${w}개씩 ${n / w}줄, 직사각형이 돼요. ${w} × ${n / w} = ${n} 이니까 ${jo(w, '과', '와')} ${jo(n / w, '은', '는')} ${n}의 약수예요.`));
      } else S.body.appendChild(el('div', 'tl-say', `정사각형 타일 ${n}개로 빈칸 없는 직사각형을 만들어 봐요. 위 숫자는 한 줄에 놓을 타일 수예요. 숫자를 하나씩 눌러서 직사각형이 되는 수를 모두 찾아요.`));
      // 찾은 것
      const all = divisors(n); const done = all.every(d => p.found.includes(d));
      const f = el('div', 'tl-row');
      f.appendChild(el('span', 'tl-lab', `직사각형이 된 수: ${p.found.length ? p.found.join(', ') : '아직 없음'}`));
      if (done) f.appendChild(el('span', 'tl-badge', n === 1 ? '타일 1개는 모양이 한 가지뿐이에요. 약수가 1개라서 1은 소수가 아니에요' : all.length === 2 ? `한 줄로만 놓을 수 있어요. 약수가 1과 ${n} 두 개뿐이니 ${jo(n, '은', '는')} 소수예요` : `다 찾았어요. ${n}의 약수는 ${all.join(', ')}, ${all.length}개라서 ${jo(n, '은', '는')} 합성수예요`));
      else if (ctx.params.reveal) f.appendChild(el('span', 'tl-badge dim', `아직 ${all.length - p.found.length}개 더 있어요`));
      S.foot.appendChild(f);
    }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `타일 ${p.n}개 직사각형 배열, 찾은 가로 ${p.found.join(',')}` };
  }
  rectarray.defaults = { n: 12, w: 0, found: [], reveal: false };
  rectarray.presets = { n12: { n: 12, w: 0, found: [] }, n13: { n: 13, w: 0, found: [] }, n30: { n: 30, w: 0, found: [] } };
  VIZ.register('rectarray', rectarray);

  /* ═════ T02 소수 체 ═════ */
  function sieve(ctx) {
    const S = shell(ctx, '소수 거르기 표');
    function render() {
      const p = ctx.params; S.clear();
      const seg = el('div', 'seg');
      [['sieve', '표에서 소수 찾기'], ['check', '숙제 확인']].forEach(([v, t]) => { const b = el('button', p.mode === v ? 'on' : '', t); b.type = 'button'; b.onclick = () => { p.mode = v; p.show = false; render(); changed(ctx); }; seg.appendChild(b); });
      S.bar.appendChild(seg);
      const rs = el('div', 'seg');
      [[1, '1~50'], [51, '51~100'], [0, '1~100']].forEach(([v, t]) => { const b = el('button', p.from === v ? 'on' : '', t); b.type = 'button'; b.onclick = () => { p.from = v; render(); changed(ctx); }; rs.appendChild(b); });
      S.bar.appendChild(rs);
      const reset = el('button', 'tl-btn sm', '처음부터'); reset.type = 'button'; reset.onclick = () => { p.circled = []; p.crossed = []; p.marked = []; p.show = false; render(); changed(ctx); }; S.bar.appendChild(reset);
      const lo = p.from === 51 ? 51 : 1, hi = p.from === 1 ? 50 : 100;
      const grid = el('div', 'tl-sieve');
      for (let k = lo; k <= hi; k++) {
        const b = el('button', 'sv', String(k)); b.type = 'button';
        if (p.mode === 'sieve') {
          if (p.circled.includes(k)) b.classList.add('circ'); else if (p.crossed.includes(k)) b.classList.add('x');
          if (k === 1) b.classList.add('x');
          b.onclick = () => {
            if (k === 1 || p.crossed.includes(k) || p.circled.includes(k)) return;
            p.circled = p.circled.concat(k); const add = []; for (let m = k * 2; m <= 100; m += k) if (!p.crossed.includes(m)) add.push(m);
            p.crossed = p.crossed.concat(add); p.last = k; render(); changed(ctx);
          };
        } else {
          const mine = p.marked.includes(k), pr = isPrime(k);
          if (mine) b.classList.add('circ');
          if (p.show) { if (mine && !pr) b.classList.add('wrong'); if (!mine && pr) b.classList.add('miss'); }
          b.onclick = () => { p.marked = mine ? p.marked.filter(x => x !== k) : p.marked.concat(k); p.show = false; render(); changed(ctx); };
        }
        grid.appendChild(b);
      }
      S.body.appendChild(grid);
      const f = el('div', 'tl-row');
      if (p.mode === 'sieve') {
        const left = []; for (let k = 2; k <= 100; k++) if (!p.crossed.includes(k) && !p.circled.includes(k)) left.push(k);
        f.appendChild(el('span', 'tl-lab', p.last ? `${p.last}에 동그라미를 치고, ${p.last}의 배수를 모두 지웠어요. 이제 안 지워진 수 중 가장 작은 수를 눌러요. ` : '2를 먼저 눌러요. 누른 수는 동그라미로 남고, 그 수의 배수(2배, 3배 …)는 모두 지워져요. 그다음엔 안 지워진 수 중 가장 작은 수를 눌러요.'));
        if (p.circled.length && left.length && left[0] * left[0] > 100) f.appendChild(el('span', 'tl-badge', `다음 수 ${jo(left[0], '은', '는')} ${left[0]}×${left[0]} = ${left[0] * left[0]}로 100보다 커서, 더 지울 배수가 없어요. 남은 수는 모두 소수예요`));
      } else {
        const btn = el('button', 'tl-btn primary', '검사'); btn.type = 'button'; btn.onclick = () => { p.show = true; render(); changed(ctx); }; f.appendChild(btn);
        if (p.show) {
          const inR = k => k >= lo && k <= hi; const wrong = p.marked.filter(k => inR(k) && !isPrime(k)); const miss = []; for (let k = lo; k <= hi; k++) if (isPrime(k) && !p.marked.includes(k)) miss.push(k);
          f.appendChild(el('span', 'tl-lab', wrong.length + miss.length === 0 ? '모두 맞았어요.' : `소수가 아닌데 골랐어요: ${wrong.join(', ') || '없음'} · 빠뜨린 소수: ${miss.join(', ') || '없음'}`));
          if (wrong.length) f.appendChild(el('span', 'tl-badge dim', '이 수들은 소수가 아니에요: ' + wrong.map(k => { const d = factorize(k)[0]; return `${k} = ${d} × ${k / d}`; }).join(' · ')));
        } else f.appendChild(el('span', 'tl-lab', '숙제에서 소수라고 적은 수를 똑같이 눌러 표시한 뒤 「검사」를 눌러요.'));
      }
      S.foot.appendChild(f);
    }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `소수 거르기 표 ${p.mode}` };
  }
  sieve.defaults = { mode: 'sieve', from: 0, circled: [], crossed: [], marked: [], show: false, last: 0 };
  sieve.presets = { sieve: { mode: 'sieve', from: 0 }, check51: { mode: 'check', from: 51, marked: [], show: false } };
  VIZ.register('sieve', sieve);

  /* ═════ T07 소인수 나무 ═════ */
  // 나무: { v, k:[left,right] | null }
  function factortree(ctx) {
    const S = shell(ctx, '쪼개기 나무 (소인수분해)');
    const leaves = (t, out = []) => { if (t.k) { leaves(t.k[0], out); leaves(t.k[1], out); } else out.push(t); return out; };
    const nodeAt = (t, path) => path.reduce((n, i) => n.k[i], t);
    function layout(t) { // 잎 순서로 x, 깊이로 y
      let x = 0; const out = []; let maxD = 0;
      (function walk(n, d, path) { maxD = Math.max(maxD, d); if (n.k) { const a = walk(n.k[0], d + 1, path.concat(0)), b = walk(n.k[1], d + 1, path.concat(1)); const nx = (a + b) / 2; out.push({ n, d, x: nx, path, kids: [a, b] }); return nx; } const nx = x++; out.push({ n, d, x: nx, path }); return nx; })(t, 0, []);
      return { nodes: out, W: Math.max(1, x), D: maxD };
    }
    function render() {
      const p = ctx.params; S.clear();
      S.bar.appendChild(numInput(p.tree.v, v => { p.tree = { v: Math.max(2, Math.min(999, v)), k: null }; p.sel = ''; render(); changed(ctx); }, { min: 2, max: 999, label: '수' }));
      const again = el('button', 'tl-btn sm', '처음부터 다른 방법으로 쪼개기'); again.type = 'button';
      again.onclick = () => { const ls = leaves(p.tree); if (ls.every(l => isPrime(l.v))) p.done = p.done.concat(powForm(ls.map(l => l.v))).slice(-4); p.tree = { v: p.tree.v, k: null }; p.sel = ''; render(); changed(ctx); };
      S.bar.appendChild(again);
      const L = layout(p.tree);
      const W = Math.max(320, L.W * 84), H = (L.D + 1) * 82 + 14;
      const svgNS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'tl-tree');
      const px = x => (x + 0.5) * W / L.W, py = d => 38 + d * 82;
      for (const q of L.nodes) if (q.kids) for (const kx of q.kids) { const ln = document.createElementNS(svgNS, 'line'); ln.setAttribute('x1', px(q.x)); ln.setAttribute('y1', py(q.d) + 28); ln.setAttribute('x2', px(kx)); ln.setAttribute('y2', py(q.d + 1) - 28); ln.setAttribute('class', 'edge'); svg.appendChild(ln); }
      for (const q of L.nodes) {
        const leaf = !q.n.k, pr = isPrime(q.n.v), key = 'r' + q.path.join('');  // 뿌리도 빈 문자열이 되지 않게
        const g = document.createElementNS(svgNS, 'g'); g.setAttribute('class', 'nd' + (leaf ? (pr ? ' prime' : ' open') : '') + (p.sel === key && leaf ? ' sel' : ''));
        const c = document.createElementNS(svgNS, 'circle'); c.setAttribute('cx', px(q.x)); c.setAttribute('cy', py(q.d)); c.setAttribute('r', 28);
        const tx = document.createElementNS(svgNS, 'text'); tx.setAttribute('x', px(q.x)); tx.setAttribute('y', py(q.d) + 7); tx.textContent = q.n.v;
        g.append(c, tx);
        if (leaf && !pr) { g.style.cursor = 'pointer'; g.addEventListener('click', () => { p.sel = key; p.msg = ''; render(); changed(ctx); }); }
        svg.appendChild(g);
      }
      svg.style.maxWidth = (L.W * 110) + 'px'; svg.style.maxHeight = (H * 1.1) + 'px';
      const wrap = el('div', 'tl-treewrap'); wrap.appendChild(svg); S.body.appendChild(wrap);
      const f = el('div', 'tl-row');
      const ls = leaves(p.tree);
      if (p.sel) {
        const node = nodeAt(p.tree, p.sel.slice(1).split('').filter(Boolean).map(Number));
        if (node && !node.k) {
          f.appendChild(el('span', 'tl-lab', `${node.v} = `));
          const inp = el('input', 'tl-input'); inp.inputMode = 'numeric'; inp.placeholder = '?'; f.appendChild(inp);
          f.appendChild(el('span', 'tl-lab', ' × ?   (? 는 저절로 계산돼요)'));
          const go = el('button', 'tl-btn primary', '쪼개기'); go.type = 'button';
          const split = () => { const a = parseInt(inp.value, 10); if (!(a > 1 && a < node.v)) { p.msg = `1과 ${jo(node.v, '은', '는')} 넣을 수 없어요. 그 사이의 수를 넣어요.`; render(); return; } if (node.v % a) { p.msg = `${jo(node.v, '은', '는')} ${a}${[0, 3, 6].includes(a % 10) ? '으로' : '로'} 나누어떨어지지 않아요. 다른 수를 넣어요.`; render(); return; } node.k = [{ v: a, k: null }, { v: node.v / a, k: null }]; p.sel = ''; p.msg = ''; render(); changed(ctx); };
          go.onclick = split; inp.onkeydown = e => { if (e.key === 'Enter') split(); };
          f.appendChild(go); setTimeout(() => { if (!('ontouchstart' in window)) inp.focus(); }, 0);
        }
      } else if (ls.every(l => isPrime(l.v))) {
        f.appendChild(el('span', 'tl-badge', `끝에 소수만 남았어요. 모아 쓰면 ${p.tree.v} = ${powForm(ls.map(l => l.v))}`));
      } else f.appendChild(el('span', 'tl-lab', '주황 동그라미 수는 더 쪼갤 수 있어요. 눌러서 두 수의 곱으로 나눠요. 초록 동그라미는 소수라서 더 쪼갤 수 없어요.'));
      if (p.msg) f.appendChild(el('span', 'tl-badge bad', p.msg));
      S.foot.appendChild(f);
      if (p.done.length) S.foot.appendChild(el('div', 'tl-lab dim', '앞에서 쪼갠 결과: ' + p.done.join('  ·  ')));
    }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `${p.tree.v} 소인수 나무` };
  }
  factortree.defaults = { tree: { v: 60, k: null }, sel: '', msg: '', done: [] };
  factortree.presets = { n60: { tree: { v: 60, k: null }, sel: '', done: [] }, n72: { tree: { v: 72, k: null }, sel: '', done: [] }, n48: { tree: { v: 48, k: null }, sel: '', done: [] } };
  VIZ.register('factortree', factortree);

  /* ═════ T08 소인수 벤 그림 ═════ */
  function primevenn(ctx) {
    const S = shell(ctx, '소인수 벤 그림');
    function render() {
      const p = ctx.params; S.clear();
      S.bar.appendChild(numInput(p.a, v => { p.a = Math.max(2, Math.min(999, v)); p.show = false; render(); changed(ctx); }, { min: 2, max: 999, label: 'A' }));
      S.bar.appendChild(numInput(p.b, v => { p.b = Math.max(2, Math.min(999, v)); p.show = false; render(); changed(ctx); }, { min: 2, max: 999, label: 'B' }));
      const box = el('div', 'tl-venn');
      const svgNS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', '0 0 420 200'); svg.setAttribute('class', 'tl-vennsvg');
      [[150, 'ca'], [270, 'cb']].forEach(([cx, cl]) => { const c = document.createElementNS(svgNS, 'circle'); c.setAttribute('cx', cx); c.setAttribute('cy', 100); c.setAttribute('r', 92); c.setAttribute('class', cl); svg.appendChild(c); });
      const T = (x, y, s, cl) => { const t = document.createElementNS(svgNS, 'text'); t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('class', cl || ''); t.textContent = s; svg.appendChild(t); };
      T(70, 18, `A = ${p.a}`, 'lab'); T(350, 18, `B = ${p.b}`, 'lab');
      T(100, 106, (parseNums(p.onlyA).join(' ') || '·'), 'big'); T(210, 106, (parseNums(p.both).join(' ') || '·'), 'big'); T(320, 106, (parseNums(p.onlyB).join(' ') || '·'), 'big');
      box.appendChild(svg); S.body.appendChild(box);
      const ins = el('div', 'tl-row tl-wrap');
      [['onlyA', 'A에만 있는 소수 (왼쪽)'], ['both', 'A, B 둘 다에 있는 소수 (가운데)'], ['onlyB', 'B에만 있는 소수 (오른쪽)']].forEach(([k, t]) => {
        const w = el('label', 'tl-field'); w.appendChild(el('span', 'tl-lab', t));
        const inp = el('input', 'tl-input wide'); inp.inputMode = 'numeric'; inp.placeholder = '예: 2 3'; inp.value = p[k];
        inp.onchange = () => { p[k] = parseNums(inp.value).join(' '); p.show = false; render(); changed(ctx); };
        inp.onkeydown = e => { if (e.key === 'Enter') inp.onchange(); };
        w.appendChild(inp); ins.appendChild(w);
      });
      const chk = el('button', 'tl-btn primary', '검사'); chk.type = 'button'; chk.onclick = () => { p.show = true; render(); changed(ctx); }; ins.appendChild(chk);
      S.body.appendChild(ins);
      const f = el('div', 'tl-row tl-wrap');
      if (p.show) {
        const fa = factorize(p.a), fb = factorize(p.b);
        const A = parseNums(p.onlyA), B = parseNums(p.onlyB), C = parseNums(p.both);
        const same = (x, y) => x.slice().sort((m, n) => m - n).join() === y.slice().sort((m, n) => m - n).join();
        if (!A.length && !B.length && !C.length) { f.appendChild(el('span', 'tl-badge bad', '칸이 모두 비어 있어요. 소수를 써 넣은 뒤 「검사」를 눌러요.')); S.foot.appendChild(f); return; }
        const okA = same(A.concat(C), fa), okB = same(B.concat(C), fb), allPrime = A.concat(B, C).every(isPrime);
        if (okA && okB && allPrime) {
          const g = prod(C), l = prod(A.concat(B, C));
          f.appendChild(el('span', 'tl-badge', `가운데 칸의 수를 곱하면 ${g}. 이것이 최대공약수예요${C.length ? '' : ' (가운데가 비어서 최대공약수가 1, 두 수는 서로소예요)'}`));
          f.appendChild(el('span', 'tl-badge', `세 칸의 수를 모두 곱하면 ${l}. 이것이 최소공배수예요`));
        } else {
          const why = [];
          if (!allPrime) why.push('소수가 아닌 수가 들어 있어요. 칸에는 소수만 써요');
          if (!okA) why.push(`왼쪽 칸과 가운데 칸을 곱하면 ${prod(A.concat(C))}인데 A는 ${p.a}${jp(p.a, '이에요', '예요')}`);
          if (!okB) why.push(`오른쪽 칸과 가운데 칸을 곱하면 ${prod(B.concat(C))}인데 B는 ${p.b}${jp(p.b, '이에요', '예요')}`);
          f.appendChild(el('span', 'tl-badge bad', why.join(' · ')));
        }
      } else f.appendChild(el('span', 'tl-lab', 'A와 B를 각각 소수의 곱으로 나눠요. 두 수에 똑같이 있는 소수는 가운데 칸에 한 번만 쓰고, 나머지는 자기 쪽 칸에 써요. (예: 12 = 2×2×3, 18 = 2×3×3 이면 가운데 2 3, 왼쪽 2, 오른쪽 3)'));
      S.foot.appendChild(f);
    }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `${p.a}, ${p.b} 소인수 벤 그림` };
  }
  primevenn.defaults = { a: 12, b: 18, onlyA: '', both: '', onlyB: '', show: false };
  primevenn.presets = { p1218: { a: 12, b: 18, onlyA: '', both: '', onlyB: '', show: false }, p3648: { a: 36, b: 48, onlyA: '', both: '', onlyB: '', show: false }, p6084: { a: 60, b: 84, onlyA: '', both: '', onlyB: '', show: false } };
  VIZ.register('primevenn', primevenn);

  /* ═════ T11 수직선 조작기 (세로 온도계 / 가로) ═════ */
  function numline2(ctx) {
    const S = shell(ctx, '수직선');
    function render() {
      const p = ctx.params; S.clear();
      const seg = el('div', 'seg');
      [['v', '세로 (온도계)'], ['h', '가로']].forEach(([v, t]) => { const b = el('button', p.orient === v ? 'on' : '', t); b.type = 'button'; b.onclick = () => { p.orient = v; render(); changed(ctx); }; seg.appendChild(b); });
      S.bar.appendChild(seg);
      const add = el('div', 'tl-num'); const inp = el('input', 'tl-input'); inp.inputMode = 'numeric'; inp.placeholder = '예: -7'; inp.setAttribute('aria-label', '찍을 수');
      const ab = el('button', 'tl-btn primary', '찍기'); ab.type = 'button';
      const doAdd = () => { const v = parseInt(String(inp.value).replace('−', '-'), 10); if (!isFinite(v) || v < -p.R || v > p.R) return; if (!p.pts.includes(v)) p.pts = p.pts.concat(v).slice(-6); render(); changed(ctx); };
      ab.onclick = doAdd; inp.onkeydown = e => { if (e.key === 'Enter') doAdd(); };
      add.append(inp, ab); S.bar.appendChild(add);
      const neg = el('button', 'tl-btn sm', '음수로 바꾸기 (−)'); neg.type = 'button'; neg.onclick = () => { inp.value = String(inp.value).startsWith('-') ? String(inp.value).slice(1) : '-' + inp.value; }; S.bar.appendChild(neg);
      const absB = el('button', 'tl-btn sm' + (p.abs ? ' on' : ''), '0에서 거리 보기 (절댓값)'); absB.type = 'button'; absB.onclick = () => { p.abs = !p.abs; render(); changed(ctx); }; S.bar.appendChild(absB);
      const clr = el('button', 'tl-btn sm', '지우기'); clr.type = 'button'; clr.onclick = () => { p.pts = []; render(); changed(ctx); }; S.bar.appendChild(clr);
      // 그리기 (SVG)
      const svgNS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(svgNS, 'svg');
      const V = p.orient === 'v'; const Wd = V ? 300 : 760, Ht = V ? 420 : 170; svg.setAttribute('viewBox', `0 0 ${Wd} ${Ht}`); svg.setAttribute('class', 'tl-nl');
      const R = p.R; const pos = v => V ? (Ht - 24) - (v + R) / (2 * R) * (Ht - 48) : 24 + (v + R) / (2 * R) * (Wd - 48);
      const c0 = V ? 120 : 80;
      const mk = (tag, at) => { const e = document.createElementNS(svgNS, tag); for (const k in at) e.setAttribute(k, at[k]); svg.appendChild(e); return e; };
      if (V) mk('rect', { x: c0 - 9, y: 16, width: 18, height: Ht - 32, rx: 9, class: 'tube' });
      mk('line', V ? { x1: c0, y1: 20, x2: c0, y2: Ht - 20, class: 'axis' } : { x1: 16, y1: c0, x2: Wd - 16, y2: c0, class: 'axis' });
      for (let v = -R; v <= R; v++) {
        const q = pos(v), major = v % 5 === 0;
        mk('line', V ? { x1: c0 - (major ? 16 : 9), y1: q, x2: c0 + (major ? 16 : 9), y2: q, class: v === 0 ? 'tick zero' : 'tick' } : { x1: q, y1: c0 - (major ? 12 : 7), x2: q, y2: c0 + (major ? 12 : 7), class: v === 0 ? 'tick zero' : 'tick' });
        if (major || R <= 10) { const t = mk('text', V ? { x: c0 + 24, y: q + 5, class: 'num' } : { x: q, y: c0 + 30, class: 'num mid' }); t.textContent = (v > 0 ? '+' : '') + v + (V && p.unit ? '℃' : ''); }
      }
      p.pts.forEach((v, i) => {
        const q = pos(v); const col = ['a', 'b', 'c', 'd', 'e', 'f'][i % 6];
        if (p.abs) mk('line', V ? { x1: c0 - 30 - i * 7, y1: pos(0), x2: c0 - 30 - i * 7, y2: q, class: 'band ' + col } : { x1: pos(0), y1: c0 - 22 - i * 7, x2: q, y2: c0 - 22 - i * 7, class: 'band ' + col });
        mk('circle', V ? { cx: c0, cy: q, r: 9, class: 'pt ' + col } : { cx: q, cy: c0, r: 9, class: 'pt ' + col });
        const t = mk('text', V ? { x: c0 - 30 - p.pts.length * 7 - 6, y: q + 5, class: 'lab end ' + col } : { x: q, y: c0 - 30 - p.pts.length * 7, class: 'lab mid ' + col }); t.textContent = String(v).replace('-', '−') + (p.abs ? `  |${String(v).replace('-', '−')}| = ${Math.abs(v)}` : '');
      });
      const wrap = el('div', 'tl-nlwrap' + (V ? ' v' : '')); wrap.appendChild(svg); S.body.appendChild(wrap);
      const f = el('div', 'tl-row tl-wrap');
      if (p.pts.length >= 2) {
        const s = p.pts.slice().sort((a, b) => a - b);
        f.appendChild(el('span', 'tl-badge', s.map(x => String(x).replace('-', '−')).join(' < ')));
        const [x, y] = p.pts.slice(-2); if (x !== y) { const lo = Math.min(x, y), hi = Math.max(x, y); const mn = v => String(v).replace('-', '−'); f.appendChild(el('span', 'tl-lab', `${mn(lo)}${jp(lo, '이', '가')} ${mn(hi)}보다 작아요. ${V ? '더 아래' : '더 왼쪽'}에 있으니까요.` + (lo < 0 && Math.abs(lo) > Math.abs(hi) ? ` 0에서는 ${mn(lo)}${jp(lo, '이', '가')} 더 멀어요.` : ''))); }
      } else f.appendChild(el('span', 'tl-lab', '수를 쓰고 「찍기」를 누르면 점이 생겨요. 온도계는 위로, 가로 수직선은 오른쪽으로 갈수록 큰 수예요.'));
      S.foot.appendChild(f);
    }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `수직선 ${p.pts.join(', ')}` };
  }
  numline2.defaults = { orient: 'v', R: 10, pts: [], abs: false, unit: true };
  numline2.presets = { thermo: { orient: 'v', pts: [-3, -7], abs: false }, abs: { orient: 'h', pts: [-3, 3], abs: true } };
  VIZ.register('numline2', numline2);

  /* ═════ 1월 셈돌 (+/− 돌, 0 쌍 지우기) ═════ */
  function chips(ctx) {
    const S = shell(ctx, '바둑돌 셈');
    function render() {
      const p = ctx.params; S.clear();
      S.bar.appendChild(numInput(p.a, v => { p.a = Math.max(-9, Math.min(9, v)); reset(p); render(); changed(ctx); }, { min: -9, max: 9, label: '앞 수' }));
      const seg = el('div', 'seg'); [['add', '+'], ['sub', '−']].forEach(([v, t]) => { const b = el('button', p.op === v ? 'on' : '', t); b.type = 'button'; b.onclick = () => { p.op = v; reset(p); render(); changed(ctx); }; seg.appendChild(b); }); S.bar.appendChild(seg);
      S.bar.appendChild(numInput(p.b, v => { p.b = Math.max(-9, Math.min(9, v)); reset(p); render(); changed(ctx); }, { min: -9, max: 9, label: '뒤 수' }));
      // 판: pos, neg 개수
      const board = el('div', 'tl-chips');
      for (let i = 0; i < p.pos; i++) board.appendChild(el('div', 'chip pos' + (i < p.pairs ? ' gone' : ''), '+'));
      for (let i = 0; i < p.neg; i++) board.appendChild(el('div', 'chip neg' + (i < p.pairs ? ' gone' : ''), '−'));
      S.body.appendChild(board);
      const f = el('div', 'tl-row tl-wrap');
      const steps = el('div', 'tl-row');
      const nb = Math.abs(p.b), sb = p.b >= 0 ? '+' : '−';
      if (p.stage === 0) {
        f.appendChild(el('span', 'tl-lab', `앞 수 ${String(p.a).replace('-', '−')}: ` + (p.a > 0 ? `+ 돌 ${p.a}개를 놓았어요. ` : p.a < 0 ? `− 돌 ${-p.a}개를 놓았어요. ` : '돌을 놓지 않았어요. ') + '(+ 돌 하나는 +1, − 돌 하나는 −1) ' + (p.op === 'add' ? `이제 (${String(p.b).replace('-', '−')})${jp(p.b, '을', '를')} 더하려면 ${sb} 돌 ${nb}개를 더 놓아요.` : `이제 (${String(p.b).replace('-', '−')})${jp(p.b, '을', '를')} 빼려면 ${sb} 돌 ${nb}개를 가져가요.`)));
        const go = el('button', 'tl-btn primary', p.op === 'add' ? '돌 놓기' : '가져가기'); go.type = 'button';
        go.onclick = () => {
          if (p.op === 'add') { if (p.b >= 0) p.pos += nb; else p.neg += nb; p.stage = 2; }
          else { const have = p.b >= 0 ? p.pos : p.neg; if (have < nb) { const z = nb - have; p.pos += z; p.neg += z; p.zero = z; p.stage = 1; } else { if (p.b >= 0) p.pos -= nb; else p.neg -= nb; p.stage = 2; } }
          render(); changed(ctx);
        };
        f.appendChild(go);
      } else if (p.stage === 1) {
        f.appendChild(el('span', 'tl-lab', `가져갈 ${sb} 돌이 모자라요. + 돌과 − 돌을 한 쌍씩, ${p.zero}쌍 넣었어요. 한 쌍은 합이 0이라 값은 그대로예요. 이제 가져갈 수 있어요.`));
        const go = el('button', 'tl-btn primary', '가져가기'); go.type = 'button'; go.onclick = () => { if (p.b >= 0) p.pos -= nb; else p.neg -= nb; p.stage = 2; render(); changed(ctx); }; f.appendChild(go);
      } else if (p.stage === 2) {
        const k = Math.min(p.pos, p.neg);
        f.appendChild(el('span', 'tl-lab', k ? `+ 돌 하나와 − 돌 하나는 합하면 0이에요. 이런 짝 ${k}쌍을 지워요.` : '지울 짝이 없어요.'));
        const go = el('button', 'tl-btn primary', k ? '+ − 짝 지우기' : '결과 보기'); go.type = 'button'; go.onclick = () => { p.pairs = k; p.stage = 3; render(); changed(ctx); }; f.appendChild(go);
      } else {
        const res = p.op === 'add' ? p.a + p.b : p.a - p.b; const mm = v => v < 0 ? '−' + (-v) : '+' + v; const r0 = v => v < 0 ? '−' + (-v) : String(v);
        f.appendChild(el('span', 'tl-badge', `남은 돌: ${res > 0 ? '+ ' + res + '개' : res < 0 ? '− ' + (-res) + '개' : '없음'} → (${mm(p.a)}) ${p.op === 'add' ? '+' : '−'} (${mm(p.b)}) = ${r0(res)}`));
        if (p.op === 'sub') f.appendChild(el('span', 'tl-lab dim', `빼기는 빼는 수의 부호를 바꿔 더한 것과 같아요: (${mm(p.a)}) + (${mm(-p.b)}) = ${r0(res)}`));
      }
      S.foot.append(f, steps);
    }
    function reset(p) { p.pos = Math.max(0, p.a); p.neg = Math.max(0, -p.a); p.stage = 0; p.pairs = 0; p.zero = 0; }
    { const q = ctx.params; if (q.stage === 0 && q.pos - q.neg !== q.a) reset(q); }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `바둑돌 셈 (${p.a}) ${p.op === 'add' ? '+' : '−'} (${p.b})` };
  }
  chips.defaults = { a: 3, op: 'add', b: -5, pos: 3, neg: 0, stage: 0, pairs: 0, zero: 0 };
  chips.presets = { add: { a: 3, op: 'add', b: -5, pos: 3, neg: 0, stage: 0, pairs: 0, zero: 0 }, sub: { a: -2, op: 'sub', b: -4, pos: 0, neg: 2, stage: 0, pairs: 0, zero: 0 }, sub2: { a: 2, op: 'sub', b: 5, pos: 2, neg: 0, stage: 0, pairs: 0, zero: 0 } };
  VIZ.register('chips', chips);

  /* ═════ 2월 식 타일 (x 타일·1 타일, 동류항, 식의 값) ═════ */
  function algtiles(ctx) {
    const S = shell(ctx, '식 타일');
    const fmtE = (x, c) => { const t = []; if (x) t.push((x === 1 ? '' : x === -1 ? '−' : String(x).replace('-', '−')) + 'x'); if (c || !x) t.push((t.length && c > 0 ? '+ ' : t.length && c < 0 ? '− ' : c < 0 ? '−' : '') + (t.length ? Math.abs(c) : Math.abs(c))); return t.join(' '); };
    function render() {
      const p = ctx.params; S.clear();
      const pal = el('div', 'tl-row tl-wrap');
      [['x', 1, '+x'], ['x', -1, '−x'], ['c', 1, '+1'], ['c', -1, '−1']].forEach(([k, s, t]) => { const b = el('button', 'tl-btn ' + (k === 'x' ? 'xt' : 'ct') + (s < 0 ? ' neg' : ''), t); b.type = 'button'; b.onclick = () => { p.items = p.items.concat(k + (s > 0 ? '+' : '-')); p.combined = false; render(); changed(ctx); }; pal.appendChild(b); });
      const undo = el('button', 'tl-btn sm', '마지막 것 빼기'); undo.type = 'button'; undo.onclick = () => { p.items = p.items.slice(0, -1); p.combined = false; render(); changed(ctx); }; pal.appendChild(undo);
      const clr = el('button', 'tl-btn sm', '비우기'); clr.type = 'button'; clr.onclick = () => { p.items = []; p.combined = false; render(); changed(ctx); }; pal.appendChild(clr);
      S.bar.appendChild(pal);
      const cnt = k => p.items.filter(i => i === k).length;
      const xp = cnt('x+'), xn = cnt('x-'), cp = cnt('c+'), cn = cnt('c-');
      const board = el('div', 'tl-algb');
      const put = (cls, t, n, gone) => { for (let i = 0; i < n; i++) board.appendChild(el('div', 'at ' + cls + (i < gone ? ' gone' : ''), t)); };
      const gx = p.combined ? Math.min(xp, xn) : 0, gc = p.combined ? Math.min(cp, cn) : 0;
      put('x pos', 'x', xp, gx); put('x neg', '−x', xn, gx); put('c pos', '1', cp, gc); put('c neg', '−1', cn, gc);
      S.body.appendChild(board);
      const X = xp - xn, Cc = cp - cn;
      const raw = p.items.map(i => ({ 'x+': '+x', 'x-': '−x', 'c+': '+1', 'c-': '−1' })[i]).join(' ').replace(/^\+/, '');
      const f = el('div', 'tl-row tl-wrap');
      f.appendChild(el('span', 'tl-lab', '놓은 식: ' + (raw || '없음')));
      const go = el('button', 'tl-btn primary', '같은 것끼리 모으기'); go.type = 'button'; go.onclick = () => { p.combined = true; render(); changed(ctx); }; f.appendChild(go);
      if (p.combined) f.appendChild(el('span', 'tl-badge', `x는 x끼리, 수는 수끼리 모으면 ${fmtE(X, Cc)}. ${gx || gc ? '+와 − 한 쌍은 합이 0이라 지웠어요. ' : ''}x와 1은 서로 다른 것이라 하나로 합칠 수 없어요.`));
      S.foot.appendChild(f);
      const g = el('div', 'tl-row tl-wrap');
      g.appendChild(numInput(p.xv, v => { p.xv = Math.max(-9, Math.min(9, v)); render(); changed(ctx); }, { min: -9, max: 9, label: 'x =' }));
      g.appendChild(el('span', 'tl-lab', `x 자리에 ${String(p.xv).replace('-', '−')}${jp(p.xv, '을', '를')} 넣으면 ${fmtE(X, Cc)} = ${X}×(${String(p.xv).replace('-', '−')}) ${Cc < 0 ? '−' : '+'} ${Math.abs(Cc)} = ${String(X * p.xv + Cc).replace('-', '−')}`));
      S.foot.appendChild(g);
    }
    return { update: render, dispose() { S.root.remove(); }, describe: p => `식 타일 ${p.items.join(' ')}` };
  }
  algtiles.defaults = { items: ['x+', 'x+', 'c+', 'c+', 'c+', 'x+', 'c-'], combined: false, xv: 2 };
  algtiles.presets = { like: { items: ['x+', 'x+', 'c+', 'c+', 'c+', 'x+', 'c-'], combined: false, xv: 2 }, zero: { items: ['x+', 'x+', 'x-', 'c-', 'c-', 'c+'], combined: false, xv: -1 } };
  VIZ.register('algtiles', algtiles);

  /* ═════ 2월 좌표 찍기 ═════ */
  function coordpick(ctx) {
    const S = shell(ctx, '좌표 찍기');
    function render() {
      const p = ctx.params; S.clear();
      const seg = el('div', 'seg'); [['place', '점 찍기'], ['read', '좌표 읽기'], ['prop', '정비례 표→그래프']].forEach(([v, t]) => { const b = el('button', p.mode === v ? 'on' : '', t); b.type = 'button'; b.onclick = () => { p.mode = v; p.picked = []; p.ans = ''; p.show = false; render(); changed(ctx); }; seg.appendChild(b); }); S.bar.appendChild(seg);
      const nx = el('button', 'tl-btn sm', '새 문제'); nx.type = 'button'; nx.onclick = () => { const r = () => Math.floor(Math.random() * 11) - 5; let a = r(), b = r(); if (!a && !b) a = 3; p.t = [a, b]; p.k = [1, 2, 3, -1, -2][Math.floor(Math.random() * 5)]; p.picked = []; p.ans = ''; p.show = false; render(); changed(ctx); }; S.bar.appendChild(nx);
      const N = 6, cell = 30, O = N * cell + 14, Wd = O * 2;
      const svgNS = 'http://www.w3.org/2000/svg'; const svg = document.createElementNS(svgNS, 'svg'); svg.setAttribute('viewBox', `0 0 ${Wd} ${Wd}`); svg.setAttribute('class', 'tl-coord');
      const mk = (tag, at, txt) => { const e = document.createElementNS(svgNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; svg.appendChild(e); return e; };
      const X = x => O + x * cell, Y = y => O - y * cell;
      for (let i = -N; i <= N; i++) { mk('line', { x1: X(i), y1: Y(-N), x2: X(i), y2: Y(N), class: i ? 'gl' : 'ax' }); mk('line', { x1: X(-N), y1: Y(i), x2: X(N), y2: Y(i), class: i ? 'gl' : 'ax' }); if (i) { mk('text', { x: X(i), y: Y(0) + 16, class: 'num mid' }, i); mk('text', { x: X(0) - 6, y: Y(i) + 4, class: 'num end' }, i); } }
      mk('text', { x: X(N) - 4, y: Y(0) - 8, class: 'num end' }, 'x'); mk('text', { x: X(0) + 8, y: Y(N) + 12, class: 'num' }, 'y'); mk('text', { x: X(0) - 6, y: Y(0) + 16, class: 'num end' }, 'O');
      [['Ⅰ', 3, 5], ['Ⅱ', -3, 5], ['Ⅲ', -3, -5], ['Ⅳ', 3, -5]].forEach(([q, x, y]) => mk('text', { x: X(x), y: Y(y), class: 'quad mid' }, q));
      const [ta, tb] = p.t;
      const ptsP = p.mode === 'prop' ? [-2, -1, 0, 1, 2].map(x => [x, p.k * x]).filter(([, y]) => Math.abs(y) <= N) : [];
      if (p.mode === 'read' || (p.show && p.mode === 'place')) mk('circle', { cx: X(ta), cy: Y(tb), r: 8, class: 'tgt' });
      if (p.show && p.mode === 'prop') { ptsP.forEach(([x, y]) => mk('circle', { cx: X(x), cy: Y(y), r: 6, class: 'tgt' })); mk('line', { x1: X(-N), y1: Y(-N * p.k), x2: X(N), y2: Y(N * p.k), class: 'propl' }); }
      p.picked.forEach(([x, y]) => { mk('circle', { cx: X(x), cy: Y(y), r: 8, class: 'mine' }); if (p.mode !== 'prop' || p.picked.length <= 2) mk('text', { x: X(x) + 11, y: Y(y) - 10, class: 'mlab' }, `(${String(x).replace('-', '−')}, ${String(y).replace('-', '−')})`); });
      if (p.mode !== 'read') for (let x = -N; x <= N; x++) for (let y = -N; y <= N; y++) { const h = mk('circle', { cx: X(x), cy: Y(y), r: 13, class: 'hit' }); h.addEventListener('click', () => { if (p.mode === 'place') p.picked = [[x, y]]; else { const has = p.picked.findIndex(q => q[0] === x && q[1] === y); p.picked = has >= 0 ? p.picked.filter((_, i) => i !== has) : p.picked.concat([[x, y]]); } p.show = false; render(); changed(ctx); }); }
      const wrap = el('div', 'tl-coordwrap'); wrap.appendChild(svg);
      const side = el('div', 'tl-side');
      if (p.mode === 'place') {
        side.appendChild(el('div', 'tl-say', `점 (${mm(ta)}, ${mm(tb)}) 자리를 눌러요. 앞의 수는 가로(x), 뒤의 수는 세로(y)예요.`));
        const chk = el('button', 'tl-btn primary', '확인'); chk.type = 'button'; chk.onclick = () => { p.show = true; render(); changed(ctx); }; side.appendChild(chk);
        if (p.show) { const ok = p.picked[0] && p.picked[0][0] === ta && p.picked[0][1] === tb; side.appendChild(el('div', 'tl-badge' + (ok ? '' : ' bad'), ok ? `맞아요. ${quad(ta, tb)}` : `정답은 주황 점이에요. (${mm(ta)}, ${mm(tb)})${jp(tb, '은', '는')} 원점에서 ${ta ? `${ta > 0 ? '오른쪽' : '왼쪽'}으로 ${Math.abs(ta)}칸` : '옆으로는 가지 않고'}, ${tb ? `${tb > 0 ? '위' : '아래'}로 ${Math.abs(tb)}칸` : '위아래로는 가지 않은'} 간 자리예요.` )); }
      } else if (p.mode === 'read') {
        side.appendChild(el('div', 'tl-say', '주황 점의 좌표를 써요. 가로(x) 수, 세로(y) 수 순서로 (예: -2 3)'));
        const inp = el('input', 'tl-input wide'); inp.inputMode = 'numeric'; inp.value = p.ans; inp.onchange = () => { p.ans = inp.value; changed(ctx); }; side.appendChild(inp);
        const chk = el('button', 'tl-btn primary', '확인'); chk.type = 'button'; chk.onclick = () => { p.ans = inp.value; p.show = true; render(); changed(ctx); }; side.appendChild(chk);
        if (p.show) { const v = parseNums(p.ans); const ok = v[0] === ta && v[1] === tb; side.appendChild(el('div', 'tl-badge' + (ok ? '' : ' bad'), ok ? `맞아요. (${mm(ta)}, ${mm(tb)}), ${quad(ta, tb)}` : `정답은 (${mm(ta)}, ${mm(tb)})${jp(tb, '이에요', '예요')}. 가로(x)를 먼저, 세로(y)를 나중에 읽어요.`)); }
      } else {
        const tb2 = el('table', 'tl-table'); tb2.innerHTML = `<tr><th>x</th>${ptsP.map(([x]) => `<td>${x}</td>`).join('')}</tr><tr><th>y = ${p.k}x</th>${ptsP.map(([, y]) => `<td>${y}</td>`).join('')}</tr>`;
        side.appendChild(el('div', 'tl-say', `표에 있는 점 (x, y)를 모두 찾아 눌러요.`)); side.appendChild(tb2);
        const chk = el('button', 'tl-btn primary', '확인'); chk.type = 'button'; chk.onclick = () => { p.show = true; render(); changed(ctx); }; side.appendChild(chk);
        if (p.show) { const ok = ptsP.every(([x, y]) => p.picked.some(q => q[0] === x && q[1] === y)) && p.picked.length === ptsP.length; side.appendChild(el('div', 'tl-badge' + (ok ? '' : ' bad'), ok ? '모두 맞아요. 점들이 원점을 지나는 한 직선 위에 놓여요. 이런 관계가 정비례예요.' : '주황 점이 정답이에요. 내가 누른 점과 비교해 봐요.')); }
      }
      wrap.appendChild(side); S.body.appendChild(wrap);
    }
    const mm = v => String(v).replace('-', '−');
    const quad = (a, b) => (!a && !b) ? '원점 (0, 0)이에요.' : (!a || !b) ? '축 위에 있는 점이라 어느 사분면에도 속하지 않아요.' : `제${a > 0 ? (b > 0 ? 1 : 4) : (b > 0 ? 2 : 3)}사분면에 있는 점이에요.`;
    return { update: render, dispose() { S.root.remove(); }, describe: p => `좌표 ${p.mode}` };
  }
  coordpick.defaults = { mode: 'place', t: [3, -2], k: 2, picked: [], ans: '', show: false };
  coordpick.presets = { place: { mode: 'place', t: [3, -2], picked: [], show: false }, read: { mode: 'read', t: [-4, 1], ans: '', show: false }, prop: { mode: 'prop', k: 2, picked: [], show: false } };
  VIZ.register('coordpick', coordpick);

  // 3D 튜터 본문에 붙일 「손으로 해 보기」 버튼 (단원 id → 도구)
  VIZ.lessonTools = {
    'm1-prime': [['rectarray', 'n12', '타일로 직사각형 만들기'], ['sieve', 'sieve', '소수 거르기 표'], ['factortree', 'n60', '쪼개기 나무 (소인수분해)'], ['primevenn', 'p1218', '소인수 벤 그림']],
    'm1-int': [['numline2', 'thermo', '온도계 수직선'], ['chips', 'add', '바둑돌 덧셈'], ['chips', 'sub', '바둑돌 뺄셈']],
    'm1-expr': [['algtiles', 'like', '식 타일']],
    'm1-coord': [['coordpick', 'place', '좌표 찍기'], ['coordpick', 'read', '좌표 읽기']],
    'm1-prop': [['coordpick', 'prop', '정비례 표 → 그래프']]
  };
  window.MT = Object.assign(window.MT || {}, { isPrime, divisors, factorize, powForm, prod, parseNums });
})();
