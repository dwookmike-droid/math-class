/* 수학 3D 튜터 — 앱 셸: 단원 트리, 본문 렌더, 시각화·튜터 연결 */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const els = {
    tree: $('#tree'), search: $('#search'), sidebar: $('#sidebar'), scrim: $('#scrim'), main: $('#main'),
    viz: $('#viz'), hud: $('#viz-hud'), ctl: $('#viz-controls'), stage: $('#stage'), lesson: $('#lesson'), crumb: $('#crumb'),
    tutor: $('#tutor'), btnTutor: $('#btn-tutor'), btnNav: $('#btn-nav')
  };
  const LESSONS = CONTENT.lessons; const byId = Object.fromEntries(LESSONS.map(l => [l.id, l]));
  const ALIAS = CONTENT.alias || {};
  const resolve = id => byId[id] || byId[ALIAS[id]];
  const GRADES = CONTENT.grades;   // [{name, units:[...]}] 순서
  let currentId = null;

  /* ── 트리 ── */
  function buildTree(filter = '') {
    const q = filter.trim().toLowerCase();
    els.tree.innerHTML = '';
    let any = false;
    for (const g of GRADES) {
      const items = LESSONS.filter(l => l.grade === g.name && (!q || (l.title + l.unit + (l.intro || '') + (l.keys || []).join(' ')).toLowerCase().includes(q)));
      if (!items.length) continue; any = true;
      const det = document.createElement('details'); det.className = 'tree-grade'; det.open = !!q || (currentId ? byId[currentId].grade === g.name : g.name === '중1');
      const sum = document.createElement('summary'); sum.innerHTML = `<span>${g.name}<span class="cnt">${items.length}</span></span>`; det.appendChild(sum);
      let lastUnit = null;
      for (const l of items) {
        if (l.unit !== lastUnit) { const u = document.createElement('div'); u.className = 'tree-unit'; u.textContent = l.unit; det.appendChild(u); lastUnit = l.unit; }
        const b = document.createElement('button'); b.className = 'tree-item' + (l.id === currentId ? ' active' : ''); b.dataset.id = l.id;
        b.innerHTML = `${l.title}${l.viz ? '<span class="viz-dot" title="시각화 있음"></span>' : ''}`;
        b.addEventListener('click', () => { open(l.id); closeNav(); });
        det.appendChild(b);
      }
      els.tree.appendChild(det);
    }
    if (!any) els.tree.innerHTML = '<div class="tree-empty">검색 결과가 없습니다.</div>';
  }
  function markActive() { els.tree.querySelectorAll('.tree-item').forEach(b => b.classList.toggle('active', b.dataset.id === currentId)); const d = els.tree.querySelector('.tree-item.active'); if (d) { d.closest('details').open = true; d.scrollIntoView({ block: 'nearest' }); } }

  /* ── 본문 마크업: 단순 마크다운 + [[viz:...]] 버튼 ── */
  function inline(t) {
    return t.replace(/\[\[viz:([^\]|]+)(?:\|([^\]]+))?\]\]/g, (m, spec, lab) => `<button type="button" class="viz-link" data-viz="${spec.trim()}">${lab || '화면에서 보기'}</button>`)
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  }
  function block(s) {
    const lines = s.split('\n'); let out = '', list = null, table = null;
    const flush = () => { if (list) { out += `</${list}>`; list = null; } if (table) { out += '</tbody></table></div>'; table = null; } };
    for (const raw of lines) {
      const l = raw.trimEnd();
      if (/^\|/.test(l)) {
        const cells = l.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
        if (cells.every(c => /^:?-+:?$/.test(c))) continue;
        if (!table) { if (list) { out += `</${list}>`; list = null; } table = true; out += `<div class="table-wrap"><table><thead><tr>${cells.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>`; }
        else out += `<tr>${cells.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`;
        continue;
      }
      if (table) { out += '</tbody></table></div>'; table = null; }
      const m = l.match(/^\s*(?:[-•]|(\d+)\.)\s+(.*)$/);
      if (m) { const kind = m[1] ? 'ol' : 'ul'; if (list !== kind) { if (list) out += `</${list}>`; out += `<${kind}>`; list = kind; } out += `<li>${inline(m[2])}</li>`; continue; }
      if (list) { out += `</${list}>`; list = null; }
      if (l.trim() === '') continue;
      if (l.startsWith('### ')) { out += `<h3>${inline(l.slice(4))}</h3>`; continue; }
      if (l.startsWith('!def ')) { const [lab, ...rest] = l.slice(5).split('::'); out += `<div class="def"><div class="def-label">${lab.trim()}</div>${inline(rest.join('::').trim())}</div>`; continue; }
      if (l.startsWith('!formula ')) { out += `<div class="formula">${inline(l.slice(9))}</div>`; continue; }
      out += `<p>${inline(l)}</p>`;
    }
    flush(); return out;
  }

  /* ── 단원 열기 ── */
  function open(id, opts = {}) {
    const l = resolve(id); if (!l) return home();
    id = l.id; currentId = id; location.hash = id;
    els.crumb.innerHTML = `<span>${l.grade}</span><span>${l.unit}</span><span><b>${l.title}</b></span>`;
    document.title = `${l.title} — 수학 3D 튜터`;
    // 시각화
    // 그림이 없는 단원은 예비중1 도구로 시작하고, 그것도 없으면 그림 칸을 접는다
    const lt0 = VIZ.lessonTools && VIZ.lessonTools[l.id] && VIZ.lessonTools[l.id][0];
    const spec = l.viz || (lt0 ? { type: lt0[0], preset: lt0[1] } : null);
    els.stage.hidden = !spec;
    VIZ.mount(els.viz, els.hud, els.ctl, spec);
    // 본문
    let h = `<div class="lesson-head"><div class="eyebrow">${l.grade} · ${l.unit}</div><h1>${l.title}</h1>${l.intro ? `<p class="lesson-intro">${inline(l.intro)}</p>` : ''}</div>`;
    if (l.skeleton) h += `<div class="skeleton-note">이 단원은 아직 <b>골격</b>입니다. 핵심 개념 요약과 시각화만 있고, 상세 설명·예제는 다음 단계에서 채웁니다. AI 튜터에게 바로 물어볼 수는 있습니다.</div>`;
    if (l.keys && l.keys.length) h += `<div class="def"><div class="def-label">이 단원의 핵심</div><ul>${l.keys.map(k => `<li>${inline(k)}</li>`).join('')}</ul></div>`;
    const lt = VIZ.lessonTools && VIZ.lessonTools[l.id];
    if (lt) h += `<div class="def"><div class="def-label">손으로 해 보기 (예비중1 도구)</div><p>${lt.map(([t, pr, lab]) => inline(`[[viz:${t}:${pr}|${lab}]]`)).join(' ')}</p></div>`;
    for (const c of (l.concept || [])) h += `<h2>${inline(c.h)}</h2>${block(c.body)}`;
    const origin = l.origin || (CONTENT.origin && CONTENT.origin[l.id]);
    if (origin) h += `<h2 class="origin-h">공식은 어디서 왔나 — 배경과 원리</h2><div class="origin">${block(origin)}</div>`;
    const LV = { 1: '기본', 2: '유형', 3: '심화' };
    const examples = (l.examples || []).concat((CONTENT.extra && CONTENT.extra[l.id]) || []);
    if (examples.length) {
      const counts = [1, 2, 3].map(k => examples.filter(e => (e.lv || 1) === k).length);
      h += `<h2>문제 <span class="ex-count">${examples.length}문항</span></h2><div class="ex-filter" role="group"><button type="button" class="on" data-lv="0">전체 ${examples.length}</button>${[1, 2, 3].map(k => counts[k - 1] ? `<button type="button" data-lv="${k}">${LV[k]} ${counts[k - 1]}</button>` : '').join('')}</div>`;
      examples.forEach((e, i) => {
        const lv = e.lv || 1;
        h += `<div class="example lv${lv}" data-lv="${lv}"><div class="example-q"><span class="num">${i + 1}</span><span class="lv-chip lv${lv}">${LV[lv]}</span>${e.t ? `<span class="ex-type">${e.t}</span>` : ''}${inline(e.q)}</div><button type="button" class="example-toggle">풀이 보기</button><div class="example-steps">${e.steps ? `<ol>${e.steps.map(s => `<li>${inline(s)}</li>`).join('')}</ol>` : ''}${e.a ? `<div class="example-a">답: ${inline(e.a)}</div>` : ''}</div></div>`;
      });
    }
    if (l.mistakes && l.mistakes.length) h += `<h2>자주 하는 실수</h2><ul class="mistake-list">${l.mistakes.map(m => `<li>${inline(m)}</li>`).join('')}</ul>`;
    if (l.links && l.links.length) h += `<h2>이어지는 단원</h2><div class="links">${l.links.map(resolve).filter(Boolean).map(x => `<button type="button" class="link-chip" data-id="${x.id}"><small>${x.grade}</small>${x.title}</button>`).join('')}</div>`;
    els.lesson.innerHTML = h;
    GLOSSARY.annotate(els.lesson);
    els.lesson.querySelectorAll('.viz-link').forEach(b => b.addEventListener('click', () => {
      const spec = b.dataset.viz; // 형식: type:preset 또는 preset (현재 type)  또는 type:preset?k=v&k2=v2
      let [head, qs] = spec.split('?'); let [type, preset] = head.includes(':') ? head.split(':') : [null, head];
      const extra = {}; if (qs) for (const kv of qs.split('&')) { const [k, v] = kv.split('='); extra[k] = isNaN(v) ? (v === 'true' ? true : v === 'false' ? false : v) : parseFloat(v); }
      const st = VIZ.getState();
      if (type && (!st || st.type !== type)) VIZ.mount(els.viz, els.hud, els.ctl, { type, preset, params: extra }); else VIZ.setPreset(preset, extra);
      els.main.scrollTo({ top: 0, behavior: 'smooth' });
    }));
    els.lesson.querySelectorAll('.example-toggle').forEach(b => b.addEventListener('click', () => { const ex = b.closest('.example'); ex.classList.toggle('open'); b.textContent = ex.classList.contains('open') ? '풀이 닫기' : '풀이 보기'; if (ex.classList.contains('open')) typeset(ex); }));
    els.lesson.querySelectorAll('.link-chip').forEach(b => b.addEventListener('click', () => open(b.dataset.id)));
    const filt = els.lesson.querySelector('.ex-filter');
    if (filt) filt.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      filt.querySelectorAll('button').forEach(x => x.classList.remove('on')); b.classList.add('on');
      const lv = b.dataset.lv; els.lesson.querySelectorAll('.example').forEach(ex => { ex.hidden = lv !== '0' && ex.dataset.lv !== lv; });
    }));
    typeset(els.lesson);
    if (!opts.keepScroll) els.main.scrollTop = 0;
    markActive();
    TUTOR.setLesson({ grade: l.grade, unit: l.unit, title: l.title, intro: l.intro, keys: l.keys, origin: origin || '' });
  }
  function home() {
    currentId = null; location.hash = ''; els.stage.hidden = false;
    els.crumb.innerHTML = '';
    VIZ.mount(els.viz, els.hud, els.ctl, { type: 'solids', preset: 'icosa', params: { spin: true } });
    const total = LESSONS.length, vizN = LESSONS.filter(l => l.viz).length, full = LESSONS.filter(l => !l.skeleton).length, probN = LESSONS.reduce((n, l) => n + (l.examples || []).length + ((CONTENT.extra && CONTENT.extra[l.id]) || []).length, 0);
    let h = `<div class="lesson-head"><div class="eyebrow">시작</div><h1>보고, 만지고, 이해하는 수학</h1><p class="lesson-intro">왼쪽 목록에서 단원을 고르세요. 위쪽 그림은 손가락으로 돌리고, 아래 버튼으로 바꿔 볼 수 있어요. 읽다가 막히면 <b>AI에게 질문</b>을 누르세요.</p></div>`;
    h += `<div class="def"><div class="def-label">지금 들어 있는 것</div><ul><li>단원 ${total}개${total - full ? ` (골격 ${total - full}개)` : ''} · 문제 ${probN}문항 (기본·유형·심화)</li><li>시각화가 붙은 단원 ${vizN}개 — 트리에서 주황 점으로 표시</li><li>AI 튜터: 상단 배지에서 연결 상태 확인</li></ul></div>`;
    h += `<h2>바로 가기</h2><div class="home-grid">`;
    for (const id of CONTENT.featured) { const l = resolve(id); if (!l) continue; h += `<button type="button" class="home-card" data-id="${id}"><div class="g">${l.grade} · ${l.unit}</div><div class="t">${l.title}</div><div class="d">${l.intro ? l.intro.slice(0, 60) + (l.intro.length > 60 ? '…' : '') : ''}</div></button>`; }
    h += `</div>`;
    els.lesson.innerHTML = h;
    GLOSSARY.annotate(els.lesson);
    els.lesson.querySelectorAll('.home-card').forEach(b => b.addEventListener('click', () => open(b.dataset.id)));
    document.title = '수학 3D 튜터';
    markActive();
    TUTOR.setLesson(null);
  }
  function typeset(el) { if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]).catch(() => { }); else if (window.MathJax && MathJax.startup) MathJax.startup.promise.then(() => MathJax.typesetPromise([el])).catch(() => { }); }

  /* ── 레이아웃 조작 ── */
  function closeNav() { els.sidebar.classList.remove('open'); els.scrim.classList.remove('on'); }
  els.btnNav.addEventListener('click', () => { els.sidebar.classList.toggle('open'); els.scrim.classList.toggle('on', els.sidebar.classList.contains('open')); });
  els.scrim.addEventListener('click', closeNav);
  els.btnTutor.addEventListener('click', () => { els.tutor.classList.toggle('hidden'); if (!els.tutor.classList.contains('hidden')) $('#tutor-input').focus(); });
  $('#btn-tutor-close').addEventListener('click', () => els.tutor.classList.add('hidden'));
  els.search.addEventListener('input', () => buildTree(els.search.value));
  window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (id && id !== currentId && resolve(id)) open(id); });
  els.tutor.classList.add('hidden');  // 처음엔 닫아 두고 「AI에게 질문」으로 연다

  /* ── 시작 ── */
  TUTOR.init({ log: $('#tutor-log'), form: $('#tutor-form'), input: $('#tutor-input'), send: $('#tutor-send'), select: $('#llm-select'), reset: $('#btn-tutor-reset'), badge: $('#llm-badge'), quick: $('#tutor-quick'), sub: $('#tutor-sub') });
  GLOSSARY.init();
  buildTree();
  const start = location.hash.slice(1);
  if (start && resolve(start)) open(start); else home();
  $('.brand').addEventListener('click', home); $('.brand').style.cursor = 'pointer';
})();
