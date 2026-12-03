/* 수학 수업판 — 화면과 동기화
   역할: ?role=board (원장 iPad, 프로젝터) / ?role=student (학생 태블릿). 방 번호: ?room=1234
   공유 상태 S 하나를 두 기기가 주고받는다. 원장이 단원·탭·문제를 고르고, 학생은 그 안에서 조작·입력한다. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const qs = new URLSearchParams(location.search);
  const ROLE = qs.get('role') === 'board' ? 'board' : qs.get('role') === 'student' ? 'student' : null;
  const STEPS = CLASS.steps, stepById = Object.fromEntries(STEPS.map(s => [s.id, s]));
  const lessonById = Object.fromEntries(CONTENT.lessons.map(l => [l.id, l]));
  const TABS = [['concept', '개념'], ['tool', '도구'], ['practice', '연습'], ['mini', 'Mini'], ['terms', '용어'], ['notes', '오답 노트']];
  const blankPr = () => ({ gen: '', seed: 0, ans: '', work: '', checked: false, ok: null, why: '', reveal: false });
  const blankMini = () => ({ picks: [null, null, null], fixes: ['', '', ''], reveal: false });
  let S = { step: 's1', tab: 'concept', viz: null, pr: blankPr(), mini: blankMini(), termsHide: false, prog: SYNC.records.progress(), ver: 0 };
  let link = null, linkState = 'off', room = null, teacherOpen = false, applying = false, peerSeen = false;
  const connected = () => !!link && linkState === 'on';
  const isBoard = ROLE === 'board';
  const follow = () => ROLE === 'student' && !!link;   // 학생이 방에 들어와 있으면 원장 화면을 따라간다
  const canNav = () => !follow();

  /* ── 보내기 ── */
  let sendTimer = 0;
  function commit(opts = {}) {
    S.ver++;
    if (!opts.noRender) render();
    if (!link) return;
    clearTimeout(sendTimer);
    const go = () => link && link.send({ t: 'state', s: S });
    if (opts.debounce) sendTimer = setTimeout(go, 250); else go();
  }
  function onMsg(m) {
    if (!peerSeen) { peerSeen = true; setTimeout(render, 0); }
    if (m.t === 'hello' && isBoard) { link.send({ t: 'state', s: S, force: true }); return; }
    if (m.t === 'state' && m.s) {
      if (m.s.ver < S.ver && !m.force) return;
      const prevTab = S.tab, prevStep = S.step;
      S = m.s; if (!isBoard) S.prog = m.s.prog || {}; else S.prog = SYNC.records.progress();
      render({ remote: true, stepChanged: prevStep !== S.step, tabChanged: prevTab !== S.tab });
      return;
    }
    if (m.t === 'att' && m.a) { SYNC.records.add(m.a); if (S.tab === 'notes' || S.tab === 'practice') render({ remote: true }); }
  }
  async function join(code) {
    room = code; peerSeen = false; if (ROLE === 'student') S.ver = 0; try { sessionStorage.setItem('mt_room_' + ROLE, code); } catch (e) { /* ignore */ }
    linkState = 'wait'; renderTop();
    link = await SYNC.connect(code, onMsg, st => { linkState = st; renderTop(); if (st === 'on' && ROLE === 'student') link && link.send({ t: 'hello' }); if (st === 'on' && isBoard) link && link.send({ t: 'state', s: S }); });
    if (!link) { linkState = 'err'; }
    render();
  }
  function leave() { if (link) link.close(); link = null; linkState = 'off'; room = null; try { sessionStorage.removeItem('mt_room_' + ROLE); } catch (e) { /* ignore */ } render(); }

  /* ── 상단 ── */
  function renderTop() {
    $('#c-role').textContent = isBoard ? '· 원장' : ROLE === 'student' ? '· 학생' : '';
    const st = stepById[S.step];
    $('#c-now').innerHTML = st ? `<b>${esc(st.title)}</b> <span>${esc(st.month)} ${esc(st.no)}</span>` : '';
    const r = $('#c-top-r'); r.innerHTML = '';
    const pill = document.createElement('span'); pill.className = 'c-pill ' + (connected() ? 'on' : linkState === 'wait' ? 'wait' : linkState === 'err' ? 'err' : 'off');
    pill.textContent = connected() ? `연결됨 · 방 ${room}` : linkState === 'wait' ? '연결 중…' : linkState === 'err' ? '연결 안 됨' : (ROLE === 'student' ? '혼자 하기' : '연결 전');
    r.appendChild(pill);
    if (SYNC.mode() === 'local' && link) { const n = document.createElement('span'); n.className = 'c-pill off'; n.textContent = '시험 모드(같은 브라우저)'; n.title = 'class-config.js 에 Supabase 설정이 없어 같은 브라우저의 창끼리만 이어집니다.'; r.appendChild(n); }
    const btn = (t, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'c-btn ' + cls; b.textContent = t; b.onclick = fn; r.appendChild(b); return b; };
    if (isBoard) {
      if (!link) btn('수업 시작', () => { join(SYNC.newRoom()).then(showQR); }, 'primary');
      else { btn('QR', showQR); btn('끝내기', () => { if (confirm('수업 방을 닫을까요? 학생 화면은 혼자 하기로 바뀝니다.')) leave(); }); }
      const t = btn(teacherOpen ? '원장 노트 닫기' : '원장 노트', () => { teacherOpen = !teacherOpen; render(); }, teacherOpen ? 'warn' : '');
      t.title = '프로젝터에도 보입니다. 필요할 때만 여세요.';
    } else if (ROLE === 'student') {
      if (!link) btn('방 들어가기', askRoom, 'primary'); else btn('나가기', leave);
    }
  }
  function showQR() {
    if (!room) return;
    const url = location.origin + location.pathname + '?role=student&room=' + room;
    const ov = $('#c-overlay'); ov.hidden = false;
    let qr = '';
    try { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 7, margin: 2, scalable: true }); } catch (e) { qr = '<p>QR을 만들 수 없어요. 아래 번호를 입력하세요.</p>'; }
    ov.innerHTML = `<div class="c-qr"><div class="c-qr-img">${qr}</div><div class="c-qr-code">방 번호 <b>${room}</b></div><p>태블릿 카메라로 찍거나, 수업판을 열고 「방 들어가기」에 번호를 넣어요.</p><button type="button" class="c-btn primary" id="c-qr-close">닫기</button></div>`;
    $('#c-qr-close').onclick = () => { ov.hidden = true; };
  }
  function askRoom() {
    const ov = $('#c-overlay'); ov.hidden = false;
    ov.innerHTML = `<div class="c-qr"><label class="c-join">방 번호 <input id="c-room" inputmode="numeric" maxlength="4" autocomplete="off"></label><div class="c-row"><button type="button" class="c-btn primary" id="c-go">들어가기</button><button type="button" class="c-btn" id="c-cancel">혼자 하기</button></div></div>`;
    const inp = $('#c-room'); inp.focus();
    const go = () => { const v = (inp.value.match(/\d{4}/) || [])[0]; if (!v) { inp.classList.add('bad'); return; } ov.hidden = true; join(v); };
    $('#c-go').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); }; $('#c-cancel').onclick = () => { ov.hidden = true; };
  }

  /* ── 진도 줄 ── */
  function renderPath() {
    const nav = $('#c-path'); nav.innerHTML = ''; nav.hidden = follow();
    for (const mo of CLASS.months) {
      const grp = document.createElement('div'); grp.className = 'c-month' + (mo === '나중에' ? ' later' : '');
      grp.innerHTML = `<div class="c-month-lab">${esc(mo)}</div>`;
      for (const st of STEPS.filter(s => s.month === mo)) {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'c-card' + (st.id === S.step ? ' on' : '') + (S.prog[st.id] ? ' done' : '');
        b.innerHTML = `<span class="c-card-no">${esc(st.no)}</span><span class="c-card-t">${esc(st.title)}</span>${S.prog[st.id] ? `<span class="c-card-done">배움 ${esc(S.prog[st.id])}</span>` : ''}`;
        b.onclick = () => { if (!canNav()) return; S.step = st.id; S.tab = 'concept'; S.viz = null; S.pr = blankPr(); S.mini = blankMini(); commit(); };
        grp.appendChild(b);
      }
      nav.appendChild(grp);
    }
  }
  function renderTabs() {
    const nav = $('#c-tabs'); nav.innerHTML = '';
    for (const [k, t] of TABS) {
      const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.className = 'c-tab' + (S.tab === k ? ' on' : ''); b.textContent = t;
      b.disabled = !canNav() && S.tab !== k;
      b.onclick = () => { if (!canNav()) return; S.tab = k; if (k === 'tool' && !S.viz) { const t0 = stepById[S.step].tools[0]; if (t0) S.viz = vizSpec(t0); } commit(); };
      nav.appendChild(b);
    }
  }
  function vizSpec(t) { return { type: t.type, params: null, preset: t.preset, _new: Date.now() }; }

  /* ── 패널 ── */
  function render(o = {}) {
    renderTop(); renderPath(); renderTabs(); renderTeacher();
    const pane = $('#c-pane'), stage = $('#c-stage');
    const st = stepById[S.step];
    stage.hidden = S.tab !== 'tool'; pane.hidden = S.tab === 'tool';
    if (S.tab === 'tool') return renderTool(st, o);
    if (VIZ.getState()) { applying = true; VIZ.dispose(); applying = false; }
    const keepFocus = o.remote && document.activeElement && pane.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    if (S.tab === 'concept') pane.innerHTML = conceptHTML(st);
    else if (S.tab === 'practice') return renderPractice(st, o);
    else if (S.tab === 'mini') return renderMini(st, o);
    else if (S.tab === 'terms') pane.innerHTML = termsHTML(st);
    else if (S.tab === 'notes') pane.innerHTML = notesHTML(st);
    bindPane(st);
    if (keepFocus) { const e = pane.querySelector(`[data-k="${keepFocus}"]`); if (e) e.focus(); }
    typeset(pane);
  }
  function typeset(el) { if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]).catch(() => { }); }
  const tex = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  function conceptHTML(st) {
    const l = lessonById[st.lesson];
    let h = `<div class="c-q"><div class="c-eyebrow">오늘의 질문</div><div class="c-q-t">${esc(st.question || '')}</div></div>`;
    if (st.later) h += `<p class="c-note">수업 진도로는 3월 뒤에 배우는 단원이에요. 먼저 봐도 괜찮아요.</p>`;
    if (l) {
      h += `<div class="c-keys"><div class="c-eyebrow">${esc(l.grade)} · ${esc(l.unit)} — ${esc(l.title)}</div>${l.intro ? `<p>${tex(l.intro)}</p>` : ''}<ul>${(l.keys || []).map(k => `<li>${tex(k)}</li>`).join('')}</ul></div>`;
    }
    if (st.frame) h += `<div class="c-frame"><div class="c-eyebrow">오늘의 영어 문장 틀</div><div class="c-frame-t">${esc(st.frame)}</div></div>`;
    if (l) h += `<p class="c-more"><a href="tutor.html#${esc(l.id)}" target="_blank" rel="noopener">수학 3D 튜터에서 자세히 보기 ↗</a></p>`;
    return h;
  }
  function termsHTML(st) {
    if (!st.terms || !st.terms.length) return '<p class="c-note">이 단원에는 아직 용어 카드가 없어요.</p>';
    return `<div class="c-row"><button type="button" class="c-btn" data-act="terms-hide">${S.termsHide ? '한국어 보이기' : '한국어 가리기'}</button></div><div class="c-terms">${st.terms.map(([en, ko]) => `<button type="button" class="c-term"><span class="en">${esc(en)}</span><span class="ko${S.termsHide ? ' hid' : ''}">${esc(ko)}</span></button>`).join('')}</div>`;
  }
  function notesHTML(st) {
    const log = SYNC.records.all().filter(a => a.ok === false);
    const here = log.filter(a => a.step === st.id), rest = log.filter(a => a.step !== st.id);
    const row = a => `<li><div class="c-n-q">${esc(a.q)}</div><div class="c-n-a">내 답 <b>${esc(a.ans || '(빈칸)')}</b> · 맞는 답 <b>${esc(a.right || '')}</b>${a.why ? ` · 까닭: ${esc(a.why)}` : ''}</div>${a.work ? `<div class="c-n-w">풀이: ${esc(a.work)}</div>` : ''}</li>`;
    if (!log.length) return '<p class="c-note">아직 틀린 문제가 없어요. 연습에서 틀린 문제는 여기에 모여요.</p>';
    return `<h3>이 단원 (${here.length})</h3><ul class="c-notes">${here.slice(-20).reverse().map(row).join('') || '<li class="c-note">없음</li>'}</ul>${rest.length ? `<h3>다른 단원 (${rest.length})</h3><ul class="c-notes">${rest.slice(-20).reverse().map(row).join('')}</ul>` : ''}`;
  }
  function bindPane() {
    const pane = $('#c-pane');
    const th = pane.querySelector('[data-act="terms-hide"]'); if (th) th.onclick = () => { S.termsHide = !S.termsHide; commit(); };
    pane.querySelectorAll('.c-term').forEach(b => b.onclick = () => { const k = b.querySelector('.ko'); if (S.termsHide) k.classList.toggle('hid'); });
  }

  /* ── 도구 ── */
  function renderTool(st, o) {
    const btns = $('#c-toolbtns'); btns.innerHTML = '';
    if (!st.tools.length) btns.innerHTML = '<span class="c-note">이 단원은 도구 없이 연필로 해요.</span>';
    for (const t of st.tools) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'c-btn' + (S.viz && S.viz.type === t.type && S.viz.preset === t.preset ? ' on' : ''); b.textContent = t.label;
      b.disabled = follow() && !isBoard;
      b.onclick = () => { S.viz = vizSpec(t); commit(); };
      btns.appendChild(b);
    }
    applyViz();
  }
  let mountedKey = null;
  function applyViz() {
    if (!S.viz) { if (VIZ.getState()) { applying = true; VIZ.dispose(); applying = false; } mountedKey = null; return; }
    const key = S.viz.type + ':' + (S.viz.preset || '') + ':' + (S.viz._new || '');
    applying = true;
    try {
      if (mountedKey !== key || !VIZ.getState()) {
        VIZ.mount($('#viz'), $('#viz-hud'), $('#viz-controls'), { type: S.viz.type, preset: S.viz.preset, params: S.viz.params || undefined });
        mountedKey = key;
        if (!S.viz.params) { const g = VIZ.getState(); S.viz.params = g ? g.params : null; }
      } else if (S.viz.params) {
        const cur = VIZ.getState();
        if (!cur || JSON.stringify(cur.params) !== JSON.stringify(S.viz.params)) VIZ.setParams(S.viz.type, S.viz.params);
      }
    } finally { applying = false; }
  }
  VIZ.onChange(state => {
    if (applying || !state || !S.viz || S.tab !== 'tool') return;
    if (JSON.stringify(state.params) === JSON.stringify(S.viz.params)) return;
    S.viz.params = state.params; commit({ noRender: true });
  });

  /* ── 연습 ── */
  function mastery(gen) { const a = SYNC.records.all().filter(x => x.gen === gen).slice(-3); return a.filter(x => x.ok).length; }
  function newQ(gen) { S.pr = blankPr(); S.pr.gen = gen; S.pr.seed = Math.floor(Math.random() * 1e9); commit(); }
  function renderPractice(st, o) {
    const pane = $('#c-pane');
    const active = document.activeElement; const focusK = o.remote && active && pane.contains(active) ? active.dataset.k : null;
    const canPick = isBoard || !follow();
    if (!st.practice.length) { pane.innerHTML = '<p class="c-note">이 단원은 아직 연습 문제가 없어요.</p>'; return; }
    if (!S.pr.gen) { S.pr.gen = st.practice[0]; S.pr.seed = S.pr.seed || [...st.id].reduce((h, c) => h * 31 + c.charCodeAt(0), 7); }  // 두 기기가 같은 첫 문제
    let h = `<div class="c-gens">${st.practice.map(g => { const G = PRACTICE.G[g]; const k = mastery(g); return `<button type="button" class="c-gen${S.pr.gen === g ? ' on' : ''}" data-gen="${g}" ${canPick ? '' : 'disabled'}>${esc(G.name)} <span class="dots">${'●'.repeat(k)}${'○'.repeat(3 - k)}</span></button>`; }).join('')}</div>`;
    const item = PRACTICE.make(S.pr.gen, S.pr.seed);
    const canAnswer = !isBoard || !connected() || !peerSeen;   // 학생이 들어와 있으면 원장은 보기만
    h += `<div class="c-prob"><div class="c-prob-q">${esc(item.q)}</div>`;
    if (item.type === 'choice') h += `<div class="c-choices">${item.choices.map(c => `<button type="button" class="c-choice${S.pr.ans === c ? ' on' : ''}" data-choice="${esc(c)}" ${canAnswer && !S.pr.checked ? '' : 'disabled'}>${esc(c)}</button>`).join('')}</div>`;
    else h += `<label class="c-ans">답 <input data-k="ans" value="${esc(S.pr.ans)}" inputmode="${item.type === 'lin' || item.type === 'factor' || item.type === 'power' ? 'text' : 'numeric'}" autocomplete="off" ${canAnswer && !S.pr.checked ? '' : 'readonly'} placeholder="${esc(item.hint)}"></label>`;
    h += `<label class="c-work">풀이 (한두 줄) <textarea data-k="work" rows="2" ${canAnswer ? '' : 'readonly'} placeholder="어떻게 생각했는지 한 줄이라도">${esc(S.pr.work)}</textarea></label>`;
    h += `<div class="c-row">`;
    if (!S.pr.checked && canAnswer) h += `<button type="button" class="c-btn primary" data-act="check">확인</button>`;
    if (isBoard || !follow()) h += `<button type="button" class="c-btn" data-act="reveal">${S.pr.reveal ? '풀이 닫기' : '풀이 보기'}</button><button type="button" class="c-btn" data-act="next">다음 문제</button>`;
    h += `</div>`;
    if (S.pr.checked) {
      h += S.pr.ok ? `<div class="c-fb ok">맞았어요.${S.pr.work ? '' : ' 다음엔 풀이도 한 줄 써 볼까요?'}</div>` : `<div class="c-fb bad">다시 보자. 왜 틀렸을까? 하나 골라요.<div class="c-whys">${['계산 실수', '부호', '개념', '문제를 잘못 읽음'].map(w => `<button type="button" class="c-why${S.pr.why === w ? ' on' : ''}" data-why="${w}" ${canAnswer ? '' : 'disabled'}>${w}</button>`).join('')}</div></div>`;
    }
    if (S.pr.reveal || (S.pr.checked && !S.pr.ok && S.pr.why)) h += `<div class="c-sol"><div class="c-eyebrow">풀이</div><ol>${item.sol.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div>답: <b>${esc(answerText(item))}</b></div></div>`;
    h += `</div>`;
    pane.innerHTML = h;
    pane.querySelectorAll('.c-gen').forEach(b => b.onclick = () => newQ(b.dataset.gen));
    pane.querySelectorAll('.c-choice').forEach(b => b.onclick = () => { S.pr.ans = b.dataset.choice; commit(); });
    const ans = pane.querySelector('[data-k="ans"]'); if (ans) { ans.oninput = () => { S.pr.ans = ans.value; commit({ noRender: true, debounce: true }); }; ans.onkeydown = e => { if (e.key === 'Enter') doCheck(item); }; }
    const work = pane.querySelector('[data-k="work"]'); if (work) work.oninput = () => { S.pr.work = work.value; commit({ noRender: true, debounce: true }); };
    const c = pane.querySelector('[data-act="check"]'); if (c) c.onclick = () => doCheck(item);
    const rv = pane.querySelector('[data-act="reveal"]'); if (rv) rv.onclick = () => { S.pr.reveal = !S.pr.reveal; commit(); };
    const nx = pane.querySelector('[data-act="next"]'); if (nx) nx.onclick = () => newQ(S.pr.gen);
    pane.querySelectorAll('.c-why').forEach(b => b.onclick = () => { S.pr.why = b.dataset.why; record(item); commit(); });
    if (focusK) { const e = pane.querySelector(`[data-k="${focusK}"]`); if (e) { e.focus(); const v = e.value; try { e.setSelectionRange(v.length, v.length); } catch (er) { /* ignore */ } } }
  }
  function answerText(item) {
    const a = item.ans, m = v => v < 0 ? '−' + (-v) : String(v);
    if (item.type === 'list') return a.map(m).join(', ');
    if (item.type === 'pair') return `(${m(a[0])}, ${m(a[1])})`;
    if (item.type === 'frac') return a[1] === 1 ? m(a[0]) : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}/${a[1]}`;
    if (item.type === 'lin') { const [p, q] = a; let s = p ? (p === 1 ? '' : p === -1 ? '−' : m(p)) + 'x' : ''; if (q) s += s ? (q > 0 ? ' + ' : ' − ') + Math.abs(q) : m(q); return s || '0'; }
    if (item.type === 'factor') { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); return Object.keys(c).map(p => c[p] > 1 ? `${p}^${c[p]}` : p).join(' × '); }
    if (item.type === 'power') return `${a[0]}^${a[1]}`;
    return m(a);
  }
  function record(item) {
    const a = { id: S.pr.seed + '-' + S.pr.gen, step: S.step, gen: S.pr.gen, q: item.q, ans: S.pr.ans, right: answerText(item), work: S.pr.work, ok: S.pr.ok, why: S.pr.why, at: Date.now() };
    SYNC.records.add(a); if (link) link.send({ t: 'att', a });
  }
  function doCheck(item) {
    if (S.pr.checked) return;
    if (!String(S.pr.ans).trim()) { const e = $('#c-pane [data-k="ans"]'); if (e) e.focus(); return; }
    S.pr.checked = true; S.pr.ok = PRACTICE.check(item.type, item.ans, S.pr.ans);
    record(item); commit();
  }

  /* ── Mini ── */
  function renderMini(st, o) {
    const pane = $('#c-pane');
    const active = document.activeElement; const focusK = o.remote && active && pane.contains(active) ? active.dataset.k : null;
    if (!st.mini) { pane.innerHTML = '<p class="c-note">이 단원에는 Mini 카드가 없어요.</p>'; return; }
    const canAnswer = !isBoard || !connected() || !peerSeen;
    let h = `<p class="c-note">Mini 는 틀릴 수 있어요. 몇 개가 틀렸는지는 알려 주지 않아요. 틀린 문장은 고쳐 써요. (I disagree because ___.)</p><div class="c-minis">`;
    st.mini.cards.forEach((c, i) => {
      const pk = S.mini.picks[i];
      h += `<div class="c-mini${S.mini.reveal ? (c.ok ? ' t' : ' f') : ''}"><div class="c-mini-en">“${esc(c.en)}”</div><div class="c-mini-ko">${esc(c.ko)}</div><div class="c-row">${[['t', '맞다'], ['f', '틀리다']].map(([v, t]) => `<button type="button" class="c-btn${pk === v ? ' on' : ''}" data-pick="${i}:${v}" ${canAnswer ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
      if (pk === 'f') h += `<label class="c-work">고쳐 쓰기 <textarea data-k="fix${i}" rows="2" ${canAnswer ? '' : 'readonly'}>${esc(S.mini.fixes[i])}</textarea></label>`;
      if (S.mini.reveal) h += `<div class="c-fb ${c.ok ? 'ok' : 'bad'}">${c.ok ? '맞는 문장' : '틀린 문장 → ' + esc(c.fix || '')}${pk ? (((pk === 't') === c.ok) ? ' · 잘 잡았어요' : ' · 다시 보기') : ''}</div>`;
      h += `</div>`;
    });
    h += `</div>`;
    if (isBoard || !follow()) h += `<div class="c-row"><button type="button" class="c-btn primary" data-act="mini-reveal">${S.mini.reveal ? '정답 가리기' : '정답 공개'}</button><button type="button" class="c-btn" data-act="mini-reset">다시</button></div>`;
    pane.innerHTML = h;
    pane.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const [i, v] = b.dataset.pick.split(':'); S.mini.picks[+i] = S.mini.picks[+i] === v ? null : v; commit(); });
    pane.querySelectorAll('textarea[data-k^="fix"]').forEach(t => t.oninput = () => { S.mini.fixes[+t.dataset.k.slice(3)] = t.value; commit({ noRender: true, debounce: true }); });
    const rv = pane.querySelector('[data-act="mini-reveal"]'); if (rv) rv.onclick = () => { S.mini.reveal = !S.mini.reveal; commit(); };
    const rs = pane.querySelector('[data-act="mini-reset"]'); if (rs) rs.onclick = () => { S.mini = blankMini(); commit(); };
    if (focusK) { const e = pane.querySelector(`[data-k="${focusK}"]`); if (e) e.focus(); }
  }

  /* ── 원장 노트 (보드에서만, 켤 때만) ── */
  function renderTeacher() {
    const box = $('#c-teacher'); box.hidden = !(isBoard && teacherOpen); if (box.hidden) { box.innerHTML = ''; return; }
    const st = stepById[S.step], t = st.teacher || {};
    let h = `<div class="c-t-head">원장 노트 <small>프로젝터에 보이는 중</small></div><h4>${esc(st.title)} <small>${esc(st.month)} ${esc(st.no)}${st.date ? ' · ' + esc(st.date) : ''}</small></h4>`;
    if (t.see) h += `<p><b>볼 것</b> ${esc(t.see)}</p>`;
    if (t.trap && t.trap.length) h += `<p><b>걸릴 만한 곳</b></p><ul>${t.trap.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
    if (t.ask && t.ask.length) h += `<p><b>질문 순서</b></p><ol>${t.ask.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    if (t.timing) h += `<p><b>진행표</b> ${esc(t.timing)}</p>`;
    if (st.mini) h += `<p><b>Mini 정답</b> (${esc(st.mini.when || '')})${st.mini.draft ? ' <span class="c-draft">초안 · 원장 확인 전</span>' : ''}</p><ol>${st.mini.cards.map(c => `<li>${c.ok ? '맞음' : '틀림'} — ${esc(c.en)}</li>`).join('')}</ol>`;
    h += `<div class="c-row"><button type="button" class="c-btn" id="c-stamp">${S.prog[st.id] ? '배움 표시 지우기' : '오늘 배움 표시'}</button></div>`;
    box.innerHTML = h;
    $('#c-stamp').onclick = () => { const p = SYNC.records.progress(); if (p[st.id]) delete p[st.id]; else { const d = new Date(); p[st.id] = `${d.getMonth() + 1}/${d.getDate()}`; } SYNC.records.setProgress(p); S.prog = p; commit(); };
  }

  /* ── 시작 ── */
  if (!ROLE) {
    document.body.classList.add('pick');
    $('#c-pane').innerHTML = `<div class="c-pickrole"><h1>수학 수업판</h1><p>이 기기는 누가 쓰나요?</p><div class="c-row"><a class="c-btn primary big" href="?role=board">원장 (프로젝터 iPad)</a><a class="c-btn big" href="?role=student">학생 (태블릿)</a></div></div>`;
    $('#c-path').hidden = true; $('#c-tabs').hidden = true;
    return;
  }
  render();
  const want = qs.get('room') || (() => { try { return sessionStorage.getItem('mt_room_' + ROLE); } catch (e) { return null; } })();
  if (want && /^\d{4}$/.test(want)) join(want);
  window.addEventListener('beforeunload', e => { if (isBoard && link) { e.preventDefault(); e.returnValue = ''; } });
})();
