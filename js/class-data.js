/* 수학 수업판 — 예비중1 12~2월 진도 데이터
   기준: 예비중1/01_설계/12월_확정본.md (12월), 커리큘럼_v3_중1-고3.md 4-1 (1~2월)
   mini.draft = true 인 세트는 원장 확인 전 초안. 12월 세트는 확정본 문장 그대로.
   lesson: 수학 3D 튜터의 단원 id (개념 탭에서 핵심 요약을 가져온다) */
const CLASS = {
  learner: 'pm1-01',
  months: ['12월', '1월', '2월', '나중에'],
  steps: [
    {
      id: 's1', sum: ["약수: 어떤 수를 나누어떨어지게 하는 수. 12의 약수는 1, 2, 3, 4, 6, 12.", "소수: 약수가 1과 자기 자신, 딱 2개인 수. 2, 3, 5, 7, 11, 13 …", "합성수: 약수가 3개 이상인 수. 4, 6, 8, 9 …", "1은 약수가 1개뿐이라 소수도 합성수도 아니다. 2는 하나뿐인 짝수 소수."], month: '12월', no: '1회', date: '12/2', title: '소수와 합성수', lesson: 'm1-prime',
      question: 'Why do some cicadas wait 13 or 17 years? (왜 어떤 매미는 13년, 17년을 기다릴까?)',
      frame: '___ is a prime number because ___.',
      tools: [
        { label: '타일 12개', type: 'rectarray', preset: 'n12' }, { label: '타일 13개', type: 'rectarray', preset: 'n13' },
        { label: '소수 체', type: 'sieve', preset: 'sieve' }, { label: '숙제 검사 51~100', type: 'sieve', preset: 'check51' }
      ],
      practice: ['prime_yn', 'divisors_list', 'divisor_pairs'],
      terms: [['prime number', '소수'], ['composite number', '합성수'], ['factor (divisor)', '약수'], ['multiple', '배수'], ['divisible', '나누어떨어진다']],
      mini: { when: '2회(12/4) 앞 30분', cards: [
        { en: '1 is a prime number.', ko: '1은 소수다.', ok: false, fix: '1 is not a prime number. It has only one factor.' },
        { en: '91 is a prime number.', ko: '91은 소수다.', ok: false, fix: '91 = 7 × 13, so 91 is a composite number.' },
        { en: '2 is the only even prime number.', ko: '2는 하나뿐인 짝수 소수다.', ok: true }
      ] },
      teacher: {
        see: '직사각형이 한 줄로만 놓이는 수 = 소수. 가로·세로가 곧 약수 쌍. 1은 약수가 1개라 소수가 아니다.',
        trap: ['체에서 51, 57, 87, 91을 소수로 남긴다 (3·7·17의 배수인 줄 모름).', '약수를 셀 때 1과 자기 자신을 빼먹는다.', '"왜 소수인가"를 물으면 "그냥요" — 문장 틀 because 로 까닭을 끝까지 쓰게 한다.'],
        ask: ['타일 12개로 직사각형은 몇 가지? 13개는? 왜 다를까?', '1은 왜 소수가 아닐까? 약수가 몇 개야?', '체에서 7의 배수까지만 지우면 되는 까닭은? (11×11 > 100)'],
        timing: '0:40 예측→T01, 1:10 체 1~20 같이, 1:20 체 50까지 혼자'
      }
    },
    {
      id: 's2', sum: ["거듭제곱: 같은 수를 여러 번 곱한 것을 줄여 쓴 것. 2 × 2 × 2 = 2³ (밑 2, 지수 3)", "지수는 「곱한 횟수」. 2³ = 8 이지 6이 아니다.", "소인수분해: 자연수를 소수들만의 곱으로 나타내기. 60 = 2² × 3 × 5", "어떤 길로 쪼개도 끝에 남는 소수는 같다 — 수마다 하나뿐인 「지문」."], month: '12월', no: '3회', date: '12/9', title: '거듭제곱과 소인수분해', lesson: 'm1-prime',
      question: 'Does every number have its own fingerprint? (수마다 자기만의 지문이 있을까?)',
      frame: 'When I split ___, I always get ___.',
      tools: [
        { label: '60 나무', type: 'factortree', preset: 'n60' }, { label: '72 나무', type: 'factortree', preset: 'n72' }, { label: '48 나무', type: 'factortree', preset: 'n48' },
        { label: '약수 개수 확인 (T01)', type: 'rectarray', preset: 'n12' }
      ],
      practice: ['power_value', 'power_write', 'factorize', 'divisor_count'],
      terms: [['power', '거듭제곱'], ['base', '밑'], ['exponent', '지수'], ['prime factor', '소인수'], ['prime factorization', '소인수분해']],
      mini: { when: '4회(12/11) 앞 30분', cards: [
        { en: '36 = 4 × 9 is a prime factorization.', ko: '36 = 4 × 9 는 소인수분해다.', ok: false, fix: '4 and 9 are not prime. 36 = 2² × 3².' },
        { en: '2³ means 2 × 3.', ko: '2³ 은 2 × 3 이다.', ok: false, fix: '2³ means 2 × 2 × 2 = 8.' },
        { en: 'Every composite number can be written as a product of prime numbers.', ko: '모든 합성수는 소수들의 곱으로 나타낼 수 있다.', ok: true }
      ] },
      teacher: {
        see: '어느 길로 쪼개도 끝에 남는 소수는 같다(유일성). 같은 수의 곱은 거듭제곱으로 묶는다.',
        trap: ['2³ 을 6으로 계산한다 (지수 = 곱한 횟수).', '나무 끝에 4, 9 같은 합성수를 남긴 채 멈춘다.', '거듭제곱 꼴로 묶을 때 작은 소수부터 쓰지 않는다 (틀린 것은 아니지만 교과서 꼴로).'],
        ask: ['60을 6×10으로, 4×15로 쪼개면 끝이 같을까? 예측 먼저.', '왜 끝에는 소수만 남지?', '2²×3 의 약수를 표로 모두 찾으면 몇 개? (T01로 확인)'],
        timing: '0:40 예측→T07 두 길, 1:10 72·90 같이, 1:20 소인수분해 4개 혼자'
      }
    },
    {
      id: 's3', sum: ["공약수: 두 수에 모두 있는 약수. 그중 가장 큰 것이 최대공약수.", "공배수: 두 수에 모두 있는 배수. 그중 가장 작은 것이 최소공배수.", "소인수분해해서 겹치는 것의 곱 = 최대공약수, 전부의 곱 = 최소공배수.", "최대공약수가 1인 두 수는 서로소. (예: 8과 15)"], month: '12월', no: '5회', date: '12/16', title: '최대공약수와 최소공배수', lesson: 'm1-prime',
      question: 'When will they meet again? (둘은 언제 다시 만날까?)',
      frame: 'The LCM of ___ and ___ is ___, so ___.',
      tools: [
        { label: '12와 18', type: 'primevenn', preset: 'p1218' }, { label: '36과 48 (숙제)', type: 'primevenn', preset: 'p3648' }, { label: '60과 84', type: 'primevenn', preset: 'p6084' }
      ],
      practice: ['gcd', 'lcm', 'coprime_yn', 'meet_again', 'share_equally'],
      terms: [['common divisor', '공약수'], ['greatest common divisor (GCD)', '최대공약수'], ['common multiple', '공배수'], ['least common multiple (LCM)', '최소공배수'], ['relatively prime', '서로소']],
      mini: { when: '6회(12/18) 앞 30분', cards: [
        { en: 'The LCM of 4 and 6 is 24.', ko: '4와 6의 최소공배수는 24다.', ok: false, fix: 'The LCM of 4 and 6 is 12. (24 is a common multiple, but not the least.)' },
        { en: 'The GCD of 12 and 18 is 6.', ko: '12와 18의 최대공약수는 6이다.', ok: true },
        { en: 'Two different prime numbers always have a GCD of 1.', ko: '서로 다른 두 소수의 최대공약수는 언제나 1이다.', ok: true }
      ] },
      teacher: {
        see: '벤 그림의 겹친 칸 곱 = 최대공약수, 세 칸 전부의 곱 = 최소공배수. 겹친 칸이 비면 서로소.',
        trap: ['최소공배수를 그냥 두 수의 곱으로 쓴다 (4와 6 → 24).', '겹친 칸에 같은 소인수를 두 번 넣는다.', '문장제에서 최대공약수/최소공배수 중 어느 것인지 못 고른다 — "나누기"면 GCD, "다시 만나기"면 LCM.'],
        ask: ['6일마다, 8일마다 오는 배는 언제 같이 와? 늘어놓기로 먼저.', '겹친 칸이 비면 최대공약수는?', '최대공약수 × 최소공배수 = 두 수의 곱 — 왜 그럴까? (도전)'],
        timing: '0:40 초등 방법→T08, 1:10 60·84 같이, 1:20 세 쌍 혼자'
      }
    },
    {
      id: 's4', sum: ["0보다 큰 수는 양수(+), 0보다 작은 수는 음수(−). 0은 둘 다 아니다.", "정수: …, −2, −1, 0, 1, 2, … (양의 정수, 0, 음의 정수)", "수직선에서 오른쪽(위)으로 갈수록 크다. 그래서 −7 < −3.", "절댓값 |a|: 0에서 그 수까지의 거리. |−4| = 4, |4| = 4."], month: '12월', no: '7회', date: '12/23', title: '양수·음수, 절댓값, 대소', lesson: 'm1-int',
      question: 'What is colder than zero? (0도보다 더 추운 것은 어떻게 쓸까?)',
      frame: '___ is less than ___. It is farther from zero than ___.',
      tools: [
        { label: '온도계 −3, −7', type: 'numline2', preset: 'thermo' }, { label: '가로 · 절댓값', type: 'numline2', preset: 'abs' }
      ],
      practice: ['compare', 'abs_value', 'abs_solutions', 'ints_between'],
      terms: [['positive number', '양수'], ['negative number', '음수'], ['integer', '정수'], ['absolute value', '절댓값'], ['inequality signs (<, >)', '부등호 (<, >)']],
      mini: { when: '8회(12/30) 앞 30분', cards: [
        { en: '−7 is greater than −3 because 7 is greater than 3.', ko: '7이 3보다 크니까 −7이 −3보다 크다.', ok: false, fix: '−7 is less than −3. It is farther below zero.' },
        { en: 'The absolute value of −4 is 4.', ko: '−4의 절댓값은 4다.', ok: true },
        { en: 'Zero is neither positive nor negative.', ko: '0은 양수도 음수도 아니다.', ok: true }
      ] },
      teacher: {
        see: '0은 「없음」이 아니라 「기준」. 수직선에서 위(오른쪽)로 갈수록 크다. 절댓값 = 0에서의 거리.',
        trap: ['음수끼리 비교에서 절댓값이 큰 쪽을 크다고 한다 (−7 > −3).', '0을 양수로 넣는다.', '「−5보다 크고 2보다 작은 정수」에 −5, 2 를 넣는다.'],
        ask: ['영하 7도와 영하 3도 중 더 추운 곳은? 수로 쓰면 어느 쪽이 작아?', '절댓값이 3인 수는 몇 개?', '절댓값이 큰 수가 언제나 더 큰 수일까? 반례는?'],
        timing: '0:40 예측→T11 세로, 0:50 가로로 돌려 절댓값 띠, 1:10 대소 5개 같이'
      }
    },
    {
      id: 's5', sum: ["양수를 더하면 수직선에서 오른쪽으로, 음수를 더하면 왼쪽으로 간다.", "부호가 같으면 절댓값끼리 더하고 그 부호. (−2) + (−4) = −6", "부호가 다르면 절댓값의 차에 절댓값이 큰 쪽 부호. (+3) + (−5) = −2", "빼기는 부호를 바꿔 더하기. (−2) − (−4) = (−2) + (+4) = 2"], month: '1월', no: '1/6~', title: '정수의 덧셈과 뺄셈', lesson: 'm1-int',
      question: 'How far is it from −3 ℃ to 5 ℃? (영하 3도에서 영상 5도까지는 몇 도 차이일까?)',
      frame: '___ plus ___ is ___ because ___.',
      tools: [
        { label: '셈돌 3 + (−5)', type: 'chips', preset: 'add' }, { label: '셈돌 (−2) − (−4)', type: 'chips', preset: 'sub' }, { label: '셈돌 2 − 5', type: 'chips', preset: 'sub2' },
        { label: '수직선 걷기', type: 'numberline', preset: 'add' }, { label: '칸 세기 (T11)', type: 'numline2', preset: 'thermo' }
      ],
      practice: ['int_add', 'int_sub', 'temp_diff'],
      terms: [['addition', '덧셈'], ['subtraction', '뺄셈'], ['opposite number', '반대수 (부호가 반대인 수)'], ['zero pair', '0 쌍']],
      mini: { draft: true, when: '1월 둘째 회 앞', cards: [
        { en: 'From −3 to 5 on the number line is 8 steps.', ko: '수직선에서 −3부터 5까지는 8칸이다.', ok: true },
        { en: '(−5) − (−2) = −7', ko: '(−5) − (−2) = −7', ok: false, fix: '(−5) − (−2) = (−5) + 2 = −3' },
        { en: 'Adding a negative number moves you to the left.', ko: '음수를 더하면 수직선에서 왼쪽으로 간다.', ok: true }
      ] },
      teacher: {
        see: '더하기 = 수직선에서 움직이기, 셈돌에서 (+,−) 한 쌍은 0. 빼기 = 부호를 바꿔 더하기.',
        trap: ['뺄셈에서 빼는 수의 부호를 안 바꾼다.', '(−2) + (−4) 를 −2 로 (절댓값 빼기) 계산한다.', '셈돌에서 가져갈 돌이 모자랄 때 0 쌍을 넣는 이유를 모른다 — 값이 그대로라는 것을 먼저 말하게 한다.'],
        ask: ['12월 숙제의 기온 차 4쌍, 칸을 세지 않고 구할 수 있을까?', '−3 에서 오른쪽으로 8칸 가면? 식으로 쓰면?', '빼기를 더하기로 바꿀 수 있을까? 셈돌로 보여 줘.'],
        timing: '앞 30분: T11 칸 세기로 숙제 확인 → 셈돌'
      }
    },
    {
      id: 's6', sum: ["곱셈·나눗셈은 부호 먼저: 음수가 짝수 개면 +, 홀수 개면 −.", "(−3) × (−4) = +12, (−3) × 4 = −12", "나눗셈은 역수를 곱하는 것. ÷ 2/3 는 × 3/2", "모든 정수는 유리수다. 3 = 3/1"], month: '1월', no: '1월', title: '유리수, 곱셈과 나눗셈', lesson: 'm1-int',
      question: 'Why is negative times negative positive? (음수 곱하기 음수는 왜 양수일까?)',
      frame: 'If I multiply ___ negative numbers, the answer is ___.',
      tools: [{ label: '수직선 (절댓값)', type: 'numberline', preset: 'abs' }],
      practice: ['int_mul', 'int_div', 'frac_mul'],
      terms: [['rational number', '유리수'], ['reciprocal', '역수'], ['product', '곱'], ['quotient', '몫']],
      mini: { draft: true, when: '1월', cards: [
        { en: '(−3) × (−4) = −12', ko: '(−3) × (−4) = −12', ok: false, fix: '(−3) × (−4) = +12. Two negatives make a positive.' },
        { en: 'Every integer is a rational number.', ko: '모든 정수는 유리수다.', ok: true },
        { en: 'Dividing by 2/3 is the same as multiplying by 3/2.', ko: '2/3 로 나누는 것은 3/2 를 곱하는 것과 같다.', ok: true }
      ] },
      teacher: {
        see: '부호는 음수의 개수로 정한다(짝수 +, 홀수 −). 나눗셈은 역수 곱셈.',
        trap: ['부호와 절댓값을 한꺼번에 계산하다 부호를 놓친다 — 부호 먼저 정하고 절댓값 계산.', '역수를 부호까지 뒤집는다 (−2/3 의 역수를 3/2 로).'],
        ask: ['(−1)을 100번 곱하면? 101번은?', '(−2)×3, (−2)×2, (−2)×1, (−2)×0 … 다음은? (규칙으로 음×음 보이기)'],
        timing: '규칙 찾기(표) → 연습'
      }
    },
    {
      id: 's7', sum: ["순서: 거듭제곱 → 괄호 → 곱셈·나눗셈 → 덧셈·뺄셈", "곱셈·나눗셈끼리, 덧셈·뺄셈끼리는 왼쪽부터.", "−3² = −9, (−3)² = 9 — 괄호가 지수가 닿는 곳을 정한다."], month: '1월', no: '1월', title: '혼합 계산', lesson: 'm1-int',
      question: 'Does the order of calculation matter? (계산 순서가 바뀌면 답도 바뀔까?)',
      frame: 'First I ___, then I ___.',
      tools: [],
      practice: ['order_ops', 'power_sign'],
      terms: [['order of operations', '계산 순서'], ['parentheses', '괄호'], ['distributive law', '분배법칙']],
      mini: { draft: true, when: '1월 마지막 회', cards: [
        { en: '−3² = 9', ko: '−3² = 9', ok: false, fix: '−3² = −(3²) = −9. But (−3)² = 9.' },
        { en: 'We calculate powers before multiplication.', ko: '거듭제곱을 곱셈보다 먼저 계산한다.', ok: true },
        { en: '12 ÷ 2 × 3 = 2', ko: '12 ÷ 2 × 3 = 2', ok: false, fix: '12 ÷ 2 × 3 = 6 × 3 = 18 (left to right).' }
      ] },
      teacher: {
        see: '거듭제곱 → 괄호 → 곱셈·나눗셈(왼쪽부터) → 덧셈·뺄셈(왼쪽부터).',
        trap: ['−3² 과 (−3)² 을 같게 본다.', '곱셈을 나눗셈보다 먼저 한다.'],
        ask: ['풀이를 한 줄에 한 단계씩 써 볼까? (서술형 연습)'],
        timing: '연습 중심. 풀이 칸에 단계를 쓰게 한다.'
      }
    },
    {
      id: 's8', sum: ["곱하기 기호는 생략한다: a × 3 = 3a, a × b = ab", "나누기는 분수로: x ÷ 5 = x/5", "대입: 문자 자리에 수를 넣기. 음수는 꼭 괄호에 넣는다.", "x = −2 이면 x² = (−2)² = 4"], month: '2월', no: '2월', title: '문자의 사용과 식의 값', lesson: 'm1-expr',
      question: 'Why do we use letters in math? (수학에서는 왜 문자를 쓸까?)',
      frame: 'If x is ___, the value of ___ is ___.',
      tools: [{ label: '식 타일 · 대입', type: 'algtiles', preset: 'like' }],
      practice: ['subst', 'subst_sq'],
      terms: [['variable', '문자 (미지수)'], ['expression', '식'], ['substitute', '대입하다'], ['value', '식의 값']],
      mini: { draft: true, when: '2월', cards: [
        { en: 'a × 3 is written as 3a.', ko: 'a × 3 은 3a 로 쓴다.', ok: true },
        { en: 'If x = −2, then x² = −4.', ko: 'x = −2 이면 x² = −4 이다.', ok: false, fix: 'x² = (−2)² = 4. Use parentheses when you substitute a negative number.' },
        { en: 'A two-digit number with tens digit a and ones digit b is ab.', ko: '십의 자리 a, 일의 자리 b 인 두 자리 수는 ab 이다.', ok: false, fix: 'It is 10a + b.' }
      ] },
      teacher: {
        see: '곱셈 기호 생략 약속, 나눗셈은 분수로. 음수 대입은 반드시 괄호.',
        trap: ['음수 대입에서 괄호를 빼먹는다.', '두 자리 수를 ab 로 쓴다.'],
        ask: ['한 개 x원짜리 사과 5개 값은? 문장을 식으로.', 'x = −2 일 때 x² 과 −x² 은 각각?'],
        timing: '식 타일로 x 놓기 → 대입'
      }
    },
    {
      id: 's9', sum: ["항: 3x, −5, … 처럼 + 로 이어진 하나하나. 부호도 항에 들어간다.", "동류항: 문자와 차수가 같은 항. 3x 와 −5x 는 동류항, 3x 와 3 은 아니다.", "동류항끼리만 모은다: 3x + 2x = 5x, 2x + 3 은 그대로.", "괄호 앞이 − 이면 안의 부호가 모두 바뀐다: −(2x − 3) = −2x + 3"], month: '2월', no: '2월', title: '일차식의 계산 (동류항)', lesson: 'm1-expr',
      question: 'Can we add x and 1? (x 와 1 은 더할 수 있을까?)',
      frame: '___ and ___ are like terms because ___.',
      tools: [{ label: '동류항 모으기', type: 'algtiles', preset: 'like' }, { label: '0 쌍 지우기', type: 'algtiles', preset: 'zero' }],
      practice: ['simplify', 'distribute'],
      terms: [['term', '항'], ['coefficient', '계수'], ['constant term', '상수항'], ['like terms', '동류항'], ['linear expression', '일차식']],
      mini: { draft: true, when: '2월', cards: [
        { en: '2x + 3 = 5x', ko: '2x + 3 = 5x', ok: false, fix: '2x and 3 are not like terms. 2x + 3 stays as it is.' },
        { en: '−(2x − 3) = −2x + 3', ko: '−(2x − 3) = −2x + 3', ok: true },
        { en: '3x and 3x² are like terms.', ko: '3x 와 3x² 은 동류항이다.', ok: false, fix: 'They have different degrees, so they are not like terms.' }
      ] },
      teacher: {
        see: '동류항(문자와 차수가 같은 항)끼리만 모은다. 괄호 앞 마이너스는 안의 부호를 모두 바꾼다.',
        trap: ['−(a − b) 를 −a − b 로 푼다.', '2x + 3 을 5x 로 합친다.'],
        ask: ['타일에서 x 와 1 이 왜 안 모일까?', '−x 타일과 x 타일을 같이 놓으면?'],
        timing: '식 타일 → 연습'
      }
    },
    {
      id: 's10', sum: ["순서쌍 (x, y): 앞이 가로(x), 뒤가 세로(y). (2, 3) 과 (3, 2) 는 다른 점.", "x축과 y축이 만나는 점이 원점 O(0, 0).", "사분면: 오른쪽 위부터 시계 반대 방향으로 제1, 2, 3, 4사분면.", "축 위의 점은 어느 사분면에도 속하지 않는다."], month: '2월', no: '2월', title: '순서쌍과 좌표', lesson: 'm1-coord',
      question: 'How many numbers do we need to say where something is? (위치를 말하려면 수가 몇 개 필요할까?)',
      frame: 'The point (___, ___) is in quadrant ___.',
      tools: [{ label: '점 찍기', type: 'coordpick', preset: 'place' }, { label: '좌표 읽기', type: 'coordpick', preset: 'read' }],
      practice: ['quadrant', 'sym_point'],
      terms: [['ordered pair', '순서쌍'], ['coordinate plane', '좌표평면'], ['origin', '원점'], ['quadrant', '사분면'], ['axis (x-axis, y-axis)', '축 (x축, y축)']],
      mini: { draft: true, when: '2월', cards: [
        { en: '(2, 3) and (3, 2) are the same point.', ko: '(2, 3) 과 (3, 2) 는 같은 점이다.', ok: false, fix: 'The order matters: x first, then y.' },
        { en: 'The point (0, 5) is in the first quadrant.', ko: '점 (0, 5) 는 제1사분면 위의 점이다.', ok: false, fix: '(0, 5) is on the y-axis, so it is in no quadrant.' },
        { en: 'In the third quadrant, both coordinates are negative.', ko: '제3사분면에서는 두 좌표가 모두 음수다.', ok: true }
      ] },
      teacher: {
        see: '앞이 x(가로), 뒤가 y(세로). 12월 위도·경도와 잇는다(위치에는 수가 둘).',
        trap: ['x 와 y 순서를 바꾼다.', '축 위의 점을 사분면에 넣는다.', 'x축 대칭에서 x 좌표 부호를 바꾼다.'],
        ask: ['위도·경도도 순서쌍일까?', 'x축에 거울을 대면 어느 좌표가 바뀔까?'],
        timing: '점 찍기 → 좌표 읽기 → 연습'
      }
    },
    {
      id: 's11', sum: ["x 가 2배, 3배가 될 때 y 도 2배, 3배가 되면 정비례.", "정비례는 y = ax 꼴. 표에서 y ÷ x 가 늘 같다.", "그래프는 원점을 지나는 직선.", "y = 2x + 1 처럼 더하는 수가 붙으면 정비례가 아니다."], month: '2월', no: '2월', title: '정비례 (표와 그래프)', lesson: 'm1-prop',
      question: 'If you buy twice as many, do you pay twice as much? (두 배 사면 값도 두 배일까?)',
      frame: 'When x doubles, y ___.',
      tools: [{ label: '표 → 그래프', type: 'coordpick', preset: 'prop' }, { label: 'y = ax 그래프', type: 'graph', preset: 'prop' }],
      practice: ['prop_table', 'prop_yn'],
      terms: [['direct proportion', '정비례'], ['table', '표'], ['graph', '그래프'], ['straight line', '직선']],
      mini: { draft: true, when: '2월 마지막 회', cards: [
        { en: 'The graph of y = 2x passes through the origin.', ko: 'y = 2x 의 그래프는 원점을 지난다.', ok: true },
        { en: 'y = 2x + 1 is a direct proportion.', ko: 'y = 2x + 1 은 정비례다.', ok: false, fix: 'It does not pass through the origin, so it is not a direct proportion.' },
        { en: 'In a direct proportion, y ÷ x is always the same.', ko: '정비례에서는 y ÷ x 가 늘 같다.', ok: true }
      ] },
      teacher: {
        see: '표에서 y÷x 가 일정 → 정비례. 그래프는 원점을 지나는 직선. (비례상수 구하기 문제는 일차방정식 뒤로)',
        trap: ['y = 2x + 1 도 정비례라고 한다.', '표의 x 가 음수일 때 y 부호를 틀린다.'],
        ask: ['표의 점을 찍으면 어떤 모양이 될까? 예측 먼저.'],
        timing: '표 → 점 찍기 → 그래프'
      }
    },
    { id: 'later1', month: '나중에', no: '3월 뒤', title: '일차방정식', lesson: 'm1-lineq', later: true, tools: [], practice: [], terms: [], teacher: { see: '커리큘럼 v3: 일차방정식은 3월 이후. 앞서 가도 되지만 수업 진도는 아니다.', trap: [], ask: [], timing: '' } },
    { id: 'later2', month: '나중에', no: '3월 뒤', title: '반비례', lesson: 'm1-prop', later: true, tools: [{ label: 'y = a/x 그래프', type: 'graph', preset: 'inv' }], practice: [], terms: [], teacher: { see: '커리큘럼 v3: 반비례는 3월 이후.', trap: [], ask: [], timing: '' } }
  ]
};
