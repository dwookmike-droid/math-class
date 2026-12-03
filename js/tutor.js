/* 수학 3D 튜터 — AI 튜터 (claude.ai 아티팩트 내장 Claude / 로컬 Qwen mlx_lm 서버) */
const TUTOR = (function () {
  'use strict';
  const LOCAL_URL = 'http://127.0.0.1:8000';
  const engines = {};          // { claude: fn, local: fn }
  let engine = null;           // 현재 선택된 엔진 키
  let history = [];            // [{role, content}]
  let busy = false, abort = null;
  let lesson = null;           // 현재 단원 (app.js 가 넘겨줌)
  let els = {};
  let localModel = null;

  const SYSTEM = () => {
    const viz = (window.VIZ && VIZ.getState()) || null;
    const parts = [
      '당신은 한국 중·고등학교 수학 교사입니다. 학생이 지금 보고 있는 단원과 화면 상태를 알고 있습니다.',
      '규칙:',
      '- 한국어 존댓말. 짧은 문단, 한 번에 한 단계씩. 필요하면 번호 목록.',
      '- 수식은 반드시 TeX로: 인라인 $...$, 별도 줄은 $$...$$. 예: $\\frac{1}{3}\\pi r^2 h$',
      '- 학생이 문제 풀이를 물으면 정답을 바로 주지 말고 첫 단계 힌트만 주고 "다음 단계 해볼까요?"로 끝내세요. 학생이 "정답 알려줘" 또는 "풀이 전체"라고 하면 그때 전체 풀이를 주세요.',
      '- 개념 질문("왜?")에는 직관적인 이유 → 정확한 정의 → 예 하나 순서로 답하세요.',
      '- 학생의 오개념이 보이면 부드럽게 짚어 주세요.',
      '- 화면의 3D/그래프를 언급하며 "슬라이더를 …로 움직여 보세요"처럼 조작을 권해도 좋습니다.',
      '- 답변은 300자 안팎, 최대 600자. 마크다운 굵게(**)와 목록만 사용, 제목(#)은 쓰지 마세요.'
    ];
    if (lesson) {
      parts.push('', `[현재 단원] ${lesson.grade} · ${lesson.unit} · ${lesson.title}`);
      if (lesson.intro) parts.push(`[단원 요약] ${lesson.intro}`);
      if (lesson.keys) parts.push(`[핵심 개념·공식] ${lesson.keys.join(' / ')}`);
      if (lesson.origin) parts.push(`[공식의 배경·원리 요약] ${lesson.origin.replace(/\[\[viz:[^\]]*\]\]/g, '').replace(/[#*!`]/g, '').replace(/\s+/g, ' ').slice(0, 700)}`);
      parts.push('- 학생이 "왜", "어디서 나온", "누가 만든" 식으로 물으면 위 배경·원리를 바탕으로 유도 과정과 역사적 맥락을 함께 설명하세요.');
    }
    if (viz) parts.push(`[화면 시각화 상태] ${viz.describe || viz.type}`);
    return parts.join('\n');
  };

  /* ── 엔진 1: claude.ai 아티팩트 sample ── */
  async function detectClaude() {
    if (!window.claude || typeof window.claude.use !== 'function') return null;
    try { const s = await window.claude.use('sample'); return s || null; } catch (e) { return null; }
  }
  function makeClaudeEngine(sample) {
    return async function (messages, onText, signal) {
      // sample 은 system 역할이 없으므로 첫 user 메시지에 지시문을 붙인다
      const turns = messages.map((m, i) => ({ role: m.role, content: i === 0 && m.role === 'user' ? SYSTEM() + '\n\n[학생 질문]\n' + m.content : m.content }));
      const r = await sample(turns, { onText: u => onText(u.text), signal, cache: false, modelTier: 'default' });
      return r.text;
    };
  }

  /* ── 엔진 2: 로컬 mlx_lm 서버 (OpenAI 호환, SSE 스트리밍) ── */
  async function detectLocal() {
    if (location.protocol === 'https:' && !location.hostname.match(/^(localhost|127\.)/)) return null; // 혼합 콘텐츠로 차단됨
    try {
      const c = new AbortController(); const t = setTimeout(() => c.abort(), 4000);
      const r = await fetch(LOCAL_URL + '/v1/models', { signal: c.signal }); clearTimeout(t);
      if (!r.ok) return null;
      const j = await r.json(); localModel = (j.data && j.data[0] && j.data[0].id) || 'default';
      return true;
    } catch (e) { return null; }
  }
  async function localEngine(messages, onText, signal) {
    const body = { model: localModel || 'default', stream: true, max_tokens: 900, temperature: 0.4, messages: [{ role: 'system', content: SYSTEM() }, ...messages] };
    const r = await fetch(LOCAL_URL + '/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal });
    if (!r.ok) throw new Error('로컬 서버 응답 오류 ' + r.status);
    const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '', text = '';
    while (true) {
      const { value, done } = await reader.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const line of lines) {
        const s = line.trim(); if (!s.startsWith('data:')) continue;
        const payload = s.slice(5).trim(); if (payload === '[DONE]') continue;
        try { const j = JSON.parse(payload); const d = j.choices && j.choices[0] && j.choices[0].delta; if (d && d.content) { text += d.content; onText(text); } } catch (e) { /* partial */ }
      }
    }
    // Qwen thinking 태그 제거
    return text.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
  }

  /* ── 렌더링 ── */
  function md(s) {
    // 아주 작은 마크다운: 굵게, 인라인 코드, 목록, 문단. TeX 는 그대로 두고 MathJax 에 맡김
    const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines = esc(s).split('\n'); let out = '', list = null;
    const inline = t => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
    for (const raw of lines) {
      const l = raw.trimEnd();
      const m = l.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)$/);
      if (m) { const kind = m[1] ? 'ol' : 'ul'; if (list !== kind) { if (list) out += `</${list}>`; out += `<${kind}>`; list = kind; } out += `<li>${inline(m[2])}</li>`; continue; }
      if (list) { out += `</${list}>`; list = null; }
      if (l.trim() === '') continue;
      out += `<p>${inline(l)}</p>`;
    }
    if (list) out += `</${list}>`;
    return out;
  }
  function addMsg(role, html, cls = '') {
    const d = document.createElement('div'); d.className = `msg ${role} ${cls}`.trim(); d.innerHTML = html;
    els.log.appendChild(d); els.log.scrollTop = els.log.scrollHeight; return d;
  }
  function typeset(el) { if (window.MathJax && MathJax.typesetPromise) MathJax.typesetPromise([el]).catch(() => { }); }

  function showGuide() {
    els.log.innerHTML = '';
    const isArtifact = !!(window.claude && window.claude.use);
    const isApp = /Math3DTutorApp/.test(navigator.userAgent);
    const html = isApp
      ? `<div class="tutor-guide"><b>로컬 AI 모델을 준비하는 중입니다.</b> 처음 켤 때 30초~1분 걸립니다. 준비되면 자동으로 연결됩니다. (창 제목 아래 상태 표시 · 메뉴 보기 → 로컬 AI 다시 연결)</div>`
      : isArtifact
      ? `<div class="tutor-guide">AI 튜터를 준비하지 못했습니다. 이 페이지를 claude.ai 에서 열면 Claude 가 답합니다. 첫 질문에서 사용 동의 창이 뜰 수 있습니다.</div>`
      : `<div class="tutor-guide"><b>AI 튜터 연결이 없습니다.</b> 두 가지 중 하나를 하세요.<ol><li><b>로컬 Qwen</b>: 폴더의 <code>로컬LLM시작.command</code> 를 더블클릭해 서버를 켠 뒤, 위의 ↺ 를 누르세요. (모델 로딩에 30초~1분)</li><li><b>Claude</b>: <code>dist/수학3D튜터.html</code> 을 claude.ai 아티팩트로 게시한 링크에서 열면 Claude 가 답합니다.</li></ol></div>`;
    addMsg('sys', html);
  }
  function welcome() {
    els.log.innerHTML = '';
    const name = engine === 'claude' ? 'Claude' : `로컬 Qwen`;
    addMsg('sys', `<b>${name}</b> 연결됨. ${lesson ? `지금 <b>${lesson.title}</b> 단원을 보고 있는 걸 알고 있어요.` : ''} 막히는 곳을 그대로 물어보세요.`);
  }

  async function send(text) {
    text = (text || '').trim(); if (!text || busy) return;
    if (!engine) { showGuide(); return; }
    busy = true; els.send.disabled = true; els.input.value = '';
    const u = addMsg('user', md(text)); typeset(u);
    history.push({ role: 'user', content: text });
    const a = addMsg('ai', '생각 중', 'thinking');
    abort = new AbortController();
    let full = '';
    try {
      full = await engines[engine](history, t => { a.classList.remove('thinking'); a.innerHTML = md(t); els.log.scrollTop = els.log.scrollHeight; }, abort.signal);
      a.classList.remove('thinking'); a.innerHTML = md(full); if (window.GLOSSARY) GLOSSARY.annotate(a); typeset(a);
      history.push({ role: 'assistant', content: full });
      if (history.length > 16) history = history.slice(-12);
    } catch (e) {
      a.remove(); history.pop();
      const code = e && e.code;
      let msg = '답변을 받지 못했습니다.';
      if (code === 'rate_limited') msg = '요청이 너무 잦습니다. 잠시 후 다시 시도하세요.';
      else if (code === 'not_granted' || code === 'sampling_disabled') msg = 'AI 사용이 허용되지 않았습니다. 페이지의 동의 창을 확인하세요.';
      else if (code === 'cancelled') msg = '취소했습니다.';
      else if (engine === 'local') msg = '로컬 서버가 응답하지 않습니다. 서버가 켜져 있는지(로컬LLM시작.command), 모델 로딩이 끝났는지 확인하세요. ' + (e.message || '');
      else if (e && e.message) msg += ' ' + e.message;
      addMsg('err', msg);
    } finally { busy = false; els.send.disabled = false; abort = null; }
  }

  function setEngine(k) {
    engine = k && engines[k] ? k : null;
    els.badge.className = 'llm-badge ' + (engine ? 'on' : 'off');
    els.badge.textContent = engine === 'claude' ? 'Claude' : engine === 'local' ? 'Qwen 로컬' : 'AI 없음';
    els.select.innerHTML = '';
    for (const k2 of Object.keys(engines)) { const o = document.createElement('option'); o.value = k2; o.textContent = k2 === 'claude' ? 'Claude (claude.ai)' : `로컬 Qwen`; if (k2 === engine) o.selected = true; els.select.appendChild(o); }
    els.select.hidden = Object.keys(engines).length < 2;
    history = [];
    if (engine) welcome(); else showGuide();
  }

  async function detect() {
    els.badge.textContent = '연결 확인 중'; els.badge.className = 'llm-badge';
    for (const k in engines) delete engines[k];
    const [s, l] = await Promise.all([detectClaude(), detectLocal()]);
    if (s) engines.claude = makeClaudeEngine(s);
    if (l) engines.local = localEngine;
    setEngine(engines.claude ? 'claude' : engines.local ? 'local' : null);
  }

  function init(dom) {
    els = dom;
    els.form.addEventListener('submit', e => { e.preventDefault(); send(els.input.value); });
    els.input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(els.input.value); } });
    els.select.addEventListener('change', () => setEngine(els.select.value));
    els.reset.addEventListener('click', () => { if (abort) abort.abort(); detect(); });
    const QUICK = ['이 공식이 왜 이렇게 되는지 설명해 주세요', '비슷한 예제 하나만 더 내 주세요', '이 단원에서 자주 틀리는 부분은?', '실생활에서 어디에 쓰이나요?'];
    els.quick.innerHTML = QUICK.map(q => `<button type="button" class="quick-btn">${q}</button>`).join('');
    els.quick.querySelectorAll('button').forEach((b, i) => b.addEventListener('click', () => send(QUICK[i])));
    detect();
    // 페이지 로딩(3D·수식 라이브러리)에 가려 첫 감지가 실패할 수 있어 몇 번 더 본다
    for (const ms of [4000, 10000, 25000]) setTimeout(() => { if (!engine && !busy) detect(); }, ms);
  }
  function setLesson(l) {
    lesson = l;
    history = [];
    if (els.sub) els.sub.textContent = l ? `${l.grade} · ${l.title}` : '지금 보는 단원을 알고 있는 선생님';
    if (els.log && engine) welcome();
  }
  return { init, setLesson, send, detect, get engine() { return engine; } };
})();
