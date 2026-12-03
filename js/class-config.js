/* 수업판 연결 설정. 비어 있으면 같은 브라우저의 두 창끼리만 이어진다(로컬 시험).
   기존 Supabase 프로젝트(R&R archive, 초6_영어사건파일_앱/config.js 와 같음)의 주소와 공개용 키. 2026-12-03 원장 확인.
   records 를 true 로 바꾸기 전에 Supabase 에 mt_attempts 표를 먼저 만든다 (_build/mt_tables.sql). */
window.MT_CONFIG = {
  supabaseUrl: 'https://abaakjkidxsnfigqfcbx.supabase.co',
  supabaseAnonKey: 'sb_publishable_v1VeCcFo-iQzeP4tpug0ew_AIkyzaSI',  // 공개용 키. service_role 키는 절대 넣지 않는다
  records: false,
  learner: 'pm1-01'
};
