# 오늘의 수학 — 예비중1 수학 수업판 (에이전트 인계용)

이 문서는 이 프로젝트를 이어서 만질 사람과 AI 에이전트가 먼저 읽는 안내입니다. 2026-12-04 기준.

## 한 줄 요약

과외 선생님(원장)의 iPad를 프로젝터에 띄우고, 학생 안드로이드 태블릿을 같은 방으로 이어서 함께 쓰는 중1 수학 수업 화면입니다. 범위는 입학 전 12~2월 진도(소인수분해 → 정수 → 문자와 식 → 좌표·정비례)입니다.

## 주소

| 무엇 | 주소 |
|---|---|
| 수업판 (학생·원장 공용) | https://dwookmike-droid.github.io/math-class/ |
| 원장 화면 | https://dwookmike-droid.github.io/math-class/?role=board |
| 학생 화면 | https://dwookmike-droid.github.io/math-class/?role=student (보통은 원장 화면의 QR로 들어옴) |
| 수학 3D 튜터 (중1~고등 교과서식 설명) | https://dwookmike-droid.github.io/math-class/tutor.html |
| 이 저장소 | https://github.com/dwookmike-droid/math-class |
| 이 문서 원문 (기계가 읽기 좋음) | https://raw.githubusercontent.com/dwookmike-droid/math-class/main/README.md |

같은 3D 튜터가 claude.ai 아티팩트로도 있습니다(원장 계정 전용, 비공개): https://claude.ai/artifact/7PofZkhTDW3JMWox8KT1da

## 이 저장소는 빌드 결과물입니다

- 원본 소스는 원장 맥의 iCloud `2025 과외/수학3D튜터/` 폴더에 있습니다. 이 저장소의 파일을 직접 고치지 마세요. 원본을 고친 뒤 원본 폴더에서 `./build_class.sh`를 돌리고, 생긴 `dist_class/`를 이 저장소에 복사해 커밋·푸시합니다.
- 아티팩트판은 원본 폴더의 `./build.sh` → `dist/수학3D튜터.html`을 같은 아티팩트 주소로 다시 게시합니다.
- 원본 폴더의 `README.md`에 더 자세한 변경 기록이 있습니다.

## 화면 구조 (수업판 `index.html`)

- 위: 단원 이름. 누르면 단원 고르기 판이 올라옵니다. 원장 버튼은 「수업 열기」(QR·방 번호), 「멈춤」, 「원장 노트」입니다.
- 가운데: 한 번에 한 화면.
- 아래: 수업 순서 7단계입니다. 원장이 「다음 ›」을 누르면 학생 화면이 따라옵니다.
  1. 질문 — 오늘의 질문, 학생이 먼저 「내 생각」을 적음
  2. 해 보기 — 조작 도구
  3. 정리 — 회차별 쉬운 말 3~4줄
  4. 문제 — 자동 생성 문제. 힌트는 한 줄씩 열고, 틀리면 까닭을 고른 뒤 풀이가 나옴
  5. 틀린 말 — 「미니」가 한 말 세 개에서 틀린 것을 찾아 고쳐 쓰기
  6. 단어 — 영어·한국어 용어와 오늘의 영어 문장 틀
  7. 오답 — 틀린 문제 모음
- 학생이 방에 들어와 있으면 학생은 단원·단계를 못 바꿉니다. 방 없이 열면 혼자 하기로 모두 쓸 수 있습니다.

디자인 원칙: 밝은 종이 바탕, Pretendard, 본문 20px 안팎, 버튼 52px 이상, 한 화면 한 과제. 색의 뜻은 파랑 = 고른 것·x, 노랑 = +·1, 빨강 = −, 초록 = 소수·맞음, 회색 = 지운 것으로 고정합니다. 근거로 삼은 사례는 Desmos Classroom(따라오기·멈춤), Brilliant(질문 먼저), Khan Academy(힌트 단계), Eedi(오개념별 오답), NCTM 대수 타일입니다.

## 파일

| 파일 | 하는 일 |
|---|---|
| `index.html` | 수업판 진입점 |
| `js/class.js` | 수업판 화면, 동기화 상태 S, 원장·학생 역할 |
| `js/class-data.js` | 12~2월 11단계 데이터: `question`, `frame`(영어 문장 틀), `sum`(정리), `tools`, `practice`, `terms`, `mini`(틀린 말 세 개, `draft: true`는 원장 확인 전 초안), `teacher`(원장 노트) |
| `js/tools-m1.js` | 조작 도구 8종: `rectarray` 직사각형 만들기, `sieve` 소수 체, `factortree` 소인수 나무, `primevenn` 소인수 벤 그림, `numline2` 수직선(온도계), `chips` 셈돌, `algtiles` 식 타일, `coordpick` 좌표 찍기. 도구 상태는 모두 `ctx.params` 하나에 둡니다 |
| `js/practice.js` | 문제 생성기 32종. seed가 같으면 두 기기에서 같은 문제가 나옵니다 |
| `js/sync.js` | 두 기기 연결(Supabase Realtime broadcast, 채널 `mt-room-<4자리>`)과 기기 안 기록(localStorage) |
| `js/class-config.js` | Supabase 주소와 공개용(publishable) 키. 기록 업로드 `records`는 꺼져 있음 |
| `js/viz.js`, `js/viz2d.js` | 3D·2D 그림 엔진. `VIZ.onChange`·`VIZ.setParams`로 동기화 |
| `js/content*.js` | 3D 튜터 단원 본문(중1~고등) |
| `tutor.html`, `js/app.js`, `js/tutor.js`, `css/app.css` | 3D 튜터 |
| `css/class.css`, `css/tools.css` | 수업판·도구 스타일 |

## 두 기기 동기화

- 공유 상태 S: `{ step, at, predict, viz:{type,preset,params}, pr:{gen,seed,ans,work,checked,ok,why,hint}, mini:{picks,fixes,reveal}, hideKo, pause, prog, ver }`
- 메시지는 `{t:'state', s}`(전체 상태, ver가 큰 쪽이 이김), `{t:'hello'}`(학생이 들어오면 원장이 상태를 강제로 보냄), `{t:'att', a}`(문제 기록) 세 가지입니다.
- Supabase 표는 쓰지 않습니다. 기록 표 `mt_attempts`는 아직 만들지 않았습니다.

## 지킬 규칙

- 배포(푸시), 아티팩트 재게시, Supabase 변경, 메시지 발송은 원장 확인 뒤에 합니다.
- 이 저장소는 공개입니다. 학생 이름, 학교, 진단 점수 같은 개인정보를 넣지 마세요. 학생은 `pm1-01` 코드로만 부릅니다.
- service_role 키 같은 비밀 키는 절대 넣지 않습니다.
- 문제 생성기를 고치면 원본 폴더에서 `node _build/verify_practice.js`(생성기마다 1,000문제 검산)를 통과시킵니다. `build_class.sh`가 실패하면 묶지 않습니다.
- 한국어 문구는 담담하고 쉬운 말로 씁니다. 학생이 보는 곳에 점수와 시간 제한은 두지 않습니다(시험 불안 고려).

## 남은 일

1. Supabase SQL 편집기에서 `mt_attempts` 표를 만들고(SQL은 원본 `_build/mt_tables.sql`) `records: true`로 켜기 — 원장이 직접 실행
2. 1~2월 「틀린 말」 문장 초안과 원장 노트 문구를 원장이 확인하기
3. 실제 iPad Pro 2세대(Safari)와 안드로이드 태블릿(Chrome)에서 한 수업 흐름을 돌려 보기
4. 3월 이후 단원(일차방정식, 반비례 …)을 `class-data.js`에 이어 붙이기
