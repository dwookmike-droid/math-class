/* 오늘의 수학 (수업판) — 화면과 동기화
   역할: ?role=board (원장 iPad · 프로젝터) / ?role=student (학생 태블릿), 방 번호 ?room=1234
   한 화면에 한 가지. 아래 「수업 순서」를 원장이 넘기면 학생 화면이 따라온다(Desmos의 Sync to me).
   「멈춤」은 학생 화면을 덮어 앞을 보게 한다(Pause). 공유 상태 S 하나를 두 기기가 주고받는다. */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const minus = v => String(v).replace(/-/g, '−');
  const qs = new URLSearchParams(location.search);
  // 역할·방 번호: ?role=student&room=1234 (웹) 또는 #student-1234 (아티팩트는 # 뒤만 넘어온다)
  const hm = (location.hash.match(/^#(board|student)(?:-(\d{4}))?$/) || []);
  const pickRole = () => { const r = qs.get('role') || hm[1]; return r === 'board' || r === 'student' ? r : null; };
  let ROLE = pickRole();
  let isBoard = ROLE === 'board';
  const CFG = window.MT_CONFIG || {};
  const STEPS = CLASS.steps, stepById = Object.fromEntries(STEPS.map(s => [s.id, s]));
  const lessonById = Object.fromEntries(CONTENT.lessons.map(l => [l.id, l]));
  const flowOf = st => st && st.slides ? st.slides.map((sl, i) => ['L' + i, sl.label]).concat([['prob', '문제 더 풀기'], ['notes', '틀린 문제']]) : FLOW;
  const slideOf = st => st && st.slides && /^L\d+$/.test(S.at) ? st.slides[+S.at.slice(1)] : null;
  const FLOW = [['ask', '질문'], ['do', '해 보기'], ['sum', '정리'], ['prob', '문제'], ['mini', '틀린 말'], ['words', '단어'], ['notes', '틀린 문제']];
  const WHY = ['계산 실수', '부호를 놓침', '개념이 헷갈림', '문제를 잘못 읽음'];
  const blankPr = () => ({ gen: '', seed: 0, ans: '', work: '', checked: false, ok: null, why: '', hint: 0 });
  const blankMini = () => ({ picks: [null, null, null], fixes: ['', '', ''], reveal: false });
  let S = { step: 's1', at: 'ask', predict: '', viz: null, pr: blankPr(), mini: blankMini(), hideKo: false, askShow: false, exOpen: [], act: {}, actShow: [], pause: false, prog: SYNC.records.progress(), ver: 0 };
  let link = null, linkState = 'off', room = null, applying = false, peerSeen = false, sheet = null;
  const connected = () => !!link && linkState === 'on';
  const follow = () => ROLE === 'student' && !!link;        // 방에 들어온 학생은 원장 화면을 따라간다
  const canLead = () => !follow();                          // 단원·순서를 바꿀 수 있는가
  const canAnswer = () => !isBoard || !connected() || !peerSeen;  // 학생이 들어와 있으면 원장은 보기만

  // 캔버스 도구(그래프·수직선 걷기)도 밝은 화면에 맞춘다
  VIZ.helpers.theme2d({ bg: '#FFFFFF', grid: '#ECE8DF', axis: '#5B6470', ink: '#1F2328', dim: '#8A9099', a: '#2563EB', b: '#C2410C', c: '#16A34A', hi: '#E5484D', red: '#E5484D', green: '#16A34A', hudBg: 'rgba(255,255,255,0.94)', hudInk: '#1F2328' }, '600 17px Pretendard, "Noto Sans KR", sans-serif');

  /* ── 주고받기 ── */
  let sendTimer = 0;
  function commit(o = {}) {
    S.ver++;
    if (!o.quiet) render();
    if (!link) return;
    clearTimeout(sendTimer);
    const go = () => link && link.send({ t: 'state', s: S });
    if (o.debounce) sendTimer = setTimeout(go, 250); else go();
  }
  function onMsg(m) {
    if (!peerSeen) { peerSeen = true; setTimeout(render, 0); }
    if (m.t === 'hello' && isBoard) { link.send({ t: 'state', s: S, force: true }); return; }
    if (m.t === 'state' && m.s) {
      if (m.s.ver < S.ver && !m.force) return;
      S = m.s; S.prog = isBoard ? SYNC.records.progress() : (m.s.prog || {});
      render({ remote: true });
    }
    if (m.t === 'att' && m.a) { SYNC.records.add(m.a); if (S.at === 'notes') render({ remote: true }); }
  }
  async function join(code) {
    room = code; peerSeen = false; if (ROLE === 'student') S.ver = 0;
    try { sessionStorage.setItem('mt_room_' + ROLE, code); } catch (e) { /* ignore */ }
    linkState = 'wait'; renderTop();
    link = await SYNC.connect(code, onMsg, st => {
      linkState = st; renderTop();
      if (st === 'on' && link) link.send(ROLE === 'student' ? { t: 'hello' } : { t: 'state', s: S });
    });
    if (!link) linkState = 'err';
    render();
  }
  function leave() { if (link) link.close(); link = null; linkState = 'off'; room = null; peerSeen = false; S.pause = false; try { sessionStorage.removeItem('mt_room_' + ROLE); } catch (e) { /* ignore */ } render(); }

  /* ── 위 ── */
  // 화면 크기 (이 기기에만 적용, 학생 화면과 맞추지 않음): 70% ~ 200%
  let ZOOM = 1; try { ZOOM = Math.min(2, Math.max(0.7, parseFloat(localStorage.getItem('mt_zoom_' + ROLE)) || 1)); } catch (e) { /* ignore */ }
  function applyZoom() { document.documentElement.style.setProperty('--kz', ZOOM); try { localStorage.setItem('mt_zoom_' + ROLE, ZOOM); } catch (e) { /* ignore */ } }
  function setZoom(z) { ZOOM = Math.round(Math.min(2, Math.max(0.7, z)) * 10) / 10; applyZoom(); renderTop(); if (S.at === 'do' || slideOf(stepById[S.step])) window.dispatchEvent(new Event('resize')); }
  applyZoom();
  document.addEventListener('keydown', e => { if (!(e.ctrlKey || e.metaKey)) return; if (e.key === '=' || e.key === '+') { e.preventDefault(); setZoom(ZOOM + 0.1); } else if (e.key === '-') { e.preventDefault(); setZoom(ZOOM - 0.1); } else if (e.key === '0') { e.preventDefault(); setZoom(1); } });
  function renderTop() {
    const st = stepById[S.step];
    $('#k-unit-sub').textContent = `${st.month} ${st.no}${st.date ? ' · ' + st.date : ''}`;
    $('#k-unit-t').textContent = st.title;
    $('#k-unit').disabled = !canLead();
    const r = $('#k-top-r'); r.innerHTML = '';
    const chip = (t, cls) => { const c = document.createElement('span'); c.className = 'k-chip ' + cls; c.textContent = t; r.appendChild(c); };
    const btn = (t, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'k-btn ' + cls; b.textContent = t; b.onclick = fn; r.appendChild(b); return b; };
    if (isBoard) {
      if (!link) btn('수업 열기', () => join(SYNC.newRoom()).then(showQR), 'primary');
      else {
        chip(connected() ? (peerSeen ? `학생 연결됨 · ${room}` : `학생 기다리는 중 · ${room}`) : '연결 중…', connected() && peerSeen ? 'on' : 'wait');
        btn('QR', showQR);
        btn(S.pause ? '학생 화면 다시 열기' : '학생 화면 멈추기', () => { S.pause = !S.pause; commit(); }, S.pause ? 'warn' : '');
      }
      btn('원장 노트', () => openSheet('teacher'), sheet === 'teacher' ? 'warn' : 'ghost');
    } else if (ROLE === 'student') {
      if (link) { chip(connected() ? '선생님과 연결됨' : linkState === 'err' ? '연결 안 됨' : '연결 중…', connected() ? 'on' : linkState === 'err' ? 'err' : 'wait'); btn('나가기', askLeave, 'ghost'); }
      else btn('선생님 방 들어가기', askRoom, 'primary');
    }
    const z = document.createElement('div'); z.className = 'k-zoom'; z.setAttribute('aria-label', '화면 크기');
    [['−', () => setZoom(ZOOM - 0.1), '작게'], [Math.round(ZOOM * 100) + '%', () => setZoom(1), '원래 크기로'], ['+', () => setZoom(ZOOM + 0.1), '크게']].forEach(([t, fn, tip]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.title = tip; b.setAttribute('aria-label', '화면 ' + tip); b.onclick = fn; z.appendChild(b); });
    r.prepend(z);
    $('#k-pause').hidden = !(ROLE === 'student' && link && S.pause);
  }
  function showQR() {
    if (!room) return;
    const url = CFG.shareUrl ? CFG.shareUrl + '#student-' + room : location.origin + location.pathname + '?role=student&room=' + room;
    let qr = ''; try { const q = qrcode(0, 'M'); q.addData(url); q.make(); qr = q.createSvgTag({ cellSize: 7, margin: 2, scalable: true }); } catch (e) { qr = ''; }
    modal(`<h2>태블릿으로 찍어요</h2><div class="k-qr">${qr}</div><div class="k-note">카메라가 안 되면 학생 화면에서 「선생님 방 들어가기」를 누르고 이 번호를 넣어요</div><div class="k-room">${room}</div><button type="button" class="k-btn primary big" data-close>닫기</button>`);
  }
  function askRoom() {
    modal(`<h2>선생님 방 번호</h2><p class="k-note">선생님 화면에 보이는 4자리 수</p><input class="k-roomin" id="k-roomin" inputmode="numeric" maxlength="4" autocomplete="off"><div class="k-row" style="justify-content:center"><button type="button" class="k-btn primary big" id="k-go">들어가기</button><button type="button" class="k-btn ghost" data-close>혼자 할래요</button></div>`);
    const inp = $('#k-roomin'); inp.focus();
    const go = () => { const v = (inp.value.match(/\d{4}/) || [])[0]; if (!v) { inp.classList.add('bad'); return; } closeModal(); join(v); };
    $('#k-go').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go(); };
  }
  function askLeave() {
    modal(`<h2>선생님 방에서 나갈까요?</h2><p class="k-note">나가면 선생님 화면을 따라가지 않고 혼자 풀어요.</p><div class="k-row" style="justify-content:center"><button type="button" class="k-btn primary big" id="k-leave">네, 나갈래요</button><button type="button" class="k-btn ghost" data-close>아니요, 계속할래요</button></div>`);
    $('#k-leave').onclick = () => { closeModal(); leave(); };
  }
  function modal(html) { const m = $('#k-modal'); m.hidden = false; m.innerHTML = `<div class="k-box">${html}</div>`; m.querySelectorAll('[data-close]').forEach(b => b.onclick = closeModal); m.onclick = e => { if (e.target === m) closeModal(); }; }
  function closeModal() { $('#k-modal').hidden = true; }

  /* ── 아래: 수업 순서 ── */
  function renderFlow() {
    const nav = $('#k-flow'); nav.innerHTML = '';
    const st0 = stepById[S.step], FL = flowOf(st0);
    const idx = FL.findIndex(f => f[0] === S.at);
    const go = i => {
      if (!canLead() || i < 0 || i >= FL.length) return; S.at = FL[i][0];
      const sl = slideOf(st0);
      if (sl && sl.tools) { if (!S.viz || !sl.tools.some(t => t.type === S.viz.type && t.preset === S.viz.preset)) S.viz = vizSpec(sl.tools[0]); }
      else if (S.at === 'do' && !S.viz) { const t0 = st0.tools[0]; if (t0) S.viz = vizSpec(t0); }
      commit();
    };
    const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'k-btn ghost k-nav'; prev.textContent = '‹ 이전'; prev.disabled = !canLead() || idx === 0; prev.onclick = () => go(idx - 1);
    const steps = document.createElement('div'); steps.className = 'k-steps';
    FL.forEach(([k, t], i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'k-step' + (i === idx ? ' on' : i < idx ? ' past' : ''); b.innerHTML = `<i>${i + 1}</i><span>${t}</span>`; b.disabled = !canLead(); b.onclick = () => go(i); steps.appendChild(b); });
    const next = document.createElement('button'); next.type = 'button'; next.className = 'k-btn primary k-nav'; next.textContent = '다음 ›'; next.disabled = !canLead() || idx === FL.length - 1; next.onclick = () => go(idx + 1);
    nav.append(prev, steps, next);
    if (follow()) { prev.hidden = true; next.hidden = true; }
  }
  function vizSpec(t) { return { type: t.type, preset: t.preset, params: null, _new: Date.now() }; }

  /* ── 판: 단원 고르기 · 원장 노트 ── */
  function openSheet(kind) { sheet = sheet === kind ? null : kind; renderSheet(); renderTop(); }
  function renderSheet() {
    const el = $('#k-sheet'); el.hidden = !sheet; el.className = 'k-sheet' + (sheet === 'teacher' ? ' k-teacher' : '');
    if (!sheet) { el.innerHTML = ''; return; }
    const close = '<button type="button" class="k-btn" data-x>닫기</button>';
    if (sheet === 'units') {
      let h = `<div class="k-sheet-head"><h2>어느 단원을 할까요?</h2>${close}</div>`;
      for (const mo of CLASS.months) {
        const list = STEPS.filter(s => s.month === mo); if (!list.length) continue;
        h += `<div class="k-month">${esc(mo === '나중에' ? '나중에 배울 것 (먼저 봐도 돼요)' : mo)}</div><div class="k-units">`;
        h += list.map(s => `<button type="button" class="k-u${s.id === S.step ? ' on' : ''}${s.later ? ' later' : ''}" data-u="${s.id}"><small>${esc(s.no)}</small><b>${esc(s.title)}</b>${S.prog[s.id] ? `<span class="done">✓ 배움 ${esc(S.prog[s.id])}</span>` : ''}</button>`).join('');
        h += `</div>`;
      }
      el.innerHTML = h;
      el.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { S.step = b.dataset.u; S.at = flowOf(stepById[b.dataset.u])[0][0]; S.predict = ''; S.viz = null; S.pr = blankPr(); S.mini = blankMini(); S.askShow = false; S.exOpen = []; S.act = {}; S.actShow = []; sheet = null; renderSheet(); commit(); });
    } else {
      const st = stepById[S.step], t = st.teacher || {};
      let h = `<div class="k-sheet-head"><h2>원장 노트 · ${esc(st.title)}</h2>${close}</div><p class="k-note">프로젝터에도 보입니다. 다 보면 닫으세요.</p>`;
      if (t.see) h += `<h3>이 단원에서 볼 것</h3><p>${esc(t.see)}</p>`;
      if (t.trap && t.trap.length) h += `<h3>학생이 자주 틀리는 곳</h3><ul>${t.trap.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      if (t.ask && t.ask.length) h += `<h3>이 순서로 물어보기</h3><ol>${t.ask.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
      if (t.timing) h += `<h3>시간 배분</h3><p>${esc(t.timing)}</p>`;
      if (st.mini) h += `<h3>틀린 말 찾기 정답 <small>${esc(st.mini.when || '')}</small>${st.mini.draft ? '<span class="k-draft">초안</span>' : ''}</h3><ol>${st.mini.cards.map(c => `<li><b>${c.ok ? '맞음' : '틀림'}</b> — ${esc(c.ko)}${c.fix ? ` → ${esc(c.fix)}` : ''}</li>`).join('')}</ol>`;
      h += `<div class="k-row"><button type="button" class="k-btn" id="k-stamp">${S.prog[st.id] ? '배움 표시 지우기' : '오늘 배운 단원으로 표시'}</button></div>`;
      el.innerHTML = h;
      $('#k-stamp').onclick = () => { const p = SYNC.records.progress(); if (p[st.id]) delete p[st.id]; else { const d = new Date(); p[st.id] = `${d.getMonth() + 1}/${d.getDate()}`; } SYNC.records.setProgress(p); S.prog = p; commit(); renderSheet(); };
    }
    el.querySelector('[data-x]').onclick = () => { sheet = null; renderSheet(); renderTop(); };
  }

  /* ── 가운데: 한 화면 ── */
  function render(o = {}) {
    renderTop(); renderFlow();
    const st = stepById[S.step];
    if (!flowOf(st).some(f => f[0] === S.at)) S.at = flowOf(st)[0][0];
    const scr = $('#k-screen'), tool = $('#k-tool');
    const sl = slideOf(st), isTool = S.at === 'do' || !!(sl && sl.tools);
    tool.hidden = !isTool; scr.hidden = isTool;
    if (isTool) return renderDo(st, o, sl);
    if (VIZ.getState()) { applying = true; VIZ.dispose(); applying = false; mountedKey = null; }
    const focus = o.remote && document.activeElement && scr.contains(document.activeElement) ? document.activeElement.dataset.k : null;
    const html = sl ? slideHTML(st, sl) : { ask: askHTML, sum: sumHTML, prob: probHTML, mini: miniHTML, words: wordsHTML, notes: notesHTML }[S.at](st);
    scr.innerHTML = `<div class="k-wrap">${html}</div>`;
    if (sl) bindTasks(scr, sl.tasks || [], S.at); else ({ ask: bindAsk, sum: bindSum, prob: bindProb, mini: bindMini, words: bindWords }[S.at] || (() => { }))(st);
    if (focus) { const e = scr.querySelector(`[data-k="${focus}"]`); if (e) { e.focus(); try { e.setSelectionRange(e.value.length, e.value.length); } catch (er) { /* ignore */ } } }
    if (!o.remote) scr.scrollTop = 0;
    if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([scr]).catch(() => { });
    if (sheet) renderSheet();
  }
  const splitQ = q => { const m = String(q || '').match(/^(.*?)\s*\((.*)\)\s*$/); return m ? { en: m[1], ko: m[2] } : { en: '', ko: q }; };

  // 1 질문: 답을 배우기 전에 먼저 생각을 적는다
  function askHTML(st) {
    const q = splitQ(st.question);
    const story = (st.story || []).length ? `<div class="k-story"><div class="k-story-t">이런 일이 있어요</div>${st.story.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : '';
    return `${story}<div class="k-eyebrow">오늘의 질문</div><h1 class="k-h">${esc(q.ko)}</h1>${q.en ? `<p class="k-en">${esc(q.en)}</p>` : ''}
      ${st.later ? '<p class="k-note">수업에서는 3월 뒤에 배우는 단원이에요. 먼저 봐도 괜찮아요.</p>' : ''}
      <div class="k-card"><label class="k-label" for="k-pred">내 생각 먼저 (틀려도 괜찮아요)</label><textarea class="k-text" id="k-pred" data-k="pred" placeholder="왜 그럴까? 한두 줄로" ${canAnswer() ? '' : 'readonly'}>${esc(S.predict)}</textarea></div>
      ${(st.answer || []).length ? `${canLead() ? `<div class="k-row"><button type="button" class="k-btn${S.askShow ? '' : ' primary big'}" data-act="ans">${S.askShow ? '답 가리기' : '답과 설명 보기'}</button></div>` : (S.askShow ? '' : '<p class="k-note">생각을 적고 나면 선생님이 답을 보여 줘요.</p>')}
      ${S.askShow ? `<div class="k-card k-answer"><div class="k-eyebrow">답과 설명</div>${st.answer.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}` : ''}`;
  }
  function bindAsk() { const t = $('#k-pred'); if (t) t.oninput = () => { S.predict = t.value; commit({ quiet: true, debounce: true }); }; const a = $('#k-screen [data-act="ans"]'); if (a) a.onclick = () => { S.askShow = !S.askShow; commit(); }; }

  // 3 정리: 교과서 핵심을 번호 카드로
  function sumHTML(st) {
    const l = lessonById[st.lesson];
    if (!l) return '<p class="k-note">정리할 내용이 아직 없어요.</p>';
    const keys = (st.sum || l.keys || []).map(k => esc(k).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'));
    return `<div class="k-eyebrow">${esc(l.unit)} · 꼭 알아 둘 것</div><h1 class="k-h">${esc(st.title)}</h1><ol class="k-keys">${keys.map(k => `<li><div>${k}</div></li>`).join('')}</ol>
      ${(st.ex || []).length ? `<h2 class="k-h2">예제로 확인하기</h2>${st.ex.map((e, i) => { const op = (S.exOpen || []).includes(i); return `<div class="k-card k-ex"><div class="k-eyebrow">예제 ${i + 1}</div><p class="k-prob">${esc(e.q)}</p>${op ? `<ol class="k-exsteps">${e.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><div class="k-fb ok"><b>답</b> ${esc(e.a)}</div>` : ''}${canLead() ? `<button type="button" class="k-btn${op ? ' ghost' : ''}" data-ex="${i}">${op ? '풀이 가리기' : '풀이 보기'}</button>` : (op ? '' : '<p class="k-note">먼저 공책에 풀어 봐요. 선생님이 풀이를 열어 줘요.</p>')}</div>`; }).join('')}` : ''}
      ${isBoard ? `<div class="k-row"><a class="k-btn ghost" href="${CFG.tutorUrl ? esc(CFG.tutorUrl) : 'tutor.html'}#${esc(l.id)}" target="_blank" rel="noopener">교과서처럼 자세한 설명 보기 ↗</a></div>` : ''}`;
  }

  function bindSum() { $('#k-screen').querySelectorAll('[data-ex]').forEach(b => b.onclick = () => { const i = +b.dataset.ex, o = S.exOpen || []; S.exOpen = o.includes(i) ? o.filter(x => x !== i) : o.concat(i); commit(); }); }

  // 2 해 보기: 조작 도구
  let mountedKey = null;
  const fmt = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  // 답 칸 + 정답 보기 (활동지·수업안 공용). key 는 「화면:번호」
  function tasksHTML(tasks, pre) {
    const ca = canAnswer(), show = S.actShow || [], A = S.act || {};
    return tasks.map((a, i) => { const k = pre + ':' + i, op = show.includes(k); return `<div class="k-act-q${op ? ' open' : ''}"><div class="k-act-t"><i>${i + 1}</i>${fmt(a.t)}</div><textarea class="k-text" data-a="${k}" rows="2" ${ca ? '' : 'readonly'} placeholder="여기에 답">${esc(A[k] || '')}</textarea>${op && a.a ? `<div class="k-fb ok"><b>정답</b> ${fmt(a.a)}</div>` : ''}${a.a && canLead() ? `<button type="button" class="k-btn sm${op ? ' ghost' : ''}" data-as="${k}">${op ? '정답 가리기' : '정답 보기'}</button>` : ''}</div>`; }).join('');
  }
  function bindTasks(box, tasks, pre) {
    box.querySelectorAll('[data-a]').forEach(t => t.oninput = () => { S.act = Object.assign({}, S.act, { [t.dataset.a]: t.value }); const hd = box.querySelector('.k-act-head span'); if (hd) hd.textContent = filled(tasks, pre); commit({ quiet: true, debounce: true }); });
    box.querySelectorAll('[data-as]').forEach(b => b.onclick = () => { const k = b.dataset.as, sh = S.actShow || []; S.actShow = sh.includes(k) ? sh.filter(x => x !== k) : sh.concat(k); commit(); });
  }
  const filled = (tasks, pre) => `${tasks.filter((_, i) => ((S.act || {})[pre + ':' + i] || '').trim()).length} / ${tasks.length} 칸 채움`;
  function slideBody(sl) {
    let h = '';
    if (sl.terms) h += `<div class="k-terms">${sl.terms.map(w => `<div class="k-term"><div class="en">${esc(w.en)}</div><div class="say">[${esc(w.say)}]</div><div class="ko">${esc(w.ko)}</div><div class="mean">${esc(w.mean)}</div><div class="ex">${esc(w.ex)}</div></div>`).join('')}</div>`;
    if (sl.body) h += `<div class="k-body">${sl.body.map(t => `<p>${fmt(t)}</p>`).join('')}</div>`;
    if (sl.table) h += `<table class="k-tbl"><thead><tr>${sl.table[0].map(c => `<th>${fmt(c)}</th>`).join('')}</tr></thead><tbody>${sl.table.slice(1).map(r => `<tr>${r.map(c => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    if (sl.body2) h += `<div class="k-body">${sl.body2.map(t => `<p>${fmt(t)}</p>`).join('')}</div>`;
    return h;
  }
  function slideHTML(st, sl) {
    const n = +S.at.slice(1);
    let h = `<div class="k-eyebrow">${n + 1} / ${st.slides.length} · 약 ${sl.min}분</div><h1 class="k-h">${esc(sl.title)}</h1>${sl.en ? `<p class="k-en">${esc(sl.en)}</p>` : ''}${slideBody(sl)}`;
    if ((sl.tasks || []).length) h += `<div class="k-card k-act k-act-in"><div class="k-act-head"><b>해 보기</b><span>${filled(sl.tasks, S.at)}</span></div>${tasksHTML(sl.tasks, S.at)}</div>`;
    if (sl.hw) h += `<div class="k-card k-hw"><div class="k-eyebrow">숙제</div><ol>${sl.hw.map(t => `<li>${fmt(t)}</li>`).join('')}</ol></div>`;
    return h;
  }
  function renderAct(st, o, sl) {
    const tool = $('#k-tool'); let box = $('#k-act');
    const tasks = sl ? (sl.tasks || []) : (st.act || []), pre = sl ? S.at : 'act';
    const on = !!(sl || tasks.length);
    tool.classList.toggle('has-act', on); tool.classList.toggle('act-only', on && !(sl ? sl.tools : st.tools).length);
    if (!on) { if (box) box.remove(); return; }
    if (!box) { box = document.createElement('aside'); box.id = 'k-act'; box.className = 'k-act'; tool.appendChild(box); }
    const foc = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset.a : null;
    if (foc && !o.remote && box.dataset.at === S.at + S.step) return;  // 내가 쓰는 중이면 다시 그리지 않는다
    box.dataset.at = S.at + S.step;
    const head = sl ? `<div class="k-eyebrow">${+S.at.slice(1) + 1} / ${st.slides.length} · 약 ${sl.min}분</div><h2 class="k-act-title">${esc(sl.title)}</h2>${slideBody(sl)}` : `<p class="k-note">위에서 도구를 고르고, 순서대로 해 보면서 답을 적어요.</p>`;
    box.innerHTML = head + (tasks.length ? `<div class="k-act-head"><b>${sl ? '해 보기' : '활동지'}</b><span>${filled(tasks, pre)}</span></div>${tasksHTML(tasks, pre)}` : '');
    bindTasks(box, tasks, pre);
    if (foc) { const e = box.querySelector(`[data-a="${foc}"]`); if (e) { e.focus(); try { e.setSelectionRange(e.value.length, e.value.length); } catch (er) { /* ignore */ } } }
  }
  function renderDo(st, o = {}, sl = null) {
    renderAct(st, o, sl);
    const tools = sl ? sl.tools : st.tools;
    const pick = $('#k-toolpick'); pick.innerHTML = '';
    if (!tools.length) pick.innerHTML = '<span class="k-note">이 단원은 도구 없이 공책에 풀어요.</span>';
    for (const t of tools) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'k-btn' + (S.viz && S.viz.type === t.type && S.viz.preset === t.preset ? ' on' : ''); b.textContent = t.label;
      b.disabled = !canLead(); b.onclick = () => { S.viz = vizSpec(t); commit(); };
      pick.appendChild(b);
    }
    if (!S.viz) { if (VIZ.getState()) { applying = true; VIZ.dispose(); applying = false; } mountedKey = null; return; }
    const key = S.viz.type + ':' + S.viz.preset + ':' + S.viz._new;
    applying = true;
    try {
      if (mountedKey !== key || !VIZ.getState()) {
        VIZ.mount($('#viz'), $('#viz-hud'), $('#viz-controls'), { type: S.viz.type, preset: S.viz.preset, params: S.viz.params || undefined });
        mountedKey = key; if (!S.viz.params) { const g = VIZ.getState(); S.viz.params = g ? g.params : null; }
      } else if (S.viz.params) {
        const cur = VIZ.getState(); if (!cur || JSON.stringify(cur.params) !== JSON.stringify(S.viz.params)) VIZ.setParams(S.viz.type, S.viz.params);
      }
    } finally { applying = false; }
  }
  VIZ.onChange(state => {
    if (applying || !state || !S.viz || (S.at !== 'do' && !(slideOf(stepById[S.step]) || {}).tools)) return;
    if (JSON.stringify(state.params) === JSON.stringify(S.viz.params)) return;
    S.viz.params = state.params; commit({ quiet: true });
  });

  // 4 문제: 한 문제씩, 힌트는 한 줄씩, 틀리면 까닭 고르기
  function todayCount() { const d = new Date().toDateString(); return SYNC.records.all().filter(a => new Date(a.at).toDateString() === d).length; }
  function probHTML(st) {
    if (!st.practice.length) return '<p class="k-note">이 단원은 아직 문제가 없어요.</p>';
    if (!S.pr.gen) { S.pr.gen = st.practice[0]; S.pr.seed = [...st.id].reduce((h, c) => h * 31 + c.charCodeAt(0), 7); }
    const it = PRACTICE.make(S.pr.gen, S.pr.seed); probHTML.item = it;
    const ca = canAnswer(), locked = S.pr.checked;
    let h = `<div class="k-kinds">${st.practice.map(g => `<button type="button" class="k-kind${S.pr.gen === g ? ' on' : ''}" data-gen="${g}" ${canLead() ? '' : 'disabled'}>${esc(PRACTICE.G[g].name)}</button>`).join('')}</div>`;
    h += `<div class="k-card"><div class="k-eyebrow">문제 <span class="k-count">· 오늘 ${todayCount()}개 풀었어요</span></div><p class="k-prob">${esc(it.q)}</p>`;
    if (it.type === 'choice') h += `<div class="k-choices">${it.choices.map(c => `<button type="button" class="k-choice${S.pr.ans === c ? ' on' : ''}" data-c="${esc(c)}" ${ca && !locked ? '' : 'disabled'}>${esc(c)}</button>`).join('')}</div>`;
    else {
      const numeric = ['int', 'list', 'pair', 'frac'].includes(it.type);
      h += `<div class="k-ansrow"><input class="k-input" data-k="ans" value="${esc(S.pr.ans)}" inputmode="${numeric ? 'numeric' : 'text'}" autocomplete="off" placeholder="${esc(it.hint)}" ${ca && !locked ? '' : 'readonly'}>${numeric && ca && !locked ? '<button type="button" class="k-btn k-sign" data-sign title="음수 부호 넣기·빼기">−</button>' : ''}</div>`;
    }
    if (locked) {
      if (S.pr.ok) h += `<div class="k-fb ok">맞았어요. ${S.pr.work ? '생각한 과정도 잘 적었어요.' : '다음엔 어떻게 생각했는지도 한 줄 써 봐요.'}</div>`;
      else h += `<div class="k-fb bad">내가 쓴 답 「${esc(minus(S.pr.ans))}」, 맞는 답과 달라요. 왜 틀렸는지 아래에서 하나 골라 봐요.<div class="k-whys">${WHY.map(w => `<button type="button" class="k-why${S.pr.why === w ? ' on' : ''}" data-why="${w}" ${ca ? '' : 'disabled'}>${w}</button>`).join('')}</div></div>`;
    }
    const showAll = locked && (S.pr.ok || S.pr.why);
    const n = showAll ? it.sol.length : S.pr.hint;
    if (n) h += `<div class="k-hints">${it.sol.slice(0, n).map((s, i) => `<div class="k-hint"><b>${showAll ? '풀이' : '힌트'} ${i + 1}</b>${esc(s)}</div>`).join('')}${showAll ? `<div class="k-hint"><b>답</b>${esc(answerText(it))}</div>` : ''}</div>`;
    h += `<div style="margin-top:16px"><label class="k-label">어떻게 생각했나요? (한 줄)</label><textarea class="k-text" data-k="work" rows="2" style="min-height:72px" ${ca ? '' : 'readonly'} placeholder="예: 2로 먼저 나눴다">${esc(S.pr.work)}</textarea></div>`;
    h += `<div class="k-row">`;
    if (!locked && ca) h += `<button type="button" class="k-btn primary big" data-act="check">확인</button>`;
    if (!locked && S.pr.hint < it.sol.length) h += `<button type="button" class="k-btn" data-act="hint">힌트 ${S.pr.hint ? '한 줄 더' : '보기'}</button>`;
    if (canLead() && (locked || isBoard)) h += `<button type="button" class="k-btn${locked ? ' primary big' : ''}" data-act="next">다음 문제</button>`;
    h += `</div>`;
    return h + `</div>`;
  }
  function bindProb(st) {
    const scr = $('#k-screen'), it = probHTML.item;
    scr.querySelectorAll('[data-gen]').forEach(b => b.onclick = () => newQ(b.dataset.gen));
    scr.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { S.pr.ans = b.dataset.c; commit(); });
    const ans = scr.querySelector('[data-k="ans"]');
    if (ans) { ans.oninput = () => { S.pr.ans = ans.value; commit({ quiet: true, debounce: true }); }; ans.onkeydown = e => { if (e.key === 'Enter') check(it); }; }
    const sg = scr.querySelector('[data-sign]'); if (sg) sg.onclick = () => { const v = String(S.pr.ans).trim(); S.pr.ans = /^[-−]/.test(v) ? v.replace(/^[-−]\s*/, '') : '−' + v; commit(); const e = $('#k-screen [data-k="ans"]'); if (e) e.focus(); };
    const work = scr.querySelector('[data-k="work"]'); if (work) work.oninput = () => { S.pr.work = work.value; commit({ quiet: true, debounce: true }); };
    const act = (k, fn) => { const b = scr.querySelector(`[data-act="${k}"]`); if (b) b.onclick = fn; };
    act('check', () => check(it)); act('hint', () => { S.pr.hint++; commit(); }); act('next', () => newQ(S.pr.gen));
    scr.querySelectorAll('[data-why]').forEach(b => b.onclick = () => { S.pr.why = b.dataset.why; record(it); commit(); });
  }
  function newQ(gen) { S.pr = blankPr(); S.pr.gen = gen; S.pr.seed = Math.floor(Math.random() * 1e9); commit(); }
  function check(it) {
    if (S.pr.checked) return;
    if (!String(S.pr.ans).trim()) { const e = $('#k-screen [data-k="ans"]'); if (e) e.focus(); return; }
    S.pr.checked = true; S.pr.ok = PRACTICE.check(it.type, it.ans, S.pr.ans); record(it); commit();
  }
  function answerText(it) {
    const a = it.ans, m = v => v < 0 ? '−' + (-v) : String(v);
    if (it.type === 'list') return a.map(m).join(', ');
    if (it.type === 'pair') return `(${m(a[0])}, ${m(a[1])})`;
    if (it.type === 'frac') return a[1] === 1 ? m(a[0]) : `${a[0] < 0 ? '−' : ''}${Math.abs(a[0])}/${a[1]}`;
    if (it.type === 'lin') { const [p, q] = a; let s = p ? (p === 1 ? '' : p === -1 ? '−' : m(p)) + 'x' : ''; if (q) s += s ? (q > 0 ? ' + ' : ' − ') + Math.abs(q) : m(q); return s || '0'; }
    if (it.type === 'factor') { const c = {}; a.forEach(x => c[x] = (c[x] || 0) + 1); const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return Object.keys(c).map(p => c[p] > 1 ? p + String(c[p]).split('').map(d => SUP[+d]).join('') : p).join(' × '); }
    if (it.type === 'power') { const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return a[0] + String(a[1]).split('').map(d => SUP[+d]).join(''); }
    return typeof a === 'number' ? m(a) : String(a);
  }
  function record(it) {
    const a = { id: S.pr.seed + '-' + S.pr.gen, step: S.step, gen: S.pr.gen, q: it.q, ans: S.pr.ans, right: answerText(it), work: S.pr.work, ok: S.pr.ok, why: S.pr.why, at: Date.now() };
    SYNC.records.add(a); if (link) link.send({ t: 'att', a });
  }

  // 5 틀린 말 찾기 (Mini 카드)
  function miniHTML(st) {
    if (!st.mini) return '<p class="k-note">이 단원에는 틀린 말 찾기가 없어요.</p>';
    const ca = canAnswer();
    let h = `<div class="k-eyebrow">틀린 말 찾기</div><h1 class="k-h">AI 친구 미니가 한 말, 다 맞을까?</h1><p class="k-en">미니는 가끔 틀린 말을 해요. 틀린 말을 찾아서 바르게 고쳐 써요. 몇 개가 틀렸는지는 비밀이에요.</p><div class="k-minis">`;
    st.mini.cards.forEach((c, i) => {
      const pk = S.mini.picks[i];
      h += `<div class="k-mini${S.mini.reveal ? (c.ok ? ' t' : ' f') : ''}"><div class="k-who"><i>미니</i>${i + 1}번 말</div><div class="k-mini-ko">“${esc(c.ko)}”</div><div class="k-mini-en">${esc(c.en)}</div>
        <div class="k-row">${[['t', '맞는 말'], ['f', '틀린 말']].map(([v, t]) => `<button type="button" class="k-btn${pk === v ? ' on' : ''}" data-pick="${i}:${v}" ${ca ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
      if (pk === 'f') h += `<div style="margin-top:12px"><label class="k-label">어디가 틀렸는지 바르게 고쳐 써요 (영어로 쓰려면: I disagree because …)</label><textarea class="k-text" data-k="fix${i}" style="min-height:72px" ${ca ? '' : 'readonly'}>${esc(S.mini.fixes[i])}</textarea></div>`;
      if (S.mini.reveal) h += `<div class="k-fb ${c.ok ? 'ok' : 'bad'}">${c.ok ? '맞는 말이에요.' : '틀린 말이에요. → ' + esc(c.fix || '')}${pk ? (((pk === 't') === c.ok) ? ' 잘 찾았어요.' : ' 선생님과 다시 같이 봐요.') : ''}</div>`;
      h += `</div>`;
    });
    h += `</div>`;
    if (canLead()) h += `<div class="k-row"><button type="button" class="k-btn primary big" data-act="reveal">${S.mini.reveal ? '정답 가리기' : '정답 보기'}</button><button type="button" class="k-btn ghost" data-act="reset">처음부터</button></div>`;
    return h;
  }
  function bindMini() {
    const scr = $('#k-screen');
    scr.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { const [i, v] = b.dataset.pick.split(':'); S.mini.picks[+i] = S.mini.picks[+i] === v ? null : v; commit(); });
    scr.querySelectorAll('textarea[data-k^="fix"]').forEach(t => t.oninput = () => { S.mini.fixes[+t.dataset.k.slice(3)] = t.value; commit({ quiet: true, debounce: true }); });
    const rv = scr.querySelector('[data-act="reveal"]'); if (rv) rv.onclick = () => { S.mini.reveal = !S.mini.reveal; commit(); };
    const rs = scr.querySelector('[data-act="reset"]'); if (rs) rs.onclick = () => { S.mini = blankMini(); commit(); };
  }

  // 6 단어와 오늘의 영어 문장
  function wordsHTML(st) {
    let h = `<div class="k-eyebrow">단어</div><h1 class="k-h">오늘의 낱말 ${st.terms.length}개</h1>`;
    if (st.terms.length) h += `<div class="k-row" style="margin:0 0 14px">${canLead() ? `<button type="button" class="k-btn" data-act="hide">${S.hideKo ? '한국어 보이기' : '한국어 가리고 맞혀 보기'}</button>` : ''}</div><div class="k-words">${st.terms.map(([en, ko]) => `<button type="button" class="k-word"><span class="ko${S.hideKo ? ' hid' : ''}">${esc(ko)}</span><span class="en">${esc(en)}</span></button>`).join('')}</div>`;
    if (st.frame) h += `<div class="k-card" style="margin-top:18px"><div class="k-eyebrow">오늘의 영어 문장</div><div class="k-frame">${esc(st.frame)}</div><p class="k-note">빈칸을 채워 공책에 한 문장 써요.</p></div>`;
    return h;
  }
  function bindWords() {
    const scr = $('#k-screen');
    const hb = scr.querySelector('[data-act="hide"]'); if (hb) hb.onclick = () => { S.hideKo = !S.hideKo; commit(); };
    scr.querySelectorAll('.k-word').forEach(b => b.onclick = () => { if (S.hideKo) b.querySelector('.ko').classList.toggle('hid'); });
  }

  // 7 오답 노트
  function notesHTML(st) {
    const log = SYNC.records.all().filter(a => a.ok === false);
    if (!log.length) return `<div class="k-eyebrow">틀린 문제 모음</div><h1 class="k-h">아직 비어 있어요</h1><p class="k-en">「문제」에서 틀린 문제가 여기에 저절로 모여요. 나중에 다시 풀어 봐요.</p>`;
    const row = a => `<li><div class="q">${esc(a.q)}</div><div class="a">내 답 <b>${esc(minus(a.ans || '(빈칸)'))}</b> · 맞는 답 <b>${esc(a.right || '')}</b>${a.why ? ` · 틀린 까닭: ${esc(a.why)}` : ''}</div>${a.work ? `<div class="a">내 생각: ${esc(a.work)}</div>` : ''}</li>`;
    const here = log.filter(a => a.step === st.id), rest = log.filter(a => a.step !== st.id);
    return `<div class="k-eyebrow">틀린 문제 모음</div><h1 class="k-h">다시 풀어 볼 문제 ${log.length}개</h1>${here.length ? `<h3>지금 단원</h3><ul class="k-notes">${here.slice(-15).reverse().map(row).join('')}</ul>` : ''}${rest.length ? `<h3>다른 단원</h3><ul class="k-notes">${rest.slice(-15).reverse().map(row).join('')}</ul>` : ''}`;
  }

  /* ── 시작 ── */
  $('#k-unit').onclick = () => { if (canLead()) openSheet('units'); };
  if (!ROLE) {
    const keep = $('#app').innerHTML;
    $('#app').innerHTML = `<div class="k-pick"><h1>오늘의 수학</h1><p class="k-en">이 기기는 누가 쓰나요?</p><div class="k-row"><a class="k-btn primary big" href="#board" data-role="board">선생님 (프로젝터 iPad)</a><a class="k-btn big" href="#student" data-role="student">학생 (태블릿)</a></div></div>`;
    $('#app').querySelectorAll('[data-role]').forEach(a => a.onclick = () => { ROLE = a.dataset.role; isBoard = ROLE === 'board'; $('#app').innerHTML = keep; $('#k-unit').onclick = () => { if (canLead()) openSheet('units'); }; boot(); });
    return;
  }
  boot();
  function boot() {
  render();
  const want = qs.get('room') || hm[2] || (() => { try { return sessionStorage.getItem('mt_room_' + ROLE); } catch (e) { return null; } })();
  if (want && /^\d{4}$/.test(want)) join(want);
  window.addEventListener('beforeunload', e => { if (isBoard && link) { e.preventDefault(); e.returnValue = ''; } });
  }
})();
