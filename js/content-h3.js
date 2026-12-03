/* 수학 3D 튜터 — 대수 (2022 개정): 지수함수와 로그함수 · 삼각함수 · 수열 */
(function () {
  const L = CONTENT.lessons; const R = String.raw; const G = '대수';

  /* ═══════ I. 지수함수와 로그함수 ═══════ */
  L.push({
    id: 'h3-exp', grade: G, unit: '지수함수와 로그함수', title: '지수 — 거듭제곱근과 지수의 확장',
    intro: '지수를 자연수에서 정수, 유리수, 실수로 넓힌다. 새 정의는 늘 "기존 지수법칙이 그대로 성립하도록" 정한다. 그러면 a⁰ = 1, a⁻¹ = 1/a, a^(1/2) = √a가 저절로 나온다.',
    keys: [R`$n$제곱근: $x^n = a$인 $x$. 실수인 것은 $n$ 홀수면 $\sqrt[n]{a}$ 하나, $n$ 짝수·$a > 0$이면 $\pm\sqrt[n]{a}$`, R`$\sqrt[n]{a}\sqrt[n]{b} = \sqrt[n]{ab}$, $(\sqrt[n]{a})^m = \sqrt[n]{a^m}$, $\sqrt[m]{\sqrt[n]{a}} = \sqrt[mn]{a}$ ($a, b > 0$)`, R`$a^0 = 1$, $a^{-n} = \frac{1}{a^n}$, $a^{\frac{m}{n}} = \sqrt[n]{a^m}$ ($a > 0$)`, R`지수법칙: $a^x a^y = a^{x+y}$, $(a^x)^y = a^{xy}$, $(ab)^x = a^x b^x$ (실수 지수, $a, b > 0$)`, R`$a^x = a^y \iff x = y$ ($a > 0, a \ne 1$)`],
    concept: [
      { h: '거듭제곱근', body: R`
!def $n$제곱근 :: $n \ge 2$인 자연수 $n$에 대해 $x^n = a$를 만족하는 $x$. 복소수 범위에서는 $n$개, **실수인 것**만 따진다.
| | $a > 0$ | $a = 0$ | $a < 0$ |
|---|---|---|---|
| $n$ 홀수 | $\sqrt[n]{a}$ 하나 | 0 | $\sqrt[n]{a}$ 하나 (음수) |
| $n$ 짝수 | $\pm\sqrt[n]{a}$ 둘 | 0 | 없음 |
"$-8$의 세제곱근 중 실수" $= \sqrt[3]{-8} = -2$. "16의 네제곱근 중 실수" $= \pm 2$. **"$n$제곱근 $a$"($\sqrt[n]{a}$)와 "$a$의 $n$제곱근"은 다르다** (중3 제곱근과 같은 구분).
!formula $a > 0, b > 0$: $\sqrt[n]{a}\sqrt[n]{b} = \sqrt[n]{ab}$, $\frac{\sqrt[n]{a}}{\sqrt[n]{b}} = \sqrt[n]{\frac{a}{b}}$, $(\sqrt[n]{a})^m = \sqrt[n]{a^m}$, $\sqrt[m]{\sqrt[n]{a}} = \sqrt[mn]{a}$, $\sqrt[np]{a^{mp}} = \sqrt[n]{a^m}$
$\sqrt[3]{2}\sqrt[3]{4} = \sqrt[3]{8} = 2$, $\sqrt{\sqrt[3]{64}} = \sqrt[6]{64} = 2$. 근호 안이 음수면 $n$이 홀수일 때만 이 법칙을 쓸 수 있다.` },
      { h: '지수의 확장', body: R`
$a^m a^n = a^{m+n}$이 계속 성립하려면:
- $a^0 a^n = a^n$ → **$a^0 = 1$**
- $a^{-n} a^n = a^0 = 1$ → **$a^{-n} = \frac{1}{a^n}$**
- $(a^{\frac{1}{n}})^n = a^1 = a$ → **$a^{\frac{1}{n}} = \sqrt[n]{a}$**, $a^{\frac{m}{n}} = \sqrt[n]{a^m}$ ($a > 0$)
- 무리수 지수 $a^{\sqrt2}$: $\sqrt2$에 가까워지는 유리수 $1.4, 1.41, 1.414, \ldots$의 $a^{1.4}, a^{1.41}, \ldots$가 다가가는 값
!formula $a > 0, b > 0$, 실수 $x, y$: $a^x a^y = a^{x+y}$, $a^x \div a^y = a^{x-y}$, $(a^x)^y = a^{xy}$, $(ab)^x = a^x b^x$
밑이 양수여야 하는 이유: $(-8)^{\frac{1}{3}} = -2$지만 $(-8)^{\frac{2}{6}} = \sqrt[6]{64} = 2$가 되어 모순. 그래서 유리수·실수 지수는 **밑 $> 0$**에서만 정의한다.
$8^{\frac{2}{3}} = (2^3)^{\frac{2}{3}} = 4$, $\left(\frac{1}{27}\right)^{-\frac{1}{3}} = 3$, $\sqrt[3]{a}\sqrt[4]{a} = a^{\frac{1}{3} + \frac{1}{4}} = a^{\frac{7}{12}}$.` },
      { h: '지수 계산의 유형', body: R`
- **밑 통일**: $2^{x} \cdot 4^{x+1} = 8$ → $2^{x} \cdot 2^{2x + 2} = 2^3$ → $3x + 2 = 3$
- **$a^x + a^{-x}$ 꼴**: $a^x + a^{-x} = 3$이면 $a^{2x} + a^{-2x} = 9 - 2 = 7$, $a^{3x} + a^{-3x} = 27 - 9 = 18$ (곱셈 공식 변형)
- **$\frac{a^x - a^{-x}}{a^x + a^{-x}}$**: 분모·분자에 $a^x$를 곱해 $a^{2x}$로
- **$2^x = a$, $3^y = b$일 때 $6^{x+y}$ 등**: 지수법칙으로 분해
- $a^{\frac{1}{x}} = b^{\frac{1}{y}} = c^{\frac{1}{z}}$ 꼴: 공통값 $k$로 놓기` }
    ],
    origin: R`
### 0제곱·음수 지수·분수 지수는 발명이 아니라 필연
14세기 **오렘**이 분수 지수 개념을, 17세기 **월리스**가 음수·분수 지수를 제안했고, **뉴턴**이 이항정리를 분수 지수까지 확장하면서 표기가 굳었다. 정의의 원칙은 하나 — 지수법칙 $a^m a^n = a^{m+n}$이 깨지지 않게. 새 수 체계를 만들 때 "기존 법칙을 보존하도록 정의한다"는 태도는 음수(중1), 복소수(공통수학1)에서도 같았다.
### 무리수 지수
$2^{\sqrt2}$는 "2를 $\sqrt2$번 곱한다"로는 정의할 수 없다. 유리수 지수 값들의 극한으로 정의하는데, 이것이 가능한 이유는 실수가 빈틈없이 연속이기 때문(중3 실수의 완비성). 힐베르트는 $2^{\sqrt2}$가 무리수(실은 초월수)인지를 23개 문제 중 7번으로 제시했고, 1934년 겔폰트와 슈나이더가 증명했다.`,
    examples: [
      { lv: 1, t: '거듭제곱근', q: R`$\sqrt[3]{-27}$, $\sqrt[4]{81}$의 값과, 16의 네제곱근 중 실수인 것을 모두 구하시오.`, steps: [R`$\sqrt[3]{-27} = -3$, $\sqrt[4]{81} = 3$`, R`16의 네제곱근 중 실수: $\pm 2$`], a: R`$-3$, $3$, $\pm2$` },
      { lv: 1, t: '지수 계산', q: R`$8^{\frac{2}{3}} \times 4^{-\frac{1}{2}} \div 2^{-2}$를 계산하시오.`, steps: [R`$= 2^2 \times 2^{-1} \div 2^{-2} = 2^{2 - 1 + 2} = 2^3$`], a: R`8` },
      { lv: 2, t: '근호 정리', q: R`$\sqrt[3]{a\sqrt{a}} \div \sqrt{a\sqrt[3]{a}}$를 $a^k$ 꼴로 나타내시오. ($a > 0$)`, steps: [R`$\sqrt[3]{a \cdot a^{\frac{1}{2}}} = a^{\frac{3}{2}\cdot\frac{1}{3}} = a^{\frac{1}{2}}$`, R`$\sqrt{a \cdot a^{\frac{1}{3}}} = a^{\frac{4}{3}\cdot\frac{1}{2}} = a^{\frac{2}{3}}$`, R`$a^{\frac{1}{2} - \frac{2}{3}} = a^{-\frac{1}{6}}$`], a: R`$a^{-\frac{1}{6}}$` },
      { lv: 2, t: '대칭식', q: R`$2^x + 2^{-x} = 4$일 때 $4^x + 4^{-x}$와 $8^x + 8^{-x}$의 값은?`, steps: [R`$4^x + 4^{-x} = (2^x + 2^{-x})^2 - 2 = 14$`, R`$8^x + 8^{-x} = 4^3 - 3 \cdot 4 = 52$`], a: R`14, 52` },
      { lv: 2, t: '분수식', q: R`$a^{2x} = 3$일 때 $\dfrac{a^{3x} - a^{-3x}}{a^x + a^{-x}}$의 값은?`, steps: [R`분모·분자에 $a^x$: $\frac{a^{4x} - a^{-2x}}{a^{2x} + 1} = \frac{9 - \frac{1}{3}}{4} = \frac{26}{12}$`], a: R`$\frac{13}{6}$` },
      { lv: 2, t: '지수법칙 응용', q: R`$2^x = 3$일 때 $8^x + 4^{-x}$의 값은?`, steps: [R`$8^x = (2^x)^3 = 27$, $4^{-x} = (2^x)^{-2} = \frac{1}{9}$`, R`$27 + \frac{1}{9} = \frac{244}{9}$`], a: R`$\frac{244}{9}$` },
      { lv: 3, t: '공통값', q: R`양수 $a, b, c$가 $a^x = b^y = c^z = 64$, $\dfrac{1}{x} + \dfrac{1}{y} + \dfrac{1}{z} = \dfrac{1}{2}$를 만족할 때 $abc$의 값은?`, steps: [R`$a = 64^{\frac{1}{x}}$, $b = 64^{\frac{1}{y}}$, $c = 64^{\frac{1}{z}}$`, R`$abc = 64^{\frac{1}{x} + \frac{1}{y} + \frac{1}{z}} = 64^{\frac{1}{2}} = 8$`], a: R`8` },
      { lv: 3, t: '거듭제곱근 성질', q: R`$\sqrt[4]{\sqrt[3]{a^{12}}} \times \sqrt[3]{\sqrt{a^{6}}}$ 을 간단히 하시오. ($a > 0$)`, steps: [R`$\sqrt[12]{a^{12}} = a$`, R`$\sqrt[6]{a^6} = a$ → $a^2$`], a: R`$a^2$` }
    ],
    mistakes: [R`"$-8$의 세제곱근"과 "세제곱근 $-8$"을 구분하지 않는다. 실수 범위에서는 둘 다 $-2$지만 짝수 제곱근에서는 $\pm$ 차이.`, R`밑이 음수인 수에 유리수 지수를 쓴다. $(-8)^{\frac{1}{3}}$은 정의하지 않는다 ($\sqrt[3]{-8}$은 됨).`, R`$(a^x)^y$와 $a^{x^y}$를 혼동한다. $(2^2)^3 = 64$, $2^{2^3} = 256$.`],
    links: ['m2-exp', 'm3-sqrt2', 'h3-log', 'h3-expfn']
  });

  L.push({
    id: 'h3-log', grade: G, unit: '지수함수와 로그함수', title: '로그 — 정의와 성질, 상용로그',
    intro: 'a를 몇 제곱해야 N이 되는가 — 그 지수가 로그. 곱을 합으로, 거듭제곱을 곱으로 바꾸는 성질 때문에 큰 수 계산과 자릿수 세기에 쓴다.',
    keys: [R`$\log_a N = x \iff a^x = N$ ($a > 0, a \ne 1, N > 0$)`, R`$\log_a 1 = 0$, $\log_a a = 1$, $\log_a MN = \log_a M + \log_a N$, $\log_a \frac{M}{N} = \log_a M - \log_a N$, $\log_a M^k = k\log_a M$`, R`밑 변환 $\log_a b = \frac{\log_c b}{\log_c a}$, $\log_a b \cdot \log_b a = 1$, $\log_{a^m} b^n = \frac{n}{m}\log_a b$, $a^{\log_a b} = b$, $a^{\log_b c} = c^{\log_b a}$`, R`상용로그 $\log N$ (밑 10). $N = 10^n \times m$ ($1 \le m < 10$)이면 $\log N = n + \log m$`, R`$\log N$의 정수부분이 $n$이면 $N$은 $n + 1$자리 수`],
    concept: [
      { h: '로그의 정의', body: R`
!def 로그 :: $a > 0, a \ne 1, N > 0$일 때 $a^x = N$인 $x$를 $\log_a N$. $a$가 밑, $N$이 진수
$\log_2 8 = 3$ ($2^3 = 8$), $\log_3 \frac{1}{9} = -2$, $\log_5 \sqrt5 = \frac{1}{2}$, $\log_a 1 = 0$, $\log_a a = 1$.
**정의 조건**: 밑 $> 0$, 밑 $\ne 1$, 진수 $> 0$. "$\log_{x-1}(3 - x)$가 정의될 조건"은 $x - 1 > 0$, $x - 1 \ne 1$, $3 - x > 0$ → $1 < x < 3$, $x \ne 2$.
지수와 로그는 같은 사실의 두 표현: $2^3 = 8 \iff \log_2 8 = 3$. 로그를 지수로 바꾸는 것이 모든 문제의 첫 동작.` },
      { h: '로그의 성질', body: R`
지수법칙을 로그의 언어로 옮긴 것이다 ($a^x a^y = a^{x+y}$ → 곱의 로그는 로그의 합).
!formula $\log_a MN = \log_a M + \log_a N$, $\log_a \frac{M}{N} = \log_a M - \log_a N$, $\log_a M^k = k\log_a M$
$\log_2 12 = \log_2 4 + \log_2 3 = 2 + \log_2 3$. $\log_3 \sqrt{27} = \frac{3}{2}$.
**밑의 변환**
!formula $\log_a b = \dfrac{\log_c b}{\log_c a}$, 따라서 $\log_a b = \dfrac{1}{\log_b a}$, $\log_a b \cdot \log_b c = \log_a c$
!formula $\log_{a^m} b^n = \dfrac{n}{m}\log_a b$, $a^{\log_a b} = b$, $a^{\log_b c} = c^{\log_b a}$
$\log_4 8 = \frac{3}{2}\log_2 2 = \frac{3}{2}$. $2^{\log_2 5} = 5$. $\log_2 3 \cdot \log_3 4 \cdot \log_4 8 = \log_2 8 = 3$.
**주의**: $\log_a(M + N) \ne \log_a M + \log_a N$, $(\log_a M)^k \ne k\log_a M$.
$\log_2 3 = a$, $\log_3 5 = b$일 때 $\log_{10} 15 = \frac{\log_2 15}{\log_2 10} = \frac{\log_2 3 + \log_2 5}{1 + \log_2 5} = \frac{a + ab}{1 + ab}$ — 모든 로그를 한 밑으로 바꾼다.` },
      { h: '상용로그', body: R`
!def 상용로그 :: 밑이 10인 로그 $\log_{10} N = \log N$. 상용로그표에서 $1 \le m < 10$인 $\log m$을 읽는다.
$N = m \times 10^n$이면 $\log N = n + \log m$ — 정수부분 $n$은 자릿수 정보, 소수부분 $\log m$은 숫자 배열 정보.
$\log 2 = 0.3010$이면 $\log 200 = 2.3010$, $\log 0.002 = -3 + 0.3010 = -2.6990$.
!formula $\log N$의 정수부분이 $n \ge 0$이면 $N$은 $(n + 1)$자리 정수. 정수부분이 $-n$이면 소수점 아래 $n$번째 자리에서 처음 0이 아닌 숫자
$2^{100}$의 자릿수: $\log 2^{100} = 100 \times 0.3010 = 30.1$ → 31자리.
**소수부분이 같다** ⇔ 숫자 배열이 같다(자릿수만 다름). $\log A$와 $\log B$의 소수부분이 같으면 $\log A - \log B$가 정수.
2022 개정에서 "지표·가수"라는 용어는 쓰지 않고 정수부분·소수부분으로 말한다.` },
      { h: '실생활 — 로그 척도', body: R`
- **소리(데시벨)**: $L = 10\log\frac{I}{I_0}$. 10배 세지면 10dB 증가. 100dB은 60dB의 $10^4$배
- **지진(리히터)**: 규모가 1 커지면 진폭 10배, 에너지 약 32배
- **산성도(pH)**: $\text{pH} = -\log[\text{H}^+]$. pH 3은 pH 5보다 100배 산성
- **별의 밝기(등급)**: 5등급 차이가 100배
- **복리·성장률**: 원리합계 $A = P(1 + r)^n$에서 $n$을 구하려면 로그
"몇 배"를 "몇 단계"로 바꾸는 것이 로그 척도다.` }
    ],
    origin: R`
### 네이피어 — 계산을 위해 발명된 수
1614년 스코틀랜드의 **존 네이피어**가 《놀라운 로그 법칙의 기술》을 냈다. 천문학자들이 8자리 수의 곱셈·나눗셈에 수명을 쓰고 있던 시절, 곱셈을 덧셈으로 바꾸는 표는 혁명이었다. **브리그스**가 밑을 10으로 바꾼 상용로그표(1624)를 만들었고, 이 표와 **계산자**(로그 눈금 자)가 1970년대 전자계산기까지 350년간 공학자의 도구였다. 라플라스: "로그는 천문학자의 수명을 두 배로 늘렸다."
### 로그 = 지수의 역
네이피어는 지수 표기 없이 로그를 만들었다(등비수열과 등차수열의 대응으로). "로그는 지수함수의 역함수"라는 지금의 관점은 **오일러**(1748)가 정리했다. 성질 $\log MN = \log M + \log N$이 지수법칙 $a^{x+y} = a^x a^y$의 번역인 이유가 여기 있다.`,
    examples: [
      { lv: 1, t: '정의', q: R`$\log_3 81$, $\log_2 \dfrac{1}{\sqrt2}$, $\log_{\frac{1}{5}} 25$의 값을 구하시오.`, steps: [R`$3^4 = 81$ → 4`, R`$2^{-\frac{1}{2}}$ → $-\frac{1}{2}$`, R`$(\frac{1}{5})^{-2} = 25$ → $-2$`], a: R`$4$, $-\frac{1}{2}$, $-2$` },
      { lv: 1, t: '정의 조건', q: R`$\log_{x-1}(-x^2 + 5x - 4)$가 정의되도록 하는 정수 $x$를 모두 구하시오.`, steps: [R`밑: $x - 1 > 0$, $x - 1 \ne 1$ → $x > 1$, $x \ne 2$`, R`진수: $x^2 - 5x + 4 < 0$ → $1 < x < 4$`, R`공통 정수: $x = 3$`], a: R`$x = 3$` },
      { lv: 2, t: '성질', q: R`$\log_3 18 + 2\log_3 \sqrt{6} - \log_3 8$을 계산하시오.`, steps: [R`$= \log_3 18 + \log_3 6 - \log_3 8 = \log_3 \frac{108}{8} = \log_3 \frac{27}{2}$`, R`$= 3 - \log_3 2$`], a: R`$3 - \log_3 2$` },
      { lv: 2, t: '밑 변환', q: R`$\log_2 3 = a$, $\log_3 7 = b$일 때 $\log_{12} 42$를 $a, b$로 나타내시오.`, steps: [R`밑 2로: $\frac{\log_2 42}{\log_2 12} = \frac{\log_2 2 + \log_2 3 + \log_2 7}{2\log_2 2 + \log_2 3}$`, R`$\log_2 7 = \log_2 3 \cdot \log_3 7 = ab$ → $\frac{1 + a + ab}{2 + a}$`], a: R`$\frac{1 + a + ab}{2 + a}$` },
      { lv: 2, t: '지수와 로그', q: R`$3^{\log_3 5 + \log_9 16}$의 값과, $2^x = 5$일 때 $x$를 로그로 나타내고 $\log_5 8$을 $x$로 나타내시오.`, steps: [R`$\log_9 16 = \log_3 4$ → $3^{\log_3 20} = 20$`, R`$x = \log_2 5$, $\log_5 8 = \frac{3}{\log_2 5} = \frac{3}{x}$`], a: R`20; $x = \log_2 5$, $\frac{3}{x}$` },
      { lv: 2, t: '상용로그 자릿수', q: R`$\log 2 = 0.3010$, $\log 3 = 0.4771$일 때 $6^{20}$은 몇 자리 수인가?`, steps: [R`$\log 6^{20} = 20(0.3010 + 0.4771) = 15.562$`, R`정수부분 15 → 16자리`], a: R`16자리` },
      { lv: 2, t: '상용로그 값', q: R`$\log 2 = 0.3010$일 때 $\log 5$, $\log 0.25$, $\log \sqrt{20}$의 값을 구하시오.`, steps: [R`$\log 5 = 1 - 0.3010 = 0.6990$`, R`$\log 0.25 = \log \frac{1}{4} = -0.6020$`, R`$\log\sqrt{20} = \frac{1}{2}(1 + 0.3010) = 0.6505$`], a: R`0.6990, $-0.6020$, 0.6505` },
      { lv: 3, t: '소수부분', q: R`$\log x$의 정수부분이 2이고, $\log x$와 $\log \sqrt{x}$의 소수부분이 같을 때 $x$의 값은?`, steps: [R`$\log x - \log\sqrt{x} = \frac{1}{2}\log x$가 정수`, R`$2 \le \log x < 3$ → $1 \le \frac{1}{2}\log x < 1.5$ → $\frac{1}{2}\log x = 1$`, R`$\log x = 2$ → $x = 100$`], a: R`$x = 100$` },
      { lv: 3, t: '근과 계수', q: R`이차방정식 $x^2 - 6x + 4 = 0$의 두 근이 $\log_2 a$, $\log_2 b$일 때 $ab$와 $\log_a b + \log_b a$의 값은?`, steps: [R`$\log_2 a + \log_2 b = 6$ → $ab = 64$. $\log_2 a \cdot \log_2 b = 4$`, R`$\log_a b + \log_b a = \frac{(\log_2 b)^2 + (\log_2 a)^2}{\log_2 a \log_2 b} = \frac{36 - 8}{4} = 7$`], a: R`64, 7` }
    ],
    mistakes: [R`$\log_a(M + N)$을 $\log_a M + \log_a N$으로 쪼갠다. 곱만 합으로 바뀐다.`, R`정의 조건에서 밑 $\ne 1$을 빠뜨린다.`, R`상용로그 정수부분이 $n$이면 $n$자리라고 한다. $(n + 1)$자리.`],
    links: ['h3-exp', 'h3-logfn', 'h2-fn']
  });

  L.push({
    id: 'h3-expfn', grade: G, unit: '지수함수와 로그함수', title: '지수함수와 그 그래프, 지수방정식·부등식',
    viz: { type: 'graph', preset: 'exp' },
    intro: 'y = aˣ는 (0, 1)을 지나고 x축에 한없이 가까워지는 곡선. 밑이 1보다 크면 증가, 작으면 감소. 방정식·부등식은 밑을 통일하거나 aˣ = t로 치환한다.',
    keys: [R`$y = a^x$ ($a > 0, a \ne 1$): 정의역 실수, 치역 $y > 0$, 점 $(0, 1)$, 점근선 $y = 0$`, R`$a > 1$ 증가, $0 < a < 1$ 감소. $y = a^{-x}$는 $y$축 대칭, $y = -a^x$는 $x$축 대칭`, R`$y = a^{x-m} + n$: 평행이동, 점근선 $y = n$`, R`방정식: 밑 통일 → 지수 비교 / $a^x = t$ ($t > 0$) 치환 / 밑에 문자: 밑 $= 1$인 경우 따로`, R`부등식: $a > 1$이면 방향 유지, $0 < a < 1$이면 방향 반대`],
    concept: [
      { h: '지수함수의 그래프', body: R`
!def 지수함수 :: $y = a^x$ ($a > 0, a \ne 1$)
[[viz:graph:exp|밑 a를 바꿔 보기]]
- 정의역: 실수 전체, 치역: $\{y \mid y > 0\}$
- $(0, 1)$, $(1, a)$를 지남. 점근선 $y = 0$ ($x$축)
- $a > 1$: 증가 (오른쪽 위로, 급격히) / $0 < a < 1$: 감소
- $y = a^x$과 $y = \left(\frac{1}{a}\right)^x = a^{-x}$는 $y$축 대칭
$y = 2^x$는 $x$가 1 늘 때마다 2배 — "일정 비율로 증가"가 지수함수의 본질(세균 번식, 복리, 방사성 붕괴).
**평행이동·대칭이동**: $y = a^{x - m} + n$: 점근선 $y = n$, 점 $(m, n + 1)$. $y = -a^x$: $x$축 대칭. $y = a^{-x}$: $y$축 대칭.
$y = 2^{x+1} + 3$: $y = 2^x$를 왼쪽 1, 위로 3. 치역 $y > 3$.
**최대·최소**: 단조함수이므로 정의역 양 끝. $-1 \le x \le 2$에서 $y = 3^{x-1}$의 최솟값 $3^{-2}$, 최댓값 3. 지수에 이차식이 있으면 $f(x) = x^2 - 2x$의 범위를 먼저.
**대소 비교**: 밑을 통일하거나 지수를 통일한다. $\sqrt[3]{4}, \sqrt{2}, \sqrt[4]{8}$ → $2^{\frac{2}{3}}, 2^{\frac{1}{2}}, 2^{\frac{3}{4}}$.` },
      { h: '지수방정식', body: R`
1. **밑 통일**: $a^{f(x)} = a^{g(x)} \iff f(x) = g(x)$. $4^{x} = 8^{x - 1}$ → $2^{2x} = 2^{3x - 3}$ → $x = 3$
2. **치환**: $a^x = t$ ($t > 0$). $4^x - 3 \cdot 2^x - 4 = 0$ → $t^2 - 3t - 4 = 0$ → $t = 4$ ($t = -1$ 버림) → $x = 2$
3. **밑에 문자**: $x^{f(x)} = x^{g(x)}$ → $f(x) = g(x)$ 또는 **$x = 1$**. $a^{f(x)} = b^{f(x)}$ ($a \ne b$) → $f(x) = 0$
4. **밑이 다르면 로그**(다음 단원)
치환한 이차방정식의 두 근 $t_1 t_2 = a^{x_1} a^{x_2} = a^{x_1 + x_2}$ → 원 방정식의 두 근의 **합**이 계수로 나온다.` },
      { h: '지수부등식', body: R`
!formula $a > 1$: $a^{f(x)} < a^{g(x)} \iff f(x) < g(x)$. $0 < a < 1$: $\iff f(x) > g(x)$ (방향 반대)
$\left(\frac{1}{2}\right)^{x-1} \ge 8$ → $2^{1 - x} \ge 2^3$ → $1 - x \ge 3$ → $x \le -2$. 밑을 1보다 크게 바꾸면 방향 실수를 줄일 수 있다.
치환 후 $t$의 범위를 구하고 **$t > 0$과 교집합**, 다시 $x$로. $9^x - 4 \cdot 3^x + 3 \le 0$ → $(t-1)(t-3) \le 0$ → $1 \le t \le 3$ → $0 \le x \le 1$.
밑에 문자가 있으면 $0 < x < 1$, $x = 1$, $x > 1$로 나눈다.
**활용**: "세균이 매시간 2배, 초기 100마리, 10만 마리 넘는 시각" → $100 \cdot 2^t > 10^5$.` }
    ],
    origin: R`
### 지수적 성장 — 맬서스와 복리
$y = a^x$는 "변화율이 현재량에 비례"하는 모든 현상의 모형이다. **맬서스**(1798)가 인구는 지수적으로, 식량은 산술적으로 는다고 경고했고, 은행 복리 $P(1 + r)^n$, 방사성 탄소 연대 측정($N = N_0 \cdot 2^{-t/5730}$), 전염병 초기 확산이 모두 이 함수다. "두 배가 되는 시간"이 일정하다는 것이 지수함수의 지문이다.
### 왜 $(0, 1)$을 지나나
$a^0 = 1$(지수의 확장에서 필연). 그래서 모든 지수함수는 같은 점에서 출발하고, 밑은 "한 단위 뒤에 몇 배가 되는가"만 정한다. 이 성질 덕분에 그래프 문제는 $(0, 1)$과 $(1, a)$ 두 점, 그리고 점근선으로 대부분 해결된다.`,
    examples: [
      { lv: 1, t: '그래프', q: R`$y = 2^{x - 2} + 1$의 그래프는 $y = 2^x$를 어떻게 이동한 것인지 쓰고, 점근선과 $y$절편을 구하시오.`, steps: [R`$x$축 방향 2, $y$축 방향 1 평행이동`, R`점근선 $y = 1$, $y$절편 $2^{-2} + 1 = \frac{5}{4}$`], a: R`오른쪽 2·위 1; $y = 1$; $\frac{5}{4}$` },
      { lv: 1, t: '방정식', q: R`$3^{2x + 1} = 27^{x - 1}$과 $4^x - 5 \cdot 2^x + 4 = 0$을 푸시오.`, steps: [R`$3^{2x+1} = 3^{3x - 3}$ → $x = 4$`, R`$t = 2^x$: $(t-1)(t-4) = 0$ → $x = 0, 2$`], a: R`$x = 4$; $x = 0, 2$` },
      { lv: 2, t: '대소 비교', q: R`$A = \sqrt[3]{9}$, $B = \sqrt{3}$, $C = \sqrt[4]{27}$의 대소를 비교하시오.`, steps: [R`$A = 3^{\frac{2}{3}}$, $B = 3^{\frac{1}{2}}$, $C = 3^{\frac{3}{4}}$`, R`밑 $3 > 1$이므로 지수 순: $B < A < C$`], a: R`$B < A < C$` },
      { lv: 2, t: '최대·최소', q: R`$-1 \le x \le 2$에서 $y = \left(\dfrac{1}{3}\right)^{x^2 - 2x}$의 최댓값과 최솟값을 구하시오.`, steps: [R`$f(x) = x^2 - 2x = (x-1)^2 - 1$, 범위에서 $-1 \le f \le 3$`, R`밑 $< 1$이므로 $f$ 최소일 때 최대: $3^1 = 3$, $f = 3$일 때 최소 $3^{-3} = \frac{1}{27}$`], a: R`최댓값 3, 최솟값 $\frac{1}{27}$` },
      { lv: 2, t: '부등식', q: R`$\left(\dfrac{1}{4}\right)^{x} < \left(\dfrac{1}{2}\right)^{x - 3}$과 $9^x - 10 \cdot 3^x + 9 < 0$을 푸시오.`, steps: [R`$2^{-2x} < 2^{3 - x}$ → $-2x < 3 - x$ → $x > -3$`, R`$(t - 1)(t - 9) < 0$ → $1 < 3^x < 9$ → $0 < x < 2$`], a: R`$x > -3$; $0 < x < 2$` },
      { lv: 2, t: '밑에 문자', q: R`$x^{x^2 - 3} = x^{2x}$를 만족하는 양수 $x$를 모두 구하시오.`, steps: [R`$x = 1$ 또는 $x^2 - 3 = 2x$ → $x = 3$ ($x = -1$ 제외)`], a: R`$x = 1, 3$` },
      { lv: 3, t: '근의 합', q: R`방정식 $4^x - 6 \cdot 2^x + 8 = 0$의 두 근을 $\alpha, \beta$라 할 때 $\alpha + \beta$의 값을 근과 계수의 관계로 구하시오.`, steps: [R`$t = 2^x$: $t^2 - 6t + 8 = 0$, $t_1 t_2 = 8 = 2^{\alpha} 2^{\beta} = 2^{\alpha + \beta}$`, R`$\alpha + \beta = 3$`], a: R`3` },
      { lv: 3, t: '항상 성립', q: R`모든 실수 $x$에 대해 $4^x - 2^{x+2} + k \ge 0$이 성립하도록 하는 $k$의 최솟값은?`, steps: [R`$t = 2^x > 0$: $t^2 - 4t + k \ge 0$ ($t > 0$) → $(t - 2)^2 + k - 4 \ge 0$`, R`최솟값 $t = 2$에서 $k - 4 \ge 0$ → $k \ge 4$`], a: R`4` },
      { lv: 3, t: '활용', q: R`어떤 세균이 2시간마다 3배로 늘어난다. 처음 200마리가 145800마리 이상이 되는 데 걸리는 최소 시간은?`, steps: [R`$200 \cdot 3^{\frac{t}{2}} \ge 145800$ → $3^{\frac{t}{2}} \ge 729 = 3^6$`, R`$t \ge 12$`], a: R`12시간` }
    ],
    mistakes: [R`치환 후 $t \le 0$인 근을 버리지 않는다. $a^x > 0$.`, R`밑이 1보다 작은데 부등호 방향을 그대로 둔다.`, R`$x^{f(x)} = x^{g(x)}$에서 밑이 1인 경우를 빠뜨린다.`],
    links: ['h3-exp', 'h3-logfn', 'h2-fn']
  });

  L.push({
    id: 'h3-logfn', grade: G, unit: '지수함수와 로그함수', title: '로그함수와 그 그래프, 로그방정식·부등식',
    viz: { type: 'graph', preset: 'log' },
    intro: 'y = logₐx는 y = aˣ를 y = x에 대칭한 곡선 — (1, 0)을 지나고 y축이 점근선. 방정식·부등식은 진수 조건을 먼저 챙기고 로그를 하나로 모은다.',
    keys: [R`$y = \log_a x$: 정의역 $x > 0$, 치역 실수, 점 $(1, 0)$, 점근선 $x = 0$. $y = a^x$의 역함수`, R`$a > 1$ 증가, $0 < a < 1$ 감소`, R`방정식: 진수 조건 → 밑 통일 → $\log_a f = \log_a g \iff f = g$ / $\log_a x = t$ 치환 / 양변에 로그`, R`부등식: 밑 $> 1$ 방향 유지, $< 1$ 반대. **진수 > 0과 교집합**`, R`$\log_a x$의 최대·최소: 진수가 이차식이면 진수의 범위부터`],
    concept: [
      { h: '로그함수의 그래프', body: R`
!def 로그함수 :: $y = \log_a x$ ($a > 0, a \ne 1$). 지수함수 $y = a^x$의 역함수
[[viz:graph:log|y = 2ˣ와 y = log₂x가 y = x 대칭]]
- 정의역 $\{x \mid x > 0\}$, 치역 실수 전체 (지수함수와 반대)
- $(1, 0)$, $(a, 1)$을 지남. 점근선 $x = 0$ ($y$축)
- $a > 1$ 증가, $0 < a < 1$ 감소. $y = \log_a x$와 $y = \log_{\frac{1}{a}} x$는 $x$축 대칭
- $x$가 커질수록 아주 천천히 증가 ($\log_2 1024 = 10$)
**평행이동**: $y = \log_a (x - m) + n$: 점근선 $x = m$, 점 $(m + 1, n)$. 정의역 $x > m$.
$y = \log_2 (2x + 4) = \log_2 2(x + 2) = 1 + \log_2 (x + 2)$: $\log_2 x$를 왼쪽 2, 위 1.
**대칭이동**: $y = \log_a(-x)$: $y$축 대칭. $y = -\log_a x$: $x$축 대칭.
**최대·최소**: 단조이므로 양 끝값. $\log_2 x$ ($2 \le x \le 8$): 최소 1, 최대 3. 진수가 이차식이면 진수의 범위를 먼저 구한다.
**대소 비교**: 밑 통일. $\log_2 3$, $\log_4 7 = \log_2 \sqrt7$, $\log_8 20 = \log_2 \sqrt[3]{20}$ → 진수 비교.` },
      { h: '로그방정식', body: R`
**진수 > 0, 밑 > 0, 밑 ≠ 1 조건을 먼저 적는다.**
1. 밑 통일 후 $\log_a f(x) = \log_a g(x) \iff f(x) = g(x)$. $\log_2 (x + 1) + \log_2 (x - 2) = 2$ → $\log_2 (x+1)(x-2) = \log_2 4$ → $x^2 - x - 6 = 0$ → $x = 3$ ($-2$는 진수 조건 위배)
2. $\log_a x = t$ 치환: $(\log_2 x)^2 - 3\log_2 x + 2 = 0$ → $t = 1, 2$ → $x = 2, 4$
3. 지수에 $x$가 있으면 양변에 로그: $x^{\log_2 x} = 8x^2$ → $\log_2 x \cdot \log_2 x = 3 + 2\log_2 x$
4. 밑에 $x$: 정의 조건($x > 0, x \ne 1$) + 지수 비교
치환한 이차방정식에서 $t_1 + t_2 = \log_a x_1 + \log_a x_2 = \log_a x_1 x_2$ → 원래 근의 **곱**.` },
      { h: '로그부등식', body: R`
!formula $a > 1$: $\log_a f < \log_a g \iff 0 < f < g$. $0 < a < 1$: $\iff f > g > 0$
반드시 **진수 조건과 교집합**. $\log_{\frac{1}{2}}(x - 1) > -2$ → $\log_{\frac{1}{2}}(x-1) > \log_{\frac{1}{2}} 4$ → $x - 1 < 4$ 그리고 $x - 1 > 0$ → $1 < x < 5$.
치환: $(\log_3 x)^2 - \log_3 x - 2 < 0$ → $-1 < t < 2$ → $\frac{1}{3} < x < 9$.
**활용**: "매년 5%씩 성장, 2배가 되는 최소 연수" → $1.05^n \ge 2$ → $n \ge \frac{\log 2}{\log 1.05}$. 상용로그 값을 주고 계산.` }
    ],
    origin: R`
### 로그함수와 인간의 감각
소리·빛·무게에 대한 감각은 자극의 로그에 비례한다(**베버-페히너 법칙**, 1860). 10배 밝아져도 "두 단계" 밝아진 것으로 느낀다. 데시벨·별의 등급·리히터 규모가 모두 로그 척도인 이유가 여기 있다. 로그함수의 "천천히 증가"가 감각의 특성과 맞는다.
### 로그와 소수의 개수
가우스는 15살에 소수표를 보고 "$x$ 이하 소수의 개수 ≈ $\frac{x}{\ln x}$"를 추측했다(소수 정리, 1896년 증명). 로그함수는 소수의 분포라는 정수론의 핵심에도 등장한다.`,
    examples: [
      { lv: 1, t: '그래프', q: R`$y = \log_3 (x + 2) - 1$의 정의역, 점근선, $x$절편을 구하시오.`, steps: [R`정의역 $x > -2$, 점근선 $x = -2$`, R`$\log_3(x+2) = 1$ → $x = 1$`], a: R`$x > -2$; $x = -2$; $x$절편 1` },
      { lv: 1, t: '방정식', q: R`$\log_2 (x - 1) + \log_2 (x + 2) = 2$를 푸시오.`, steps: [R`진수 조건 $x > 1$`, R`$(x-1)(x+2) = 4$ → $x^2 + x - 6 = 0$ → $x = 2$ ($-3$ 제외)`], a: R`$x = 2$` },
      { lv: 2, t: '대소 비교', q: R`$\log_2 5$, $\log_4 20$, $\log_8 100$의 대소를 비교하시오.`, steps: [R`$\log_4 20 = \log_2 \sqrt{20}$, $\log_8 100 = \log_2 \sqrt[3]{100}$`, R`$5 = \sqrt{25} > \sqrt{20}$; $\sqrt[3]{100} \approx 4.64 < \sqrt{20} \approx 4.47$? $4.64 > 4.47$ → $\log_2 5 > \log_8 100 > \log_4 20$`], a: R`$\log_4 20 < \log_8 100 < \log_2 5$` },
      { lv: 2, t: '최대·최소', q: R`$1 \le x \le 16$에서 $y = (\log_2 x)^2 - 2\log_2 x + 3$의 최댓값과 최솟값은?`, steps: [R`$t = \log_2 x$, $0 \le t \le 4$: $y = (t-1)^2 + 2$`, R`최소 $t = 1$에서 2, 최대 $t = 4$에서 11`], a: R`최댓값 11, 최솟값 2` },
      { lv: 2, t: '치환 방정식', q: R`$(\log_3 x)^2 = \log_3 x^3 + 4$를 푸시오.`, steps: [R`$t^2 - 3t - 4 = 0$ → $t = 4, -1$`, R`$x = 81, \frac{1}{3}$`], a: R`$x = 81$ 또는 $\frac{1}{3}$` },
      { lv: 2, t: '부등식', q: R`$\log_{\frac{1}{3}}(x - 2) \ge \log_{\frac{1}{3}}(2x - 7)$을 푸시오.`, steps: [R`진수: $x > 2$, $x > \frac{7}{2}$ → $x > \frac{7}{2}$`, R`밑 $< 1$: $x - 2 \le 2x - 7$ → $x \ge 5$`], a: R`$x \ge 5$` },
      { lv: 3, t: '양변 로그', q: R`$x^{\log_3 x} = 9x$의 모든 근의 곱은?`, steps: [R`양변 $\log_3$: $(\log_3 x)^2 = 2 + \log_3 x$ → $t^2 - t - 2 = 0$ → $t = 2, -1$`, R`$x = 9, \frac{1}{3}$ → 곱 3 (또는 $t_1 + t_2 = 1 = \log_3 x_1 x_2$)`], a: R`3` },
      { lv: 3, t: '활용', q: R`매년 8%씩 가치가 오르는 물건이 처음의 2배 이상이 되는 것은 몇 년 후부터인가? ($\log 2 = 0.3010$, $\log 1.08 = 0.0334$)`, steps: [R`$1.08^n \ge 2$ → $n \ge \frac{0.3010}{0.0334} \approx 9.01$`, R`10년 후`], a: R`10년 후` },
      { lv: 3, t: '역함수 관계', q: R`함수 $f(x) = 2^{x} + 1$의 역함수를 $g(x)$라 할 때 $g(9)$와 $g(x) = 2$인 $x$의 값을 구하시오.`, steps: [R`$g(9)$: $2^x + 1 = 9$ → $x = 3$`, R`$g(x) = 2$ → $x = f(2) = 5$`], a: R`3, 5` }
    ],
    mistakes: [R`진수 조건 없이 풀어 음수 진수 근을 답에 넣는다.`, R`밑이 1보다 작은 로그부등식에서 방향을 유지한다.`, R`$\log_a x^2 = 2\log_a x$로 바꿀 때 $x < 0$을 잃는다. $\log_a x^2 = 2\log_a |x|$.`],
    links: ['h3-log', 'h3-expfn', 'h2-fn']
  });

  /* ═══════ II. 삼각함수 ═══════ */
  L.push({
    id: 'h3-trig1', grade: G, unit: '삼각함수', title: '일반각과 호도법, 삼각함수의 정의',
    viz: { type: 'trig', preset: 'wide' },
    intro: '각을 0°~90°에서 모든 실수로 넓힌다. 각의 단위를 라디안으로 바꾸면 부채꼴 공식이 간단해지고, 단위원 위의 점의 좌표로 sin·cos·tan을 정의하면 어떤 각에도 값이 생긴다.',
    keys: [R`일반각 $\theta = 360° \times n + \alpha$. 호도법 $180° = \pi$ rad, 1 rad $\approx 57.3°$`, R`부채꼴: $l = r\theta$, $S = \frac{1}{2}r^2\theta = \frac{1}{2}rl$ ($\theta$는 라디안)`, R`단위원 위 점 $P(x, y)$: $\sin\theta = y$, $\cos\theta = x$, $\tan\theta = \frac{y}{x}$. 일반적으로 $\frac{y}{r}, \frac{x}{r}, \frac{y}{x}$`, R`부호: 1사분면 모두 +, 2사분면 sin만 +, 3사분면 tan만 +, 4사분면 cos만 +`, R`$\sin^2\theta + \cos^2\theta = 1$, $\tan\theta = \frac{\sin\theta}{\cos\theta}$`],
    concept: [
      { h: '일반각', body: R`
시초선(양의 $x$축)에서 동경 OP까지 회전한 양으로 각을 잰다. 반시계 방향이 양, 시계 방향이 음. 한 바퀴 이상도 허용.
!def 일반각 :: 동경 OP가 나타내는 각 $\theta = 360° \times n + \alpha$ ($n$ 정수, $\alpha$는 보통 $0° \le \alpha < 360°$)
$30°$, $390°$, $-330°$는 같은 동경. $\theta$가 나타내는 동경과 $2\theta$의 동경이 일치 → $2\theta - \theta = 360° n$. $x$축에 대칭 → $\theta + 2\theta = 360°n$ 처럼 조건을 세운다.
사분면의 각: $\theta$가 제2사분면 각이면 $\frac{\theta}{2}$는? $90° + 360°n < \theta < 180° + 360°n$ → $45° + 180°n < \frac{\theta}{2} < 90° + 180°n$ → 1사분면 또는 3사분면.` },
      { h: '호도법', body: R`
!def 1라디안(rad) :: 반지름과 같은 길이의 호에 대한 중심각. 원 둘레는 $2\pi r$이므로 한 바퀴는 $2\pi$ rad
!formula $180° = \pi$ rad, $1° = \frac{\pi}{180}$ rad, 1 rad $= \frac{180°}{\pi} \approx 57.3°$
$30° = \frac{\pi}{6}$, $45° = \frac{\pi}{4}$, $60° = \frac{\pi}{3}$, $90° = \frac{\pi}{2}$, $120° = \frac{2\pi}{3}$, $270° = \frac{3\pi}{2}$. 호도법에서는 단위 rad를 생략한다.
!formula 반지름 $r$, 중심각 $\theta$(rad)인 부채꼴: 호의 길이 $l = r\theta$, 넓이 $S = \frac{1}{2}r^2\theta = \frac{1}{2}rl$
중1 공식 $2\pi r \cdot \frac{x}{360}$에서 $\frac{x}{360} \cdot 2\pi = \theta$로 바꾼 것. $\pi$가 없어져 간단해지는 것이 호도법을 쓰는 이유.
"둘레가 일정한 부채꼴의 넓이 최대": $2r + r\theta = L$, $S = \frac{1}{2}r(L - 2r)$ → $r = \frac{L}{4}$, $\theta = 2$일 때 최대.` },
      { h: '삼각함수의 정의', body: R`
각 $\theta$의 동경과 원점 중심 반지름 $r$인 원의 교점을 $P(x, y)$라 하면
!formula $\sin\theta = \dfrac{y}{r}$, $\cos\theta = \dfrac{x}{r}$, $\tan\theta = \dfrac{y}{x}$ ($x \ne 0$)
[[viz:trig:wide|단위원에서 150°]] — $r = 1$이면 $P = (\cos\theta, \sin\theta)$. 중3 삼각비(0°~90°)가 이 정의의 특별한 경우다.
**부호**: 점 P의 좌표 부호대로. 1사분면 모두 양, 2사분면 $\sin$만 양, 3사분면 $\tan$만 양, 4사분면 $\cos$만 양 ("얼싸안고"로 외우기도).
$\sin\theta \cos\theta < 0$이고 $\cos\theta \tan\theta > 0$이면? $\cos\theta\tan\theta = \sin\theta > 0$ → 1·2사분면, $\sin\theta\cos\theta < 0$이면 $\cos\theta < 0$ → 2사분면.
**특수각**: $\sin 150° = \sin 30° = \frac{1}{2}$, $\cos 150° = -\frac{\sqrt3}{2}$, $\tan 225° = 1$ — 기준각(예각)의 값에 사분면 부호.` },
      { h: '삼각함수 사이의 관계', body: R`
$P(\cos\theta, \sin\theta)$가 단위원 위 → $x^2 + y^2 = 1$:
!formula $\sin^2\theta + \cos^2\theta = 1$, $\tan\theta = \dfrac{\sin\theta}{\cos\theta}$
파생: $1 + \tan^2\theta = \frac{1}{\cos^2\theta}$, $(\sin\theta + \cos\theta)^2 = 1 + 2\sin\theta\cos\theta$, $\sin^4\theta + \cos^4\theta = 1 - 2\sin^2\theta\cos^2\theta$, $\tan\theta + \frac{1}{\tan\theta} = \frac{1}{\sin\theta\cos\theta}$.
$\sin\theta + \cos\theta = \frac{1}{2}$이면 제곱해서 $\sin\theta\cos\theta = -\frac{3}{8}$, $\sin^3 + \cos^3 = (\sin + \cos)^3 - 3\sin\cos(\sin + \cos) = \frac{1}{8} + \frac{9}{16} = \frac{11}{16}$.
$\sin\theta, \cos\theta$가 이차방정식의 두 근 → 합·곱과 $\sin^2 + \cos^2 = 1$을 연립.` }
    ],
    origin: R`
### 라디안 — 각을 길이로
$360°$는 바빌로니아의 60진법과 1년 ≈ 360일에서 온 관습이고 수학적 근거는 없다. 반지름 1인 원의 호의 길이로 각을 재면 $l = r\theta$, $S = \frac{1}{2}r^2\theta$처럼 $\pi$가 사라지고, 미적분에서 $(\sin x)' = \cos x$가 계수 없이 성립한다(도 단위면 $\frac{\pi}{180}$이 붙는다). 라디안이라는 이름은 1873년 **톰슨**이 붙였다.
### 삼각비에서 삼각함수로
직각삼각형(중3)은 $0° \sim 90°$만 다룰 수 있다. **오일러**(1748)가 단위원 위의 점의 좌표로 $\sin, \cos$을 정의하면서 모든 실수에 값이 생겼고, 삼각"비"가 삼각"함수"가 되어 파동·회전·교류를 기술하는 도구가 됐다. 정의 자체가 "회전"이므로 주기성이 자연스럽게 따라온다.`,
    examples: [
      { lv: 1, t: '호도법', q: R`$135°$, $-\dfrac{5\pi}{6}$을 각각 라디안, 도로 나타내고, 반지름 6, 중심각 $\dfrac{2\pi}{3}$인 부채꼴의 호의 길이와 넓이를 구하시오.`, steps: [R`$135° = \frac{3\pi}{4}$, $-\frac{5\pi}{6} = -150°$`, R`$l = 6 \cdot \frac{2\pi}{3} = 4\pi$, $S = \frac{1}{2} \cdot 36 \cdot \frac{2\pi}{3} = 12\pi$`], a: R`$\frac{3\pi}{4}$, $-150°$; $4\pi$, $12\pi$` },
      { lv: 1, t: '삼각함수 값', q: R`원점과 점 $P(-3, 4)$를 지나는 동경이 나타내는 각 $\theta$에 대해 $\sin\theta$, $\cos\theta$, $\tan\theta$의 값은?`, steps: [R`$r = 5$`, R`$\sin\theta = \frac{4}{5}$, $\cos\theta = -\frac{3}{5}$, $\tan\theta = -\frac{4}{3}$`], a: R`$\frac{4}{5}$, $-\frac{3}{5}$, $-\frac{4}{3}$` },
      { lv: 2, t: '사분면', q: R`$\sin\theta\cos\theta < 0$, $\sin\theta\tan\theta < 0$일 때 $\theta$는 제몇 사분면의 각인가?`, steps: [R`$\sin\theta\tan\theta = \frac{\sin^2\theta}{\cos\theta} < 0$ → $\cos\theta < 0$`, R`$\sin\theta\cos\theta < 0$ → $\sin\theta > 0$ → 제2사분면`], a: R`제2사분면` },
      { lv: 2, t: '동경 조건', q: R`$0 < \theta < 2\pi$이고 각 $\theta$와 $5\theta$의 동경이 $y$축에 대해 대칭일 때 $\theta$의 값을 모두 구하시오.`, steps: [R`$\theta + 5\theta = \pi + 2n\pi$ → $\theta = \frac{(2n + 1)\pi}{6}$`, R`$0 < \theta < 2\pi$: $\frac{\pi}{6}, \frac{\pi}{2}, \frac{5\pi}{6}, \frac{7\pi}{6}, \frac{3\pi}{2}, \frac{11\pi}{6}$`], a: R`$\frac{\pi}{6}, \frac{\pi}{2}, \frac{5\pi}{6}, \frac{7\pi}{6}, \frac{3\pi}{2}, \frac{11\pi}{6}$` },
      { lv: 2, t: '관계식', q: R`$\theta$가 제3사분면의 각이고 $\sin\theta = -\dfrac{3}{5}$일 때 $\cos\theta$와 $\tan\theta$의 값은?`, steps: [R`$\cos^2\theta = 1 - \frac{9}{25} = \frac{16}{25}$, 3사분면이므로 $\cos\theta = -\frac{4}{5}$`, R`$\tan\theta = \frac{3}{4}$`], a: R`$-\frac{4}{5}$, $\frac{3}{4}$` },
      { lv: 2, t: '대칭식', q: R`$\sin\theta + \cos\theta = \dfrac{\sqrt2}{2}$일 때 $\sin\theta\cos\theta$와 $\sin^3\theta + \cos^3\theta$의 값은?`, steps: [R`제곱: $1 + 2\sin\theta\cos\theta = \frac{1}{2}$ → $\sin\theta\cos\theta = -\frac{1}{4}$`, R`$\sin^3 + \cos^3 = (\frac{\sqrt2}{2})^3 - 3(-\frac{1}{4})(\frac{\sqrt2}{2}) = \frac{\sqrt2}{4} + \frac{3\sqrt2}{8} = \frac{5\sqrt2}{8}$`], a: R`$-\frac{1}{4}$, $\frac{5\sqrt2}{8}$` },
      { lv: 3, t: '부채꼴 최대', q: R`둘레의 길이가 20인 부채꼴의 넓이가 최대일 때 반지름과 중심각을 구하시오.`, steps: [R`$2r + r\theta = 20$ → $l = 20 - 2r$, $S = \frac{1}{2}r(20 - 2r) = -r^2 + 10r$`, R`$r = 5$에서 최대 25, $l = 10$, $\theta = 2$`], a: R`$r = 5$, $\theta = 2$ (rad), 최대 넓이 25` },
      { lv: 3, t: '이차방정식의 근', q: R`$\sin\theta$, $\cos\theta$가 이차방정식 $2x^2 - x + k = 0$의 두 근일 때 상수 $k$의 값은?`, steps: [R`합 $\frac{1}{2}$, 곱 $\frac{k}{2}$. $1 = (\sin + \cos)^2 - 2\sin\cos = \frac{1}{4} - k$`, R`$k = -\frac{3}{4}$`], a: R`$k = -\frac{3}{4}$` }
    ],
    mistakes: [R`부채꼴 공식에 도(°) 단위 각을 그대로 넣는다. 라디안으로 바꿔서.`, R`$\cos\theta$의 부호를 사분면 확인 없이 양수로 잡는다.`, R`$\sin\theta + \cos\theta$를 제곱할 때 $2\sin\theta\cos\theta$를 빠뜨린다.`],
    links: ['m3-trig', 'm1-circle', 'h3-trig2', 'h3-trig3']
  });

  L.push({
    id: 'h3-trig2', grade: G, unit: '삼각함수', title: '삼각함수의 그래프, 삼각방정식·부등식',
    viz: { type: 'graph', preset: 'sin' },
    intro: '단위원을 한 바퀴 돌 때 sin·cos은 파도, tan은 끊어진 곡선을 그린다. 주기·최대·최소·평행이동을 읽고, 여러 각의 삼각함수를 예각으로 바꾸고, 방정식·부등식은 그래프로 푼다.',
    keys: [R`$y = \sin x$, $\cos x$: 주기 $2\pi$, 치역 $[-1, 1]$. $\sin$은 원점 대칭(기함수), $\cos$은 $y$축 대칭(우함수)`, R`$y = \tan x$: 주기 $\pi$, 점근선 $x = \frac{\pi}{2} + n\pi$, 원점 대칭`, R`$y = a\sin(bx - c) + d$: 최대 $|a| + d$, 최소 $-|a| + d$, 주기 $\frac{2\pi}{|b|}$ (tan은 $\frac{\pi}{|b|}$)`, R`$\sin(-\theta) = -\sin\theta$, $\cos(-\theta) = \cos\theta$; $\sin(\pi \pm \theta) = \mp\sin\theta$… $\sin(\frac{\pi}{2} \pm \theta) = \cos\theta$, $\cos(\frac{\pi}{2} \pm \theta) = \mp\sin\theta$`, R`방정식·부등식: 그래프와 직선 $y = k$의 교점, 범위`],
    concept: [
      { h: 'sin, cos, tan의 그래프', body: R`
[[viz:graph:sin|y = a sin(bx)]] — $a$가 진폭, $b$가 주기를 정한다.
| | $y = \sin x$ | $y = \cos x$ | $y = \tan x$ |
|---|---|---|---|
| 정의역 | 실수 | 실수 | $x \ne \frac{\pi}{2} + n\pi$ |
| 치역 | $[-1, 1]$ | $[-1, 1]$ | 실수 |
| 주기 | $2\pi$ | $2\pi$ | $\pi$ |
| 대칭 | 원점 (기함수) | $y$축 (우함수) | 원점 |
$\cos x = \sin(x + \frac{\pi}{2})$ — $\cos$은 $\sin$을 왼쪽으로 $\frac{\pi}{2}$ 민 것. [[viz:graph:tan|y = tan x]]
**주기함수**: $f(x + p) = f(x)$인 최소 양수 $p$가 주기.
!formula $y = a\sin(bx - c) + d$: 최댓값 $|a| + d$, 최솟값 $-|a| + d$, 주기 $\frac{2\pi}{|b|}$. $y = a\tan(bx - c) + d$: 주기 $\frac{\pi}{|b|}$, 최대·최소 없음
$y = 2\sin(3x - \pi) + 1 = 2\sin 3(x - \frac{\pi}{3}) + 1$: $y = 2\sin 3x$를 오른쪽 $\frac{\pi}{3}$, 위 1. 최대 3, 최소 $-1$, 주기 $\frac{2\pi}{3}$.
그래프에서 식 읽기: 최대·최소로 $a, d$, 주기로 $b$, 지나는 점으로 $c$.
$y = |\sin x|$는 주기 $\pi$, $y = \sin|x|$는 주기함수가 아니다.` },
      { h: '여러 가지 각의 삼각함수', body: R`
단위원의 대칭에서 나온다. 기억법: **$\pi$, $2\pi$가 붙으면 함수 그대로, $\frac{\pi}{2}$, $\frac{3\pi}{2}$가 붙으면 sin↔cos 바뀜**. 부호는 $\theta$를 예각으로 보고 원래 함수의 사분면 부호.
| | $-\theta$ | $\pi - \theta$ | $\pi + \theta$ | $\frac{\pi}{2} - \theta$ | $\frac{\pi}{2} + \theta$ |
|---|---|---|---|---|---|
| $\sin$ | $-\sin\theta$ | $\sin\theta$ | $-\sin\theta$ | $\cos\theta$ | $\cos\theta$ |
| $\cos$ | $\cos\theta$ | $-\cos\theta$ | $-\cos\theta$ | $\sin\theta$ | $-\sin\theta$ |
| $\tan$ | $-\tan\theta$ | $-\tan\theta$ | $\tan\theta$ | $\frac{1}{\tan\theta}$ | $-\frac{1}{\tan\theta}$ |
$\sin 150° = \sin(180° - 30°) = \frac{1}{2}$, $\cos 240° = \cos(180° + 60°) = -\frac{1}{2}$, $\sin\frac{7\pi}{6} = -\frac{1}{2}$, $\tan\frac{5\pi}{4} = 1$.
$\sin^2 1° + \sin^2 2° + \cdots + \sin^2 89°$: $\sin^2(90° - \theta) = \cos^2\theta$로 짝지으면 $44 + \frac{1}{2} = 44.5$.
2022 개정은 이 공식들을 "그래프의 대칭·평행이동으로 확인"하도록 한다 — 외우기보다 단위원을 그리자.` },
      { h: '삼각방정식과 삼각부등식', body: R`
**방정식** $\sin x = k$ ($0 \le x < 2\pi$): 그래프 $y = \sin x$와 직선 $y = k$의 교점. $-1 < k < 1$이면 근 2개, 대칭 관계 $x_1 + x_2 = \pi$ (sin), $x_1 + x_2 = 2\pi$ (cos), $x_2 - x_1 = \pi$ (tan).
$2\sin x - 1 = 0$ → $\sin x = \frac{1}{2}$ → $x = \frac{\pi}{6}, \frac{5\pi}{6}$.
$\cos(2x - \frac{\pi}{3}) = \frac{1}{2}$: $t = 2x - \frac{\pi}{3}$의 범위를 구하고($-\frac{\pi}{3} \le t < \frac{11\pi}{3}$) $t$를 모두 찾은 뒤 $x$로.
이차형: $2\cos^2 x - \sin x - 1 = 0$ → $\cos^2 = 1 - \sin^2$ → $\sin x = t$의 이차방정식, $-1 \le t \le 1$.
**부등식** $\sin x > \frac{1}{2}$: 그래프가 직선보다 위인 구간 $\frac{\pi}{6} < x < \frac{5\pi}{6}$. $\cos x \le -\frac{\sqrt2}{2}$: $\frac{3\pi}{4} \le x \le \frac{5\pi}{4}$.
**활용**: 이차방정식 $x^2 - 2x\cos\theta + \sin^2\theta = 0$이 실근을 가질 $\theta$ → $D \ge 0$ → 삼각부등식.` }
    ],
    origin: R`
### 파동의 언어
$y = a\sin(bx - c)$의 $a$(진폭), $b$(진동수), $c$(위상)는 소리·빛·전파·교류 전기를 기술하는 세 수다. **푸리에**(1822)는 "모든 주기함수는 sin·cos의 합으로 쓸 수 있다"를 보였고, 이것이 음악 파일(MP3), 영상 압축(JPEG), 의료 영상(MRI)의 수학적 기초다. 삼각함수 그래프를 배우는 것은 이 언어의 알파벳을 배우는 것이다.
### 왜 sin은 기함수, cos은 우함수인가
단위원에서 각 $-\theta$는 $\theta$의 $x$축 대칭점이므로 $y$좌표(sin)는 부호가 바뀌고 $x$좌표(cos)는 그대로다. "여러 가지 각의 공식" 전부가 단위원의 대칭(원점·$x$축·$y$축·$y = x$)에서 읽힌다 — 표를 외우기보다 원을 그리는 편이 빠르고 안전하다.`,
    examples: [
      { lv: 1, t: '그래프 요소', q: R`$y = 3\cos\left(2x + \dfrac{\pi}{3}\right) - 1$의 최댓값, 최솟값, 주기를 구하시오.`, steps: [R`최대 $3 - 1 = 2$, 최소 $-3 - 1 = -4$`, R`주기 $\frac{2\pi}{2} = \pi$`], a: R`2, $-4$, $\pi$` },
      { lv: 1, t: '여러 각', q: R`$\sin\dfrac{5\pi}{6} + \cos\dfrac{4\pi}{3} + \tan\dfrac{7\pi}{4}$의 값은?`, steps: [R`$\sin\frac{5\pi}{6} = \frac{1}{2}$, $\cos\frac{4\pi}{3} = -\frac{1}{2}$, $\tan\frac{7\pi}{4} = -1$`], a: R`$-1$` },
      { lv: 2, t: '그래프에서 식', q: R`함수 $y = a\sin bx + c$ ($a > 0, b > 0$)의 최댓값이 5, 최솟값이 $-1$, 주기가 $\dfrac{2\pi}{3}$일 때 $a, b, c$는?`, steps: [R`$a + c = 5$, $-a + c = -1$ → $a = 3, c = 2$`, R`$\frac{2\pi}{b} = \frac{2\pi}{3}$ → $b = 3$`], a: R`$a = 3, b = 3, c = 2$` },
      { lv: 2, t: '여러 각 간단히', q: R`$\dfrac{\sin(\pi + \theta)\cos(\frac{\pi}{2} + \theta)}{\cos(\pi - \theta)\sin(\frac{3\pi}{2} - \theta)}$를 간단히 하시오.`, steps: [R`분자: $(-\sin\theta)(-\sin\theta) = \sin^2\theta$`, R`분모: $(-\cos\theta)(-\cos\theta) = \cos^2\theta$ → $\tan^2\theta$`], a: R`$\tan^2\theta$` },
      { lv: 2, t: '방정식', q: R`$0 \le x < 2\pi$에서 $2\sin^2 x - 3\cos x = 0$을 푸시오.`, steps: [R`$2(1 - \cos^2 x) - 3\cos x = 0$ → $2t^2 + 3t - 2 = 0$ → $t = \frac{1}{2}$ ($-2$ 제외)`, R`$\cos x = \frac{1}{2}$ → $x = \frac{\pi}{3}, \frac{5\pi}{3}$`], a: R`$x = \frac{\pi}{3}, \frac{5\pi}{3}$` },
      { lv: 2, t: '부등식', q: R`$0 \le x < 2\pi$에서 $2\cos x + 1 < 0$을 푸시오.`, steps: [R`$\cos x < -\frac{1}{2}$`, R`$\frac{2\pi}{3} < x < \frac{4\pi}{3}$`], a: R`$\frac{2\pi}{3} < x < \frac{4\pi}{3}$` },
      { lv: 3, t: '근의 대칭성', q: R`$0 \le x < 2\pi$에서 방정식 $\sin\left(x - \dfrac{\pi}{6}\right) = \dfrac{1}{3}$의 모든 근의 합은?`, steps: [R`$t = x - \frac{\pi}{6}$, $-\frac{\pi}{6} \le t < \frac{11\pi}{6}$. $\sin t = \frac{1}{3}$의 두 근은 $t_1 + t_2 = \pi$ (직선 $t = \frac{\pi}{2}$ 대칭)`, R`$x_1 + x_2 = \pi + \frac{\pi}{3} = \frac{4\pi}{3}$`], a: R`$\frac{4\pi}{3}$` },
      { lv: 3, t: '최대·최소', q: R`$y = \cos^2 x - 2\sin x + 2$의 최댓값과 최솟값은?`, steps: [R`$= 1 - \sin^2 x - 2\sin x + 2 = -(t + 1)^2 + 4$ ($-1 \le t \le 1$)`, R`$t = -1$: 4 (최대), $t = 1$: 0 (최소)`], a: R`최댓값 4, 최솟값 0` },
      { lv: 3, t: '판별식 활용', q: R`$0 < \theta < 2\pi$에서 $x$에 대한 이차방정식 $x^2 - 2\sqrt2 x\sin\theta + 1 = 0$이 실근을 갖도록 하는 $\theta$의 범위는?`, steps: [R`$\frac{D}{4} = 2\sin^2\theta - 1 \ge 0$ → $\sin^2\theta \ge \frac{1}{2}$ → $\sin\theta \ge \frac{\sqrt2}{2}$ 또는 $\le -\frac{\sqrt2}{2}$`, R`$\frac{\pi}{4} \le \theta \le \frac{3\pi}{4}$ 또는 $\frac{5\pi}{4} \le \theta \le \frac{7\pi}{4}$`], a: R`$\frac{\pi}{4} \le \theta \le \frac{3\pi}{4}$, $\frac{5\pi}{4} \le \theta \le \frac{7\pi}{4}$` }
    ],
    mistakes: [R`$y = \sin(2x - \frac{\pi}{3})$의 평행이동을 $\frac{\pi}{3}$으로 읽는다. $2(x - \frac{\pi}{6})$ → $\frac{\pi}{6}$.`, R`치환 $t = 2x - c$ 후 $t$의 범위를 $x$의 범위로 그대로 쓴다.`, R`$\sin(\frac{\pi}{2} + \theta)$의 부호를 틀린다. $\theta$를 예각으로 두면 2사분면, $\sin$ 양 → $\cos\theta$.`],
    links: ['h3-trig1', 'h3-trig3', 'h5-diff1']
  });

  L.push({
    id: 'h3-trig3', grade: G, unit: '삼각함수', title: '사인법칙과 코사인법칙',
    viz: { type: 'trig', preset: 'tri' },
    intro: '직각이 없는 삼각형도 변과 각의 관계식 두 개로 완전히 풀린다. 사인법칙은 외접원과 이어지고, 코사인법칙은 피타고라스 정리의 일반형이다.',
    keys: [R`사인법칙: $\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C} = 2R$ ($R$: 외접원 반지름)`, R`코사인법칙: $a^2 = b^2 + c^2 - 2bc\cos A$, $\cos A = \frac{b^2 + c^2 - a^2}{2bc}$`, R`넓이 $S = \frac{1}{2}bc\sin A = \frac{abc}{4R} = \frac{1}{2}r(a+b+c)$ ($r$: 내접원)`, R`사각형 넓이 $\frac{1}{2}pq\sin\theta$ (대각선), 평행사변형 $ab\sin\theta$`, R`쓰는 법: (변·대각 짝이 보이면) 사인, (두 변 끼인각 / 세 변) 코사인`],
    concept: [
      { h: '사인법칙', body: R`
!formula $\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C} = 2R$ ($R$: 외접원의 반지름)
증명: 외접원에서 변 $a$에 대한 원주각 $A$. 지름 BD를 그으면 $\angle BCD = 90°$, $\angle D = A$(같은 호), $\sin A = \frac{a}{2R}$.
쓰임: **한 변과 그 대각**의 짝을 알 때. $a = 2R\sin A$ 형태로 변을 각으로 바꿀 수 있어서 "$\sin A : \sin B : \sin C = a : b : c$".
$A = 60°$, $a = 6$이면 $R = \frac{6}{2\sin 60°} = 2\sqrt3$. 두 각과 한 변을 알면 나머지 변.
**삼각형 모양 판정**: $a\cos A = b\cos B$ 같은 조건 → 사인법칙·코사인법칙으로 변만의 관계로 바꾼다.` },
      { h: '코사인법칙', body: R`
!formula $a^2 = b^2 + c^2 - 2bc\cos A$ (나머지도 같은 꼴). 거꾸로 $\cos A = \dfrac{b^2 + c^2 - a^2}{2bc}$
증명: A에서 BC에 수선 → 두 직각삼각형 → 피타고라스 (중3 삼각비의 활용에서 하던 것). $A = 90°$이면 $\cos A = 0$ → 피타고라스 정리.
쓰임: **두 변과 끼인각**을 알 때 나머지 변, **세 변**을 알 때 각.
$b = 3, c = 5, A = 120°$: $a^2 = 9 + 25 + 15 = 49$ → $a = 7$.
$a = 7, b = 5, c = 3$: $\cos A = \frac{25 + 9 - 49}{30} = -\frac{1}{2}$ → $A = 120°$.
**각의 종류**: $a^2 < b^2 + c^2$이면 $A$ 예각, $=$ 직각, $>$ 둔각 (중2 피타고라스의 역).
**활용**: 두 지점 사이 거리(호수 건너편), 시계 바늘 끝 사이 거리, 정육각형 대각선.` },
      { h: '삼각형의 넓이와 사각형', body: R`
!formula $S = \dfrac{1}{2}bc\sin A = \dfrac{1}{2}ca\sin B = \dfrac{1}{2}ab\sin C$
사인법칙과 합치면 $S = \frac{abc}{4R}$, 내접원 반지름 $r$로는 $S = \frac{1}{2}r(a + b + c)$ (중2). 세 변만 알면 코사인법칙으로 $\cos A$ → $\sin A$ → 넓이 (헤론의 공식 $\sqrt{s(s-a)(s-b)(s-c)}$와 같은 값).
**사각형**: 두 대각선 $p, q$가 이루는 각 $\theta$ → $S = \frac{1}{2}pq\sin\theta$. 평행사변형 두 변 $a, b$ 끼인각 $\theta$ → $S = ab\sin\theta$. 일반 사각형은 대각선으로 삼각형 둘로 나누고, 원에 내접하면 대각의 합 $180°$을 이용.` }
    ],
    origin: R`
### 삼각측량과 지도
16세기 **스넬리우스**가 한 변(기선)과 각들을 재어 삼각형 그물로 네덜란드를 측량했고, 19세기 영국은 인도 전체를 삼각측량해 에베레스트의 높이를 계산했다. 사인법칙은 "기선 하나와 각 두 개"로 나머지 변을 주므로 측량의 핵심 도구였다. 지금의 GPS도 원리는 거리로 하는 삼각측량이다.
### 코사인법칙은 피타고라스의 일반화
유클리드 《원론》 2권 12·13은 이미 둔각·예각삼각형에서 "$a^2 = b^2 + c^2 \pm 2 \times$(사영)"을 넓이로 말했다 — 코사인법칙에서 $\cos A$ 대신 사영 길이를 쓴 것이다. 삼각함수 기호로 쓴 것은 15세기 **레기오몬타누스**. "직각이 아닌 만큼의 보정항 $-2bc\cos A$"로 기억하면 공식의 뜻이 보인다.`,
    examples: [
      { lv: 1, t: '사인법칙', q: R`삼각형 ABC에서 $A = 45°$, $B = 60°$, $a = 4\sqrt2$일 때 $b$와 외접원의 반지름 $R$은?`, steps: [R`$\frac{4\sqrt2}{\sin 45°} = \frac{b}{\sin 60°}$ → $8 = \frac{b}{\frac{\sqrt3}{2}}$ → $b = 4\sqrt3$`, R`$2R = 8$ → $R = 4$`], a: R`$b = 4\sqrt3$, $R = 4$` },
      { lv: 1, t: '코사인법칙', q: R`$b = 4$, $c = 6$, $A = 60°$일 때 $a$의 길이와, 세 변이 $5, 7, 8$인 삼각형에서 길이 7인 변의 대각의 크기를 구하시오.`, steps: [R`$a^2 = 16 + 36 - 24 = 28$ → $a = 2\sqrt7$`, R`$\cos B = \frac{25 + 64 - 49}{80} = \frac{1}{2}$ → $60°$`], a: R`$2\sqrt7$, $60°$` },
      { lv: 2, t: '넓이', q: R`세 변이 $4, 5, 6$인 삼각형의 넓이를 구하시오.`, steps: [R`$\cos A = \frac{25 + 36 - 16}{60} = \frac{3}{4}$ (변 4의 대각) → $\sin A = \frac{\sqrt7}{4}$`, R`$S = \frac{1}{2} \cdot 5 \cdot 6 \cdot \frac{\sqrt7}{4} = \frac{15\sqrt7}{4}$`], a: R`$\frac{15\sqrt7}{4}$` },
      { lv: 2, t: '모양 판정', q: R`삼각형 ABC에서 $\sin^2 A = \sin^2 B + \sin^2 C$가 성립할 때 이 삼각형은 어떤 삼각형인가?`, steps: [R`사인법칙 $\sin A = \frac{a}{2R}$ 등 대입: $a^2 = b^2 + c^2$`, R`$A = 90°$인 직각삼각형`], a: R`$A = 90°$인 직각삼각형` },
      { lv: 2, t: '활용 (거리)', q: R`호수의 두 지점 A, B와 육지의 점 C에 대해 $\overline{CA} = 300$m, $\overline{CB} = 500$m, $\angle ACB = 60°$일 때 $\overline{AB}$는?`, steps: [R`$\overline{AB}^2 = 300^2 + 500^2 - 2 \cdot 300 \cdot 500 \cdot \frac{1}{2} = 190000$`, R`$\overline{AB} = 100\sqrt{19} \approx 436$m`], a: R`$100\sqrt{19}$ m` },
      { lv: 2, t: '사각형 넓이', q: R`두 대각선의 길이가 8, 10이고 두 대각선이 이루는 각이 $30°$인 사각형의 넓이는?`, steps: [R`$\frac{1}{2} \cdot 8 \cdot 10 \cdot \sin 30° = 20$`], a: R`20` },
      { lv: 3, t: '외접원·내접원', q: R`세 변이 $13, 14, 15$인 삼각형의 넓이, 외접원의 반지름 $R$, 내접원의 반지름 $r$을 구하시오.`, steps: [R`$\cos A = \frac{14^2 + 15^2 - 13^2}{2 \cdot 14 \cdot 15} = \frac{252}{420} = \frac{3}{5}$ (13의 대각) → $\sin A = \frac{4}{5}$, $S = \frac{1}{2} \cdot 14 \cdot 15 \cdot \frac{4}{5} = 84$`, R`$R = \frac{abc}{4S} = \frac{2730}{336} = \frac{65}{8}$`, R`$r = \frac{2S}{a+b+c} = \frac{168}{42} = 4$`], a: R`$S = 84$, $R = \frac{65}{8}$, $r = 4$` },
      { lv: 3, t: '원에 내접하는 사각형', q: R`원에 내접하는 사각형 ABCD에서 $\overline{AB} = 3$, $\overline{BC} = 4$, $\overline{CD} = 5$, $\overline{DA} = 6$, $\angle B = \theta$일 때 $\cos\theta$의 값은?`, steps: [R`$\angle D = 180° - \theta$. 대각선 AC: $9 + 16 - 24\cos\theta = 25 + 36 + 60\cos\theta$`, R`$-84\cos\theta = 36$ → $\cos\theta = -\frac{3}{7}$`], a: R`$-\frac{3}{7}$` }
    ],
    mistakes: [R`코사인법칙에서 끼인각이 아닌 각을 넣는다. $a^2 = b^2 + c^2 - 2bc\cos A$의 $A$는 $a$의 **대각**.`, R`사인법칙으로 각을 구할 때 $\sin\theta = k$의 근이 둘($\theta$, $180° - \theta$)일 수 있음을 놓친다.`, R`넓이 공식에 끼인각이 아닌 각의 sin을 곱한다.`],
    links: ['m3-trig2', 'h3-trig1', 'h7-dot']
  });

  /* ═══════ III. 수열 ═══════ */
  L.push({
    id: 'h3-arith', grade: G, unit: '수열', title: '등차수열과 등비수열',
    intro: '일정하게 더해 가면 등차수열, 일정하게 곱해 가면 등비수열. 일반항과 합 공식은 "짝짓기"와 "빼기"라는 두 아이디어에서 나온다.',
    keys: [R`등차: $a_n = a + (n-1)d$, 등차중항 $b = \frac{a + c}{2}$. $S_n = \frac{n(a + l)}{2} = \frac{n\{2a + (n-1)d\}}{2}$`, R`등비: $a_n = ar^{n-1}$, 등비중항 $b^2 = ac$. $S_n = \frac{a(r^n - 1)}{r - 1}$ ($r \ne 1$), $S_n = na$ ($r = 1$)`, R`$a_n = S_n - S_{n-1}$ ($n \ge 2$), $a_1 = S_1$`, R`등차수열의 합의 최대·최소: 부호가 바뀌는 항까지`, R`원리합계: 매년 초 $a$원 적립, 연이율 $r$ → $n$년 말 $\frac{a(1+r)\{(1+r)^n - 1\}}{r}$`],
    concept: [
      { h: '수열과 등차수열', body: R`
!def 수열 :: 차례로 나열한 수의 열. $n$번째 항 $a_n$, $n$에 대한 식이 **일반항**.
!def 등차수열 :: 이웃한 항의 차(공차 $d$)가 일정. $a_{n+1} - a_n = d$
!formula $a_n = a + (n - 1)d$ — $n$에 대한 일차식. 거꾸로 $a_n = pn + q$이면 등차수열(공차 $p$)
$a, b, c$가 등차 ⇔ $2b = a + c$ ($b$는 등차중항). 세 수를 $a - d, a, a + d$로 놓으면 합이 $3a$라 편하다.
"제3항이 7, 제8항이 22": $a + 2d = 7$, $a + 7d = 22$ → $d = 3, a = 1$.
"처음으로 100을 넘는 항": $a_n > 100$인 최소 자연수 $n$.
두 수 사이에 $k$개의 수를 넣어 등차수열: 항이 $k + 2$개, $d = \frac{\text{끝} - \text{처음}}{k + 1}$.` },
      { h: '등차수열의 합', body: R`
!formula $S_n = \dfrac{n(a + l)}{2}$ ($l$: 끝항) $= \dfrac{n\{2a + (n-1)d\}}{2}$
증명: $S_n$을 정방향과 역방향으로 두 번 써서 더하면 $(a + l)$이 $n$개 (가우스의 방법).
$S_n$은 $n$에 대한 이차식(상수항 0). 거꾸로 $S_n = An^2 + Bn$이면 등차수열.
!formula $a_1 = S_1$, $a_n = S_n - S_{n-1}$ ($n \ge 2$)
$S_n = n^2 + 2n$ → $a_n = 2n + 1$ (첫째항도 맞는지 확인: $S_1 = 3$ ✓). $S_n = n^2 + 2n + 1$이면 $a_1 = 4$, $a_n = 2n + 1$ ($n \ge 2$) — 첫째항만 따로.
**합의 최대·최소**: $d < 0$이면 양수인 항까지 더할 때 최대. $a_n \ge 0$인 최대 $n$을 찾는다.
**배수의 합**: 100 이하 3의 배수의 합 $= 3 + 6 + \cdots + 99 = \frac{33(3 + 99)}{2}$. "3 또는 5의 배수" = 3의 배수 + 5의 배수 − 15의 배수.` },
      { h: '등비수열', body: R`
!def 등비수열 :: 이웃한 항의 비(공비 $r$)가 일정. $a_{n+1} = r a_n$
!formula $a_n = ar^{n-1}$. $a, b, c$가 등비 ⇔ $b^2 = ac$ (등비중항)
세 수를 $\frac{a}{r}, a, ar$로 놓으면 곱이 $a^3$.
"제2항이 6, 제5항이 48": $ar = 6$, $ar^4 = 48$ → $r^3 = 8$ → $r = 2, a = 3$. 나눠서 $r$을 구하는 것이 핵심.
**등차와 등비의 연결**: $a_n$이 등비수열이면 $\log a_n$은 등차수열. $2^{a_n}$ 꼴에서 $a_n$이 등차면 등비.
**활용**: 매년 일정 비율로 증가·감소(복리, 감가상각, 세균, 방사성 붕괴), 종이 접기(두께 $2^n$배), 도형의 반복(넓이가 $r$배씩).` },
      { h: '등비수열의 합과 원리합계', body: R`
!formula $S_n = \dfrac{a(r^n - 1)}{r - 1} = \dfrac{a(1 - r^n)}{1 - r}$ ($r \ne 1$), $S_n = na$ ($r = 1$)
증명: $S_n - rS_n$을 계산하면 가운데 항이 모두 사라지고 $a - ar^n$만 남는다 (순환소수를 분수로 바꾸던 그 방법).
$1 + 2 + 4 + \cdots + 2^{n-1} = 2^n - 1$. $S_n = 3 \cdot 2^n - 3$ 꼴이면 등비수열($a_n = S_n - S_{n-1} = 3 \cdot 2^{n-1}$).
**원리합계**: 연이율 $r$, 1년마다 복리로 $a$원을 $n$년 예금 → $a(1 + r)^n$.
매년 초에 $a$원씩 $n$년간 적립하고 $n$년 말에 찾으면: 첫 해 것은 $n$년, 마지막 것은 1년 이자 → $a(1+r) + a(1+r)^2 + \cdots + a(1+r)^n = \frac{a(1+r)\{(1+r)^n - 1\}}{r}$.
매년 **말**에 넣으면 마지막 것은 이자 없음: $\frac{a\{(1+r)^n - 1\}}{r}$. "언제 넣고 언제 찾는가"로 항의 개수와 지수를 정확히 센다.` }
    ],
    origin: R`
### 가우스의 짝짓기, 유클리드의 빼기
$1 + 2 + \cdots + 100$을 $(1 + 100) \times 50$으로 즉시 계산한 소년 **가우스**의 일화가 등차수열 합의 원리다 — 앞뒤로 짝지으면 모두 같다. 등비수열의 합 $S_n - rS_n$은 유클리드 《원론》 9권 35에 이미 있다(완전수 정리의 보조정리). 두 아이디어는 2000년 넘게 살아남은 "무한을 유한으로 접는" 기술이다.
### 복리와 등비수열
"이자에 이자가 붙는" 복리는 바빌로니아 점토판에도 나오고("이 돈이 2배가 되려면 몇 년?"), 등비수열 $a(1+r)^n$ 그 자체다. 원리합계 공식은 등비수열의 합이며, 연이율을 잘게 쪼개 $n \to \infty$로 보내면 $e$(미적분II)가 나온다.`,
    examples: [
      { lv: 1, t: '등차 일반항', q: R`제2항이 5, 제6항이 17인 등차수열의 일반항과 제20항을 구하시오.`, steps: [R`$a + d = 5$, $a + 5d = 17$ → $d = 3$, $a = 2$`, R`$a_n = 3n - 1$, $a_{20} = 59$`], a: R`$a_n = 3n - 1$, 59` },
      { lv: 1, t: '등비 일반항', q: R`제3항이 12, 제6항이 96인 등비수열의 일반항은?`, steps: [R`$ar^2 = 12$, $ar^5 = 96$ → $r^3 = 8$, $r = 2$, $a = 3$`, R`$a_n = 3 \cdot 2^{n-1}$`], a: R`$a_n = 3 \cdot 2^{n-1}$` },
      { lv: 2, t: '중항', q: R`세 수 $a, 6, b$가 이 순서로 등차수열을 이루고, $a, b, 16$이 이 순서로 등비수열을 이룰 때 양수 $a, b$를 구하시오.`, steps: [R`등차중항: $a + b = 12$. 등비중항: $b^2 = 16a$`, R`$b^2 = 16(12 - b)$ → $b^2 + 16b - 192 = 0$ → $(b + 24)(b - 8) = 0$`, R`$b = 8$, $a = 4$`], a: R`$a = 4, b = 8$` },
      { lv: 2, t: '합', q: R`등차수열 $\{a_n\}$에서 $a_1 = 50$, $d = -4$일 때 $S_n$이 최대가 되는 $n$과 그 최댓값은?`, steps: [R`$a_n = 54 - 4n \ge 0$ → $n \le 13.5$ → 13항까지`, R`$S_{13} = \frac{13(50 + 2)}{2} = 338$`], a: R`$n = 13$, 최댓값 338` },
      { lv: 2, t: 'Sₙ에서 aₙ', q: R`수열 $\{a_n\}$의 첫째항부터 제$n$항까지의 합이 $S_n = 2n^2 - n + 1$일 때 $a_1$과 $a_n$ ($n \ge 2$)을 구하시오.`, steps: [R`$a_1 = S_1 = 2$`, R`$a_n = S_n - S_{n-1} = 4n - 3$ ($n \ge 2$; $n = 1$ 대입하면 1 ≠ 2)`], a: R`$a_1 = 2$, $a_n = 4n - 3$ ($n \ge 2$)` },
      { lv: 2, t: '등비 합', q: R`첫째항 3, 공비 2인 등비수열의 첫째항부터 제$n$항까지의 합이 처음으로 1000을 넘는 $n$의 값은?`, steps: [R`$S_n = 3(2^n - 1) > 1000$ → $2^n > 334.3$`, R`$2^8 = 256$, $2^9 = 512$ → $n = 9$`], a: R`9` },
      { lv: 3, t: '원리합계', q: R`매년 초에 100만원씩 5년간 연이율 5% 복리로 적립할 때 5년 말의 원리합계는? ($1.05^5 = 1.28$)`, steps: [R`$100(1.05) + 100(1.05)^2 + \cdots + 100(1.05)^5 = \frac{100 \cdot 1.05(1.05^5 - 1)}{0.05}$`, R`$= \frac{105 \times 0.28}{0.05} = 588$`], a: R`588만원` },
      { lv: 3, t: '배수의 합', q: R`100 이하의 자연수 중 4로 나누면 3이 남는 수의 합은?`, steps: [R`$3, 7, 11, \ldots, 99$: $a = 3, d = 4, l = 99$, $n = 25$`, R`$\frac{25(3 + 99)}{2} = 1275$`], a: R`1275` },
      { lv: 3, t: '등비 활용', q: R`한 변이 8인 정사각형의 각 변의 중점을 이어 새 정사각형을 만드는 과정을 반복할 때, 처음 정사각형부터 10번째 정사각형까지의 넓이의 합은?`, steps: [R`넓이 $64, 32, 16, \ldots$: $a = 64, r = \frac{1}{2}$`, R`$S_{10} = \frac{64(1 - 2^{-10})}{1 - \frac{1}{2}} = 128(1 - \frac{1}{1024}) = 128 - \frac{1}{8}$`], a: R`$\frac{1023}{8}$` }
    ],
    mistakes: [R`$a_n = S_n - S_{n-1}$을 $n = 1$에도 그대로 쓴다. $a_1 = S_1$을 따로 확인.`, R`등비수열 합에서 $r = 1$인 경우를 빠뜨린다.`, R`원리합계에서 항의 개수(몇 번 이자가 붙는지)를 하나 틀린다. 첫 납입과 마지막 납입의 이자 횟수를 따로 센다.`],
    links: ['m2-linear', 'h3-expfn', 'h3-sum', 'h5-series']
  });

  L.push({
    id: 'h3-sum', grade: G, unit: '수열', title: '수열의 합 — Σ와 여러 가지 수열',
    intro: 'Σ 기호로 합을 짧게 쓰고, 자연수 거듭제곱의 합 공식으로 다항식 수열의 합을 구한다. 분수 꼴은 부분분수로 쪼개고, 등차×등비는 빼기로 처리한다.',
    keys: [R`$\sum_{k=1}^{n} a_k = a_1 + \cdots + a_n$. $\sum (a_k + b_k) = \sum a_k + \sum b_k$, $\sum c a_k = c\sum a_k$, $\sum_{k=1}^n c = cn$`, R`$\sum k = \frac{n(n+1)}{2}$, $\sum k^2 = \frac{n(n+1)(2n+1)}{6}$, $\sum k^3 = \left\{\frac{n(n+1)}{2}\right\}^2$`, R`부분분수: $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$, $\frac{1}{\sqrt{k} + \sqrt{k+1}} = \sqrt{k+1} - \sqrt{k}$`, R`군수열: 군의 규칙 → 몇 번째 군의 몇 번째 항`, R`(등차)×(등비)의 합: $S - rS$`],
    concept: [
      { h: 'Σ의 뜻과 성질', body: R`
!def $\sum_{k=1}^{n} a_k$ :: $a_1 + a_2 + \cdots + a_n$. $k$는 더하는 변수(다른 문자로 바꿔도 같음), $n$이 항의 개수
$\sum_{k=1}^{5} 2k = 2 + 4 + 6 + 8 + 10$. $\sum_{k=3}^{7} a_k = \sum_{k=1}^{7} a_k - \sum_{k=1}^{2} a_k$.
!formula $\sum (a_k \pm b_k) = \sum a_k \pm \sum b_k$, $\sum c\,a_k = c\sum a_k$, $\sum_{k=1}^{n} c = cn$
주의: $\sum a_k b_k \ne \sum a_k \sum b_k$, $\sum a_k^2 \ne (\sum a_k)^2$.
$\sum_{k=1}^{n} (a_{k+1} - a_k) = a_{n+1} - a_1$ (망원급수 — 가운데가 지워진다).` },
      { h: '자연수 거듭제곱의 합', body: R`
!formula $\sum_{k=1}^{n} k = \dfrac{n(n+1)}{2}$, $\sum k^2 = \dfrac{n(n+1)(2n+1)}{6}$, $\sum k^3 = \left\{\dfrac{n(n+1)}{2}\right\}^2$
$\sum k^2$ 유도: $(k+1)^3 - k^3 = 3k^2 + 3k + 1$을 $k = 1 \sim n$ 더하면 좌변은 $(n+1)^3 - 1$ (망원). 정리하면 공식.
$\sum_{k=1}^{n} (2k - 1)^2 = 4\sum k^2 - 4\sum k + n$ → 전개해서 각각 공식.
$\sum_{k=1}^{n} k(k+1) = \sum k^2 + \sum k = \frac{n(n+1)(n+2)}{3}$.
**일반항 찾기부터**: $1 \cdot 3 + 2 \cdot 4 + 3 \cdot 5 + \cdots$ → $a_k = k(k + 2)$. $1 + (1 + 2) + (1 + 2 + 3) + \cdots$ → $a_k = \frac{k(k+1)}{2}$.
**$\sum$ 안에 $n$이 있으면 상수**: $\sum_{k=1}^{n} (k + n) = \frac{n(n+1)}{2} + n^2$.` },
      { h: '여러 가지 수열의 합', body: R`
**부분분수**: $\frac{1}{k(k+1)} = \frac{1}{k} - \frac{1}{k+1}$ → $\sum_{k=1}^{n} = 1 - \frac{1}{n+1}$. 일반적으로 $\frac{1}{AB} = \frac{1}{B - A}\left(\frac{1}{A} - \frac{1}{B}\right)$.
$\frac{1}{k(k+2)} = \frac{1}{2}\left(\frac{1}{k} - \frac{1}{k+2}\right)$ → 두 항씩 건너뛰어 지워지므로 앞 2개, 뒤 2개가 남는다.
**유리화**: $\frac{1}{\sqrt{k+1} + \sqrt{k}} = \sqrt{k+1} - \sqrt{k}$ → 망원.
**(등차)×(등비)**: $S = 1 \cdot 2 + 2 \cdot 2^2 + 3 \cdot 2^3 + \cdots + n \cdot 2^n$ → $S - 2S$를 계산하면 등비수열의 합 + 마지막 항.
**로그**: $\sum \log_2 \frac{k+1}{k} = \log_2 \frac{n+1}{1}$ (곱이 망원).` },
      { h: '군수열', body: R`
$1 \mid 1, 2 \mid 1, 2, 3 \mid 1, 2, 3, 4 \mid \cdots$처럼 규칙이 있는 묶음(군)으로 나뉜 수열.
1. 군의 규칙(각 군의 항 수, 각 군 안의 규칙)을 찾는다
2. 제$m$군까지의 항 수 $= 1 + 2 + \cdots + m = \frac{m(m+1)}{2}$
3. 제$n$항이 몇 번째 군의 몇 번째인지: $\frac{(m-1)m}{2} < n \le \frac{m(m+1)}{2}$
100번째 항: $\frac{13 \cdot 14}{2} = 91 < 100 \le 105$ → 14군의 9번째 → 9.
분수 수열 $\frac{1}{1}, \frac{1}{2}, \frac{2}{1}, \frac{1}{3}, \frac{2}{2}, \frac{3}{1}, \ldots$은 "분모+분자 합이 같은 것끼리" 군.
바둑판·격자 점의 개수, 정사각형 배열 문제도 군수열이다.` }
    ],
    origin: R`
### Σ 기호
**오일러**(1755)가 합의 기호로 그리스 문자 시그마(S = sum)를 도입했다. 합을 한 글자로 쓰게 되자 "합의 규칙"(선형성) 자체를 다룰 수 있게 됐다. 적분 기호 $\int$도 라이프니츠가 "길게 늘인 S"로 만든 것 — Σ의 연속판이다.
### 거듭제곱의 합 — 파울하버와 베르누이
$\sum k, \sum k^2, \sum k^3$은 아르키메데스(포물선 넓이 계산에 $\sum k^2$ 사용)와 아랍 수학자들이 알았고, 1631년 **파울하버**가 17제곱까지, **야코프 베르누이**가 일반 공식(베르누이 수)을 냈다. 아르키메데스가 $\sum k^2$을 쓴 목적이 넓이였다는 점 — 수열의 합이 적분(구분구적법)으로 이어지는 이유다.
### 망원급수
$\sum (a_{k+1} - a_k) = a_{n+1} - a_1$처럼 가운데가 지워지는 합을 망원경(접으면 짧아진다)에 비유한다. 부분분수·유리화·로그 합이 모두 이 원리이며, 미적분의 기본정리 $\int_a^b f'(x)dx = f(b) - f(a)$의 이산 버전이다.`,
    examples: [
      { lv: 1, t: 'Σ 계산', q: R`$\sum_{k=1}^{10} (2k^2 - 3k + 1)$의 값은?`, steps: [R`$2 \cdot \frac{10 \cdot 11 \cdot 21}{6} - 3 \cdot 55 + 10 = 770 - 165 + 10$`], a: R`615` },
      { lv: 1, t: '성질', q: R`$\sum_{k=1}^{n} a_k = 3n^2 + n$일 때 $\sum_{k=1}^{n} (a_k + 2)$와 $a_n$을 구하시오.`, steps: [R`$3n^2 + n + 2n = 3n^2 + 3n$`, R`$a_n = S_n - S_{n-1} = 6n - 2$ ($a_1 = 4$ ✓)`], a: R`$3n^2 + 3n$, $a_n = 6n - 2$` },
      { lv: 2, t: '일반항 찾기', q: R`$1 \cdot 2 + 2 \cdot 3 + 3 \cdot 4 + \cdots + 20 \cdot 21$의 값은?`, steps: [R`$\sum_{k=1}^{20} k(k+1) = \frac{20 \cdot 21 \cdot 22}{3}$`], a: R`3080` },
      { lv: 2, t: '부분분수', q: R`$\sum_{k=1}^{n} \dfrac{1}{(2k-1)(2k+1)}$을 $n$으로 나타내고, $n = 10$일 때의 값을 구하시오.`, steps: [R`$\frac{1}{2}\left(\frac{1}{2k-1} - \frac{1}{2k+1}\right)$ → $\frac{1}{2}\left(1 - \frac{1}{2n+1}\right) = \frac{n}{2n+1}$`, R`$n = 10$: $\frac{10}{21}$`], a: R`$\frac{n}{2n+1}$, $\frac{10}{21}$` },
      { lv: 2, t: '유리화', q: R`$\sum_{k=1}^{24} \dfrac{1}{\sqrt{k} + \sqrt{k+1}}$의 값은?`, steps: [R`$= \sum (\sqrt{k+1} - \sqrt{k}) = \sqrt{25} - 1 = 4$`], a: R`4` },
      { lv: 2, t: '군수열', q: R`수열 $1, 1, 2, 1, 2, 3, 1, 2, 3, 4, \ldots$의 제100항과 첫째항부터 제100항까지의 합을 구하시오.`, steps: [R`13군까지 91항. 100항은 14군의 9번째 → 9`, R`$m$군의 합 $\frac{m(m+1)}{2}$. 13군까지 $\sum_{m=1}^{13}\frac{m(m+1)}{2} = \frac{13 \cdot 14 \cdot 15}{6} = 455$, 14군의 9개 $1 + \cdots + 9 = 45$ → 500`], a: R`제100항 9, 합 500` },
      { lv: 3, t: '등차×등비', q: R`$S = 1 + 2 \cdot 2 + 3 \cdot 2^2 + \cdots + n \cdot 2^{n-1}$을 $n$으로 나타내시오.`, steps: [R`$2S = 2 + 2 \cdot 2^2 + \cdots + n \cdot 2^n$`, R`$S - 2S = 1 + 2 + 2^2 + \cdots + 2^{n-1} - n \cdot 2^n = 2^n - 1 - n \cdot 2^n$`, R`$S = (n - 1)2^n + 1$`], a: R`$(n-1)2^n + 1$` },
      { lv: 3, t: 'Σ 안의 n', q: R`$\sum_{k=1}^{n} \left(\sum_{i=1}^{k} i\right)$를 $n$으로 나타내시오.`, steps: [R`$\sum_{k=1}^{n} \frac{k(k+1)}{2} = \frac{1}{2}\left(\sum k^2 + \sum k\right) = \frac{1}{2} \cdot \frac{n(n+1)(n+2)}{3}$`], a: R`$\frac{n(n+1)(n+2)}{6}$` },
      { lv: 3, t: '로그 합', q: R`$\sum_{k=1}^{15} \log_2\left(1 + \dfrac{1}{k}\right)$의 값은?`, steps: [R`$\log_2 \frac{k+1}{k}$의 합 $= \log_2 \left(\frac{2}{1} \cdot \frac{3}{2} \cdots \frac{16}{15}\right) = \log_2 16 = 4$`], a: R`4` }
    ],
    mistakes: [R`$\sum a_k b_k$를 $\sum a_k \cdot \sum b_k$로 쪼갠다.`, R`부분분수에서 계수 $\frac{1}{B - A}$를 빠뜨린다.`, R`군수열에서 군의 경계를 하나 틀린다. $\frac{(m-1)m}{2} < n \le \frac{m(m+1)}{2}$로 확인.`],
    links: ['h3-arith', 'h3-induct', 'h4-def']
  });

  L.push({
    id: 'h3-induct', grade: G, unit: '수열', title: '수열의 귀납적 정의와 수학적 귀납법',
    intro: '앞 항으로 다음 항을 정하는 것이 귀납적 정의. "모든 자연수 n에 대해"를 증명하는 도미노 논법이 수학적 귀납법이다.',
    keys: [R`귀납적 정의: $a_1$과 $a_{n+1} = f(a_n)$ (또는 $a_{n+2}$까지)`, R`$a_{n+1} = a_n + d$ 등차, $a_{n+1} = ra_n$ 등비, $a_{n+1} = a_n + f(n)$은 합, $a_{n+1} = f(n)a_n$은 곱`, R`$a_{n+1} = pa_n + q$: $a_{n+1} - \alpha = p(a_n - \alpha)$, $\alpha = \frac{q}{1 - p}$`, R`귀납법: (i) $n = 1$ 성립 (ii) $n = k$ 성립 가정 → $n = k + 1$ 성립`, R`(ii)에서 반드시 가정을 사용해야 한다`],
    concept: [
      { h: '수열의 귀납적 정의', body: R`
!def 귀납적 정의 :: 첫째항(들)과 이웃한 항 사이의 관계식으로 수열을 정하는 것
| 관계식 | 수열 | 일반항 |
|---|---|---|
| $a_{n+1} = a_n + d$ | 등차 | $a_1 + (n-1)d$ |
| $a_{n+1} = ra_n$ | 등비 | $a_1 r^{n-1}$ |
| $a_{n+1} - a_n = f(n)$ | 계차가 $f(n)$ | $a_1 + \sum_{k=1}^{n-1} f(k)$ |
| $a_{n+1} = f(n)a_n$ | | $a_1 \cdot f(1)f(2)\cdots f(n-1)$ |
| $a_{n+1} = pa_n + q$ | | 아래 |
| $2a_{n+1} = a_n + a_{n+2}$ | 등차 | |
| $a_{n+1}^2 = a_n a_{n+2}$ | 등비 | |
$a_{n+1} = a_n + 2n$: $a_n = a_1 + \sum_{k=1}^{n-1} 2k = a_1 + n(n-1)$. $n - 1$까지 더하는 것에 주의.
$a_{n+1} = \frac{n}{n+1}a_n$: $a_n = a_1 \cdot \frac{1}{2} \cdot \frac{2}{3} \cdots \frac{n-1}{n} = \frac{a_1}{n}$.
**$a_{n+1} = pa_n + q$**: $\alpha = p\alpha + q$인 $\alpha$를 빼면 $a_{n+1} - \alpha = p(a_n - \alpha)$ → $\{a_n - \alpha\}$가 공비 $p$인 등비수열. $a_{n+1} = 2a_n + 1$: $\alpha = -1$, $a_n + 1 = (a_1 + 1)2^{n-1}$.
**직접 나열**: 규칙이 복잡하면 $a_2, a_3, a_4, \ldots$를 계산해 주기·규칙을 찾는다. $a_{n+1} = \frac{1}{1 - a_n}$ 같은 것은 주기 3.
**활용**: 매년 일정량을 더하고 비율로 줄어드는 상황("호수의 물 20%가 증발하고 매년 100톤 보충") → $a_{n+1} = 0.8a_n + 100$.` },
      { h: '수학적 귀납법', body: R`
!def 수학적 귀납법 :: 모든 자연수 $n$에 대해 명제 $p(n)$이 성립함을 다음 둘로 증명한다. (i) $p(1)$이 참 (ii) $p(k)$가 참이면 $p(k+1)$도 참
도미노: 첫 장이 넘어지고(i), 아무 장이나 넘어지면 다음 장도 넘어진다(ii) → 모두 넘어진다.
**등식 증명** $1 + 2 + \cdots + n = \frac{n(n+1)}{2}$:
(i) $n = 1$: 좌변 1, 우변 1 ✓
(ii) $n = k$일 때 성립 가정: $1 + \cdots + k = \frac{k(k+1)}{2}$. 양변에 $(k+1)$을 더하면 $\frac{k(k+1)}{2} + (k+1) = \frac{(k+1)(k+2)}{2}$ → $n = k + 1$일 때 성립.
**부등식 증명** $2^n > n$ ($n \ge 1$) 또는 $n \ge 5$부터 성립하는 것 등: (i)를 시작값에서 확인하고, (ii)에서 가정한 부등식에 적당한 양을 더하거나 곱한다. $n \ge 5$일 때 $2^n > n^2$: $2^{k+1} = 2 \cdot 2^k > 2k^2 \ge (k+1)^2$ (마지막은 $k \ge 3$에서 성립).
**배수 증명** "$n^3 + 2n$은 3의 배수": $(k+1)^3 + 2(k+1) = (k^3 + 2k) + 3(k^2 + k + 1)$.
증명의 빈칸 채우기 문제: 어디서 가정을 썼는지, $(k+1)$을 어떻게 만들었는지가 빈칸이 된다.` }
    ],
    origin: R`
### 귀납법의 역사
무한히 많은 경우를 유한한 단계로 증명하는 발상은 유클리드(소수의 무한성)와 아랍 수학자 **알카라지**(1000년경, 이항계수)에게 있었고, **파스칼**(1654)이 파스칼의 삼각형 성질을 증명하며 명시적으로 정식화했다. "수학적 귀납법"이라는 이름은 **드모르간**(1838). **페아노**(1889)는 귀납법을 자연수의 정의 자체(공리)에 넣었다 — 자연수란 "1에서 시작해 다음 수로 이어 가면 모두 닿는 것"이라는 뜻이다.
### 귀납적 정의는 컴퓨터의 언어
"$a_1$을 정하고 $a_{n+1} = f(a_n)$"은 프로그래밍의 반복문·재귀함수 그 자체다. 피보나치 수열 $a_{n+2} = a_{n+1} + a_n$(1202년, 토끼 문제), 로지스틱 사상 $a_{n+1} = ra_n(1 - a_n)$(인구 모형, 카오스)이 이 형식이다.`,
    examples: [
      { lv: 1, t: '나열', q: R`$a_1 = 2$, $a_{n+1} = 3a_n - 2$로 정의된 수열의 $a_4$를 구하시오.`, steps: [R`$a_2 = 4$, $a_3 = 10$, $a_4 = 28$`], a: R`28` },
      { lv: 1, t: '등차·등비 판별', q: R`(1) $a_1 = 5$, $a_{n+1} - a_n = -3$ (2) $a_1 = 4$, $a_{n+1} = \dfrac{1}{2}a_n$ 의 일반항을 구하시오.`, steps: [R`(1) $a_n = 8 - 3n$`, R`(2) $a_n = 4 \cdot (\frac{1}{2})^{n-1} = 2^{3 - n}$`], a: R`$8 - 3n$, $2^{3-n}$` },
      { lv: 2, t: '계차', q: R`$a_1 = 1$, $a_{n+1} = a_n + 2n + 1$일 때 $a_n$을 구하시오.`, steps: [R`$a_n = 1 + \sum_{k=1}^{n-1}(2k + 1) = 1 + (n-1)n + (n-1) = n^2$`], a: R`$a_n = n^2$` },
      { lv: 2, t: '곱', q: R`$a_1 = 3$, $a_{n+1} = \dfrac{n+2}{n}a_n$일 때 $a_{10}$의 값은?`, steps: [R`$a_n = 3 \cdot \frac{3}{1} \cdot \frac{4}{2} \cdot \frac{5}{3} \cdots \frac{n+1}{n-1} = 3 \cdot \frac{n(n+1)}{2}$`, R`$a_{10} = 165$`], a: R`165` },
      { lv: 2, t: 'pa_n + q', q: R`$a_1 = 1$, $a_{n+1} = 2a_n + 3$일 때 일반항을 구하시오.`, steps: [R`$\alpha = 2\alpha + 3$ → $\alpha = -3$. $a_{n+1} + 3 = 2(a_n + 3)$`, R`$a_n + 3 = 4 \cdot 2^{n-1}$ → $a_n = 2^{n+1} - 3$`], a: R`$a_n = 2^{n+1} - 3$` },
      { lv: 2, t: '주기', q: R`$a_1 = 3$, $a_{n+1} = \dfrac{a_n - 1}{a_n + 1}$일 때 $a_{50}$의 값은?`, steps: [R`$a_2 = \frac{1}{2}$, $a_3 = -\frac{1}{3}$, $a_4 = -2$, $a_5 = 3$ → 주기 4`, R`$50 = 4 \cdot 12 + 2$ → $a_{50} = a_2 = \frac{1}{2}$`], a: R`$\frac{1}{2}$` },
      { lv: 3, t: '활용', q: R`어떤 저수지의 물이 매년 20% 증발하고 연말에 40만 톤이 보충된다. 처음 물의 양이 100만 톤일 때 $n$년 후의 물의 양 $a_n$(만 톤)의 일반항은?`, steps: [R`$a_{n+1} = 0.8a_n + 40$, $a_0 = 100$. $\alpha = 200$`, R`$a_n - 200 = (100 - 200)(0.8)^n$ → $a_n = 200 - 100(0.8)^n$`], a: R`$a_n = 200 - 100 \cdot 0.8^n$` },
      { lv: 3, t: '귀납법', q: R`$n \ge 2$인 모든 자연수 $n$에 대해 $1 + \dfrac{1}{2^2} + \cdots + \dfrac{1}{n^2} < 2 - \dfrac{1}{n}$이 성립함을 수학적 귀납법으로 증명하시오.`, steps: [R`(i) $n = 2$: $1 + \frac{1}{4} = \frac{5}{4} < \frac{3}{2}$ ✓`, R`(ii) $n = k$ 성립 가정. 양변에 $\frac{1}{(k+1)^2}$ 더하면 좌변 $< 2 - \frac{1}{k} + \frac{1}{(k+1)^2}$`, R`$2 - \frac{1}{k} + \frac{1}{(k+1)^2} < 2 - \frac{1}{k+1}$ ⇔ $\frac{1}{(k+1)^2} < \frac{1}{k} - \frac{1}{k+1} = \frac{1}{k(k+1)}$ ⇔ $k < k + 1$ ✓`], a: R`(증명 완료)` }
    ],
    mistakes: [R`$a_{n+1} = a_n + f(n)$에서 $\sum$을 $n$까지 더한다. $n - 1$까지.`, R`귀납법 (ii)에서 가정을 쓰지 않고 $n = k + 1$을 직접 증명한다. 가정을 반드시 사용.`, R`$n \ge 2$부터 성립하는 명제에서 (i)를 $n = 1$로 확인한다. 시작값에서.`],
    links: ['h3-sum', 'h2-prop', 'h5-seqlimit']
  });
})();
