/* 수학 수업판 — 두 기기 연결 (원장 iPad ↔ 학생 태블릿)
   - Supabase Realtime broadcast (MT_CONFIG 에 주소·anon key 가 있을 때)
   - claude.ai 아티팩트 안(MT_CONFIG.transport === 'artifact')에서는 room 기능 (외부 서버 접속이 막혀 있음)
   - 없으면 BroadcastChannel: 같은 브라우저의 두 창끼리만 (로컬 시험용)
   방 번호 4자리 = 채널 이름. 메시지는 { t, from, ... } 한 종류 봉투로 주고받는다. */
const SYNC = (function () {
  'use strict';
  const CFG = window.MT_CONFIG || {};
  const SB_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
  const me = Math.random().toString(36).slice(2, 10);
  let sbClient = null;

  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  const hasSupabase = () => !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const inArtifact = () => CFG.transport === 'artifact';
  const mode = () => inArtifact() ? 'artifact' : hasSupabase() ? 'supabase' : (typeof BroadcastChannel !== 'undefined' ? 'local' : 'none');

  async function connect(room, onMsg, onStatus) {
    const name = 'mt-room-' + room;
    const st = s => { try { onStatus && onStatus(s); } catch (e) { /* ignore */ } };
    if (mode() === 'artifact') {
      try {
        const base = window.claude && typeof window.claude.use === 'function' ? await window.claude.use('room') : null;
        if (!base) { st('err'); return null; }
        const rm = await base.join(name);
        rm.on('m', data => { if (data && data.from !== me) onMsg(data); });
        setTimeout(() => st('on'), 0);
        return { kind: 'artifact', send(msg) { msg.from = me; try { rm.emit('m', msg); } catch (e) { st('err'); } }, close() { try { rm.leave(); } catch (e) { /* ignore */ } st('off'); } };
      } catch (e) { st('err'); return null; }
    }
    if (mode() === 'supabase') {
      try {
        if (!window.supabase) await loadScript(SB_JS);
        sbClient = sbClient || window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { realtime: { params: { eventsPerSecond: 20 } } });
        const ch = sbClient.channel(name, { config: { broadcast: { self: false, ack: false } } });
        ch.on('broadcast', { event: 'm' }, ({ payload }) => { if (payload && payload.from !== me) onMsg(payload); });
        ch.subscribe(s => st(s === 'SUBSCRIBED' ? 'on' : s === 'CLOSED' ? 'off' : s === 'CHANNEL_ERROR' || s === 'TIMED_OUT' ? 'err' : 'wait'));
        return { kind: 'supabase', send(msg) { msg.from = me; ch.send({ type: 'broadcast', event: 'm', payload: msg }); }, close() { sbClient.removeChannel(ch); st('off'); } };
      } catch (e) { st('err'); return null; }
    }
    if (mode() === 'local') {
      const bc = new BroadcastChannel(name);
      bc.onmessage = e => { if (e.data && e.data.from !== me) onMsg(e.data); };
      setTimeout(() => st('on'), 0);
      return { kind: 'local', send(msg) { msg.from = me; bc.postMessage(msg); }, close() { bc.close(); st('off'); } };
    }
    st('err'); return null;
  }
  const newRoom = () => String(1000 + Math.floor(Math.random() * 9000));

  /* 기록: 기기 안에 먼저 쌓고, 설정이 켜져 있으면 Supabase 표(mt_attempts)로 올린다.
     표 생성·업로드는 원장 확인 뒤에 켠다 (MT_CONFIG.records = true). */
  const LOG_KEY = 'mt_log_v1', Q_KEY = 'mt_queue_v1', PROG_KEY = 'mt_progress_v1';
  const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* 저장 안 되는 환경 */ } };
  const records = {
    all: () => load(LOG_KEY, []),
    add(a) { const log = load(LOG_KEY, []); if (log.some(x => x.id === a.id)) { const i = log.findIndex(x => x.id === a.id); log[i] = a; } else log.push(a); save(LOG_KEY, log.slice(-500)); if (CFG.records) { const q = load(Q_KEY, []); q.push(a); save(Q_KEY, q); records.flush(); } },
    async flush() {
      if (!CFG.records || inArtifact() || !hasSupabase() || !navigator.onLine) return;
      const q = load(Q_KEY, []); if (!q.length) return;
      try {
        const rows = q.map(a => ({ learner_code: CFG.learner || 'pm1-01', step: a.step, gen: a.gen, question: a.q, answer: a.ans, work: a.work, correct: a.ok, why: a.why || null, created_at: new Date(a.at).toISOString(), client_id: a.id }));
        const r = await fetch(CFG.supabaseUrl + '/rest/v1/mt_attempts?on_conflict=client_id', { method: 'POST', headers: { apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + CFG.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates' }, body: JSON.stringify(rows) });
        if (r.ok) save(Q_KEY, []);
      } catch (e) { /* 다음에 다시 */ }
    },
    progress: () => load(PROG_KEY, {}),
    setProgress(p) { save(PROG_KEY, p); }
  };
  window.addEventListener('online', () => records.flush());
  return { connect, newRoom, mode, me, records, load, save };
})();
