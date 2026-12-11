/* 수학 수업판 — 연습 문제 생성기
   seed 하나로 같은 문제를 두 기기에서 똑같이 만든다. 답 판정만 하고 풀이 칸은 채점하지 않는다.
   gen(rng) → { q, type, ans, sol:[...], choices?, hint? } · check(type, ans, input) → true/false */
const PRACTICE = (function () {
  'use strict';
  function rngOf(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ri = (r, lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  const nz = (r, lo, hi) => { let v = 0; while (!v) v = ri(r, lo, hi); return v; };
  const isPrime = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const divisors = n => { const o = []; for (let d = 1; d <= n; d++) if (n % d === 0) o.push(d); return o; };
  const factorize = n => { const f = []; let m = n; for (let d = 2; d * d <= m; d++) while (m % d === 0) { f.push(d); m /= d; } if (m > 1) f.push(m); return f; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => a / gcd(a, b) * b;
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup = n => String(n).split('').map(c => SUP[+c]).join('');
  const powForm = fs => { const c = {}; fs.forEach(x => c[x] = (c[x] || 0) + 1); return Object.keys(c).map(Number).sort((a, b) => a - b).map(p => c[p] > 1 ? p + sup(c[p]) : String(p)).join(' × '); };
  const m = v => (v < 0 ? '−' + (-v) : String(v));            // 표시용 음수
  const p = v => (v < 0 ? '(' + m(v) + ')' : String(v));       // 괄호
  const ps = v => (v < 0 ? '(' + m(v) + ')' : '(+' + v + ')'); // 부호 괄호
  const lin = (a, b) => { let s = ''; if (a) s = (a === 1 ? '' : a === -1 ? '−' : m(a)) + 'x'; if (b) s += (s ? (b > 0 ? ' + ' : ' − ') + Math.abs(b) : m(b)); return s || '0'; };

  /* ── 입력 정리 ── */
  const norm = s => String(s == null ? '' : s).replace(/[−–—]/g, '-').replace(/[×✕*·]/g, 'x').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, t => '^' + t.split('').map(c => SUP.indexOf(c)).join('')).replace(/\s+/g, ' ').trim();
  const ints = s => (norm(s).match(/-?\d+/g) || []).map(Number);
  function parseFrac(s) { const t = norm(s).replace(/\s/g, ''); let mm = t.match(/^(-?)\((-?\d+)\/(\d+)\)$/) || t.match(/^(-?)(-?\d+)\/(-?\d+)$/); if (mm) { const sg = mm[1] ? -1 : 1; const a = +mm[2], b = +mm[3]; if (!b) return null; return [sg * a, b]; } mm = t.match(/^-?\d+$/); return mm ? [+t, 1] : null; }
  function parseLin(s) { // ax + b (정수 계수)
    let t = norm(s).replace(/\s/g, '').toLowerCase(); if (!t) return null; if (!/^[-+0-9x]+$/.test(t)) return null;
    let a = 0, b = 0; const terms = t.replace(/-/g, '+-').split('+').filter(Boolean);
    for (const k of terms) { if (k.includes('x')) { const c = k.replace('x', ''); if (k.split('x').length > 2) return null; a += c === '' ? 1 : c === '-' ? -1 : +c; } else { if (isNaN(+k)) return null; b += +k; } }
    return isNaN(a) || isNaN(b) ? null : [a, b];
  }
  function parseFactor(s) { // 2^2 x 3 x 5, 2 2 3 5, 2²×3×5
    const t = norm(s).toLowerCase().replace(/x/g, ' '); const out = [];
    for (const tok of t.split(/\s+/).filter(Boolean)) { const mm = tok.match(/^(\d+)(?:\^(\d+))?$/); if (!mm) return null; const e = mm[2] ? +mm[2] : 1; for (let i = 0; i < e; i++) out.push(+mm[1]); }
    return out.length ? out.sort((a, b) => a - b) : null;
  }
  function check(type, ans, input) {
    if (type === 'int') { const v = ints(input); return v.length === 1 && v[0] === ans && /^-?\s*\d+$/.test(norm(input)); }
    if (type === 'list') { const v = [...new Set(ints(input))].sort((a, b) => a - b); return v.join() === ans.slice().sort((a, b) => a - b).join() && ints(input).length === v.length; }
    if (type === 'pair') { const v = ints(input); return v.length === 2 && v[0] === ans[0] && v[1] === ans[1]; }
    if (type === 'frac') { const f = parseFrac(input); return !!f && f[0] * ans[1] === ans[0] * f[1]; }
    if (type === 'lin') { const f = parseLin(input); return !!f && f[0] === ans[0] && f[1] === ans[1]; }
    if (type === 'factor') { const f = parseFactor(input); return !!f && f.join() === ans.join(); }
    if (type === 'power') { const mm = norm(input).replace(/\s/g, '').match(/^(\d+)\^(\d+)$/); return !!mm && +mm[1] === ans[0] && +mm[2] === ans[1]; }
    if (type === 'choice') return String(input) === String(ans);
    return false;
  }
  const HINT = { int: '수 하나', list: '쉼표나 띄어쓰기로 모두 (예: 1, 2, 3)', pair: '두 수 (예: 3, −2)', frac: '분수는 a/b (예: −3/4), 정수도 됨', lin: '예: 3x − 2', factor: '예: 2^2×3×5 또는 2 2 3 5', power: '예: 3^4', choice: '' };

  /* ── 생성기 ── */
  const G = {
    prime_yn: { name: '소수일까?', lv: 1, gen(r) { const n = pick(r, [1, 2, 9, 15, 17, 21, 23, 27, 29, 31, 33, 37, 39, 41, 47, 49, 51, 53, 57, 59, 61, 67, 71, 77, 79, 83, 87, 89, 91, 97]); const a = n === 1 ? '둘 다 아님' : isPrime(n) ? '소수' : '합성수'; const f = factorize(n); return { q: `${n}은(는) 소수인가, 합성수인가?`, type: 'choice', choices: ['소수', '합성수', '둘 다 아님'], ans: a, sol: n === 1 ? ['1의 약수는 1 하나뿐 → 소수도 합성수도 아니다.'] : isPrime(n) ? [`작은 소수(${[2, 3, 5, 7].filter(q => q * q <= n).join(', ')})로 차례로 나눠 봐도 나누어떨어지지 않는다 (그다음 소수는 제곱하면 ${n}보다 커서 안 봐도 된다) → 약수가 1과 ${n}뿐 → 소수.`] : [`${n} = ${f[0]} × ${n / f[0]} → 1과 ${n} 말고도 약수가 있다 → 합성수.`] }; } },
    divisors_list: { name: '약수 모두 쓰기', lv: 1, gen(r) { const n = pick(r, [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50]); const d = divisors(n); const pairs = d.filter(x => x * x <= n).map(x => `${x}×${n / x}`); return { q: `${n}의 약수를 모두 쓰시오.`, type: 'list', ans: d, sol: [`곱해서 ${n}이 되는 쌍을 작은 수부터: ${pairs.join(', ')}`, `약수: ${d.join(', ')} (${d.length}개)`] }; } },
    divisor_pairs: { name: '직사각형 몇 가지', lv: 1, gen(r) { const n = pick(r, [6, 8, 10, 12, 13, 16, 17, 18, 20, 24, 29, 30, 36]); const d = divisors(n); const k = Math.ceil(d.length / 2); return { q: `타일 ${n}개를 빈틈없이 직사각형으로 늘어놓는 방법은 몇 가지인가? (가로·세로를 바꾼 것은 같은 것으로 센다)`, type: 'int', ans: k, sol: [`${n}의 약수 쌍: ${d.filter(x => x * x <= n).map(x => `${x}×${n / x}`).join(', ')}`, `${k}가지${k === 1 ? ' — 한 줄로만 놓인다 → ' + n + '은 소수' : ''}`] }; } },
    power_value: { name: '거듭제곱 값', lv: 1, gen(r) { const b = ri(r, 2, 5), e = b === 2 ? ri(r, 2, 6) : ri(r, 2, b === 5 ? 3 : 4); const v = b ** e; return { q: `${b}${sup(e)} 의 값을 구하시오.`, type: 'int', ans: v, sol: [`${b}${sup(e)} = ${Array(e).fill(b).join(' × ')} = ${v}`, `지수 ${e}는 ${b}를 곱한 횟수 (${b}×${e} 가 아니다)`] }; } },
    power_write: { name: '거듭제곱으로 쓰기', lv: 1, gen(r) { const b = ri(r, 2, 7), e = ri(r, 3, 5); return { q: `${Array(e).fill(b).join(' × ')} 을(를) 거듭제곱으로 나타내시오.`, type: 'power', ans: [b, e], sol: [`${b}를 ${e}번 곱했다 → 밑 ${b}, 지수 ${e} → ${b}${sup(e)}`] }; } },
    factorize: { name: '소인수분해', lv: 2, gen(r) { const n = pick(r, [24, 36, 45, 48, 60, 72, 84, 90, 96, 100, 108, 120, 126, 135, 144, 150, 168, 180, 196, 200, 210, 225, 252, 270, 300, 360]); const f = factorize(n); const steps = []; let k = n; for (const q of f) { steps.push(`${k} ÷ ${q} = ${k / q}`); k /= q; } return { q: `${n}을(를) 소인수분해하시오.`, type: 'factor', ans: f, sol: [steps.join(', '), `${n} = ${powForm(f)}`] }; } },
    divisor_count: { name: '약수의 개수', lv: 2, gen(r) { const a = ri(r, 1, 3), b = ri(r, 1, 2), c = ri(r, 0, 1); const n = 2 ** a * 3 ** b * 5 ** c; const f = factorize(n); const cnt = (a + 1) * (b + 1) * (c + 1); return { q: `${n} = ${powForm(f)} 의 약수는 몇 개인가?`, type: 'int', ans: cnt, sol: [`2를 0~${a}번, 3을 0~${b}번${c ? ', 5를 0~1번' : ''} 고른다`, `(${a}+1)×(${b}+1)${c ? '×(1+1)' : ''} = ${cnt}`] }; } },
    gcd: { name: '최대공약수', lv: 2, gen(r) { const g = pick(r, [2, 3, 4, 6, 12, 5, 8]); let x = ri(r, 2, 9), y = ri(r, 2, 9); while (gcd(x, y) !== 1 || x === y) { x = ri(r, 2, 9); y = ri(r, 2, 9); } const a = g * x, b = g * y; return { q: `${a}와(과) ${b}의 최대공약수를 구하시오.`, type: 'int', ans: g, sol: [`${a} = ${powForm(factorize(a))}, ${b} = ${powForm(factorize(b))}`, `공통 소인수, 지수는 작은 쪽 → ${g}`] }; } },
    lcm: { name: '최소공배수', lv: 2, gen(r) { const g = pick(r, [2, 3, 4, 6, 5]); let x = ri(r, 2, 7), y = ri(r, 2, 7); while (gcd(x, y) !== 1 || x === y) { x = ri(r, 2, 7); y = ri(r, 2, 7); } const a = g * x, b = g * y, l = lcm(a, b); return { q: `${a}와(과) ${b}의 최소공배수를 구하시오.`, type: 'int', ans: l, sol: [`${a} = ${powForm(factorize(a))}, ${b} = ${powForm(factorize(b))}`, `나온 소인수 전부, 지수는 큰 쪽 → ${l}`, `(두 수를 그냥 곱한 ${a * b}은 공배수이지만 가장 작지는 않다)`] }; } },
    coprime_yn: { name: '서로소일까?', lv: 2, gen(r) { const a = ri(r, 4, 30), b = ri(r, 4, 30); const g = gcd(a, b); return { q: `${a}와(과) ${b}는 서로소인가?`, type: 'choice', choices: ['서로소다', '서로소가 아니다'], ans: g === 1 ? '서로소다' : '서로소가 아니다', sol: [`최대공약수 = ${g}${g === 1 ? ' → 서로소' : ' → 1이 아니므로 서로소가 아니다'}`] }; } },
    meet_again: { name: '언제 다시 만날까', lv: 3, gen(r) { const a = pick(r, [4, 6, 8, 9, 10, 12, 15]); let b = pick(r, [6, 8, 9, 10, 12, 14, 15, 18]); if (a === b) b += 2; const l = lcm(a, b); const what = pick(r, [['버스 A', '버스 B', '분'], ['배 A', '배 B', '일'], ['종 A', '종 B', '초']]); return { q: `${what[0]}는 ${a}${what[2]}마다, ${what[1]}는 ${b}${what[2]}마다 출발한다. 지금 함께 출발했다면, 다음에 함께 출발하는 것은 몇 ${what[2]} 뒤인가?`, type: 'int', ans: l, sol: [`함께 출발하는 때는 ${a}의 배수이면서 ${b}의 배수 → 공배수`, `가장 처음 = 최소공배수 ${l}`] }; } },
    share_equally: { name: '똑같이 나누기', lv: 3, gen(r) { const g = pick(r, [4, 6, 8, 9, 12]); let x = ri(r, 2, 7), y = ri(r, 2, 7); while (gcd(x, y) !== 1 || x === y) { x = ri(r, 2, 7); y = ri(r, 2, 7); } return { q: `사과 ${g * x}개와 귤 ${g * y}개를 남김없이 최대한 많은 학생에게 똑같이 나누어 주려고 한다. 학생은 몇 명인가?`, type: 'int', ans: g, sol: [`학생 수는 ${g * x}와 ${g * y}를 모두 나누어떨어지게 하는 수 → 공약수`, `가장 많이 → 최대공약수 ${g}`] }; } },
    compare: { name: '대소 비교', lv: 1, gen(r) { let a = ri(r, -12, 9), b = ri(r, -12, 9); if (a === b) b = a - 3; if (r() < 0.5) { a = -Math.abs(a) || -4; b = -Math.abs(b) || -2; if (a === b) b = a + 2; } return { q: `□ 안에 알맞은 부등호는?   ${m(a)}  □  ${m(b)}`, type: 'choice', choices: ['<', '>'], ans: a < b ? '<' : '>', sol: [`수직선에서 ${a < b ? m(a) + '이(가) 더 왼쪽(아래)' : m(b) + '이(가) 더 왼쪽(아래)'}`, a < 0 && b < 0 ? '음수끼리는 절댓값이 클수록 작다' : '음수 < 0 < 양수'] }; } },
    abs_value: { name: '절댓값', lv: 1, gen(r) { const a = ri(r, -20, 20); return { q: `|${m(a)}| 의 값을 구하시오.`, type: 'int', ans: Math.abs(a), sol: [`0에서 ${m(a)}까지의 거리 → ${Math.abs(a)}`] }; } },
    abs_solutions: { name: '절댓값이 k인 수', lv: 2, gen(r) { const k = ri(r, 0, 9); return { q: `절댓값이 ${k}인 수를 모두 쓰시오.`, type: 'list', ans: k ? [k, -k] : [0], sol: [k ? `0에서 거리가 ${k}인 점은 양쪽에 하나씩: ${k}, ${m(-k)}` : '거리가 0인 수는 0 하나뿐'] }; } },
    ints_between: { name: '사이의 정수', lv: 2, gen(r) { const a = ri(r, -6, -1), b = ri(r, 1, 4); const o = []; for (let k = a + 1; k < b; k++) o.push(k); return { q: `${m(a)}보다 크고 ${b}보다 작은 정수를 모두 쓰시오.`, type: 'list', ans: o, sol: [`${m(a)}과 ${b}는 들어가지 않는다 (「크고」「작은」)`, o.map(m).join(', ')] }; } },
    int_add: { name: '정수 덧셈', lv: 1, gen(r) { const a = nz(r, -9, 9), b = nz(r, -9, 9); const s = a + b; return { q: `${ps(a)} + ${ps(b)} 를 계산하시오.`, type: 'int', ans: s, sol: [Math.sign(a) === Math.sign(b) ? `부호가 같다 → 절댓값을 더하고 공통 부호: ${s}` : `부호가 다르다 → 절댓값의 차 ${Math.abs(Math.abs(a) - Math.abs(b))}, 절댓값이 큰 쪽 부호 → ${m(s)}`] }; } },
    int_sub: { name: '정수 뺄셈', lv: 2, gen(r) { const a = nz(r, -9, 9), b = nz(r, -9, 9); const s = a - b; return { q: `${ps(a)} − ${ps(b)} 를 계산하시오.`, type: 'int', ans: s, sol: [`빼는 수의 부호를 바꿔 더한다: ${ps(a)} + ${ps(-b)}`, `= ${m(s)}`] }; } },
    temp_diff: { name: '기온 차', lv: 2, gen(r) { const lo = ri(r, -15, -1), hi = ri(r, -3, 12); const [x, y] = lo < hi ? [lo, hi] : [hi - 8, hi]; return { q: `아침 기온이 ${m(x)}℃, 낮 기온이 ${m(y)}℃였다. 낮 기온은 아침보다 몇 ℃ 높은가?`, type: 'int', ans: y - x, sol: [`(낮) − (아침) = ${ps(y)} − ${ps(x)} = ${y - x}`, '수직선에서 칸을 세어도 같다'] }; } },
    int_mul: { name: '정수 곱셈', lv: 1, gen(r) { const k = r() < 0.4 ? 3 : 2; const xs = Array.from({ length: k }, () => nz(r, -6, 6)); const v = xs.reduce((a, b) => a * b, 1); const neg = xs.filter(x => x < 0).length; return { q: `${xs.map(ps).join(' × ')} 를 계산하시오.`, type: 'int', ans: v, sol: [`음수 ${neg}개 → ${neg % 2 ? '−' : '+'}`, `절댓값끼리 곱해서 ${Math.abs(v)} → ${m(v)}`] }; } },
    int_div: { name: '정수 나눗셈', lv: 1, gen(r) { const q = nz(r, -9, 9), b = nz(r, -6, 6); const a = q * b; return { q: `${ps(a)} ÷ ${ps(b)} 를 계산하시오.`, type: 'int', ans: q, sol: [`부호: ${a < 0 === b < 0 ? '두 수의 부호가 같다 → 답은 +' : '두 수의 부호가 다르다 → 답은 −'}`, `${Math.abs(a)} ÷ ${Math.abs(b)} = ${Math.abs(q)} → ${m(q)}`] }; } },
    frac_mul: { name: '유리수 곱셈', lv: 2, gen(r) { const a = nz(r, -5, 5), b = ri(r, 2, 6), c = nz(r, -5, 5), d = ri(r, 2, 6); const N = a * c, D = b * d, g = gcd(N, D); const fs = (x, y) => x < 0 ? `(−${-x}/${y})` : `(+${x}/${y})`; return { q: `${fs(a, b)} × ${fs(c, d)} 를 계산하시오. (기약분수로)`, type: 'frac', ans: [N / g, D / g], sol: [`부호: ${(a < 0) !== (c < 0) ? '−' : '+'}`, `${Math.abs(a)}×${Math.abs(c)} / ${b}×${d} = ${Math.abs(N)}/${D} → 약분 ${N / g < 0 ? '−' : ''}${Math.abs(N / g)}${D / g === 1 ? '' : '/' + D / g}`] }; } },
    order_ops: { name: '혼합 계산', lv: 2, gen(r) { const a = nz(r, -6, 6), b = nz(r, -4, 4), c = nz(r, 2, 4), d = nz(r, -5, 5); const v = a + b * c - d; return { q: `${m(a)} + ${ps(b)} × ${c} − ${ps(d)} 를 계산하시오.`, type: 'int', ans: v, sol: [`곱셈 먼저: ${ps(b)} × ${c} = ${m(b * c)}`, `${m(a)} + ${p(b * c)} − ${ps(d)} = ${m(a + b * c)} − ${ps(d)} = ${m(v)}`] }; } },
    power_sign: { name: '−3² 과 (−3)²', lv: 2, gen(r) { const a = ri(r, 2, 5), e = ri(r, 2, 3); const paren = r() < 0.5; const v = paren ? (-a) ** e : -(a ** e); return { q: `${paren ? `(−${a})${sup(e)}` : `−${a}${sup(e)}`} 의 값을 구하시오.`, type: 'int', ans: v, sol: [paren ? `괄호 안 −${a}를 ${e}번 곱한다 → ${m(v)}` : `지수는 ${a}에만 붙는다: −(${a}${sup(e)}) = ${m(v)}`] }; } },
    subst: { name: '식의 값', lv: 1, gen(r) { const a = nz(r, -5, 5), b = ri(r, -9, 9), x = nz(r, -4, 4); return { q: `x = ${m(x)} 일 때, ${lin(a, b)} 의 값을 구하시오.`, type: 'int', ans: a * x + b, sol: [`x 자리에 ${p(x)}를 넣는다: ${a}×${p(x)} ${b < 0 ? '− ' + (-b) : '+ ' + b}`, `= ${m(a * x + b)}`] }; } },
    subst_sq: { name: '음수 대입 (제곱)', lv: 2, gen(r) { const k = nz(r, 1, 3), x = nz(r, -4, -1), b = ri(r, -5, 5); const v = k * x * x + b; return { q: `x = ${m(x)} 일 때, ${k === 1 ? '' : k}x² ${b < 0 ? '− ' + (-b) : '+ ' + b} 의 값을 구하시오.`, type: 'int', ans: v, sol: [`괄호에 넣는다: ${k === 1 ? '' : k + '×'}(${m(x)})² = ${k * x * x}`, `${k * x * x} ${b < 0 ? '− ' + (-b) : '+ ' + b} = ${m(v)}`, '괄호 없이 −' + (-x) + '² 으로 쓰면 틀린다'] }; } },
    simplify: { name: '동류항 정리', lv: 1, gen(r) { const a = nz(r, -6, 6), b = ri(r, -9, 9), c = nz(r, -6, 6), d = ri(r, -9, 9); return { q: `(${lin(a, b)}) + (${lin(c, d)}) 를 간단히 하시오.`, type: 'lin', ans: [a + c, b + d], sol: [`x 끼리: ${m(a)} + ${p(c)} = ${m(a + c)}`, `수끼리: ${m(b)} + ${p(d)} = ${m(b + d)}`, `→ ${lin(a + c, b + d)}`] }; } },
    distribute: { name: '괄호 풀기', lv: 2, gen(r) { const k = nz(r, -4, 4), a = nz(r, -3, 3), b = nz(r, -5, 5), c = nz(r, -3, 3), d = ri(r, -6, 6); const A = k * a + c, B = k * b + d; return { q: `${k === -1 ? '−' : m(k)}(${lin(a, b)}) + ${c < 0 ? '(' + lin(c, d) + ')' : lin(c, d)} 를 간단히 하시오.`, type: 'lin', ans: [A, B], sol: [`괄호 앞의 수를 안의 각 항에 곱한다: ${lin(k * a, k * b)}${k < 0 ? '  (괄호 앞이 음수 → 안의 부호가 모두 바뀐다)' : ''}`, `동류항끼리: ${lin(A, B)}`] }; } },
    quadrant: { name: '사분면', lv: 1, gen(r) { let a = ri(r, -6, 6), b = ri(r, -6, 6); if (r() < 0.15) a = 0; const ans = (!a || !b) ? '어느 사분면에도 속하지 않음' : `제${a > 0 ? (b > 0 ? 1 : 4) : (b > 0 ? 2 : 3)}사분면`; return { q: `점 (${m(a)}, ${m(b)}) 은 어디에 있는가?`, type: 'choice', choices: ['제1사분면', '제2사분면', '제3사분면', '제4사분면', '어느 사분면에도 속하지 않음'], ans, sol: [(!a || !b) ? '좌표 하나가 0 → 축 위의 점' : `x ${a > 0 ? '+' : '−'}, y ${b > 0 ? '+' : '−'} → ${ans}`] }; } },
    sym_point: { name: '대칭인 점', lv: 2, gen(r) { const a = nz(r, -6, 6), b = nz(r, -6, 6); const k = pick(r, ['x축', 'y축', '원점']); const ans = k === 'x축' ? [a, -b] : k === 'y축' ? [-a, b] : [-a, -b]; return { q: `점 (${m(a)}, ${m(b)}) 와 ${k}에 대하여 대칭인 점의 좌표는?`, type: 'pair', ans, sol: [k === 'x축' ? 'x축에 거울 → 위아래가 바뀐다 → y 부호만 바뀜' : k === 'y축' ? 'y축에 거울 → 좌우가 바뀐다 → x 부호만 바뀜' : '원점 대칭 → 둘 다 바뀜', `(${m(ans[0])}, ${m(ans[1])})`] }; } },
    prop_table: { name: '정비례 표', lv: 1, gen(r) { const k = nz(r, -4, 5), x = nz(r, -6, 6); return { q: `y = ${k === 1 ? '' : k === -1 ? '−' : m(k)}x 에서 x = ${m(x)} 일 때 y 의 값은?`, type: 'int', ans: k * x, sol: [`${m(k)} × ${p(x)} = ${m(k * x)}`] }; } },
    prop_yn: { name: '정비례일까?', lv: 2, gen(r) { const k = nz(r, 1, 4), b = r() < 0.5 ? 0 : nz(r, 1, 3); const xs = [1, 2, 3, 4]; return { q: `x: ${xs.join(', ')} 일 때 y: ${xs.map(x => k * x + b).join(', ')} 이다. y 는 x 에 정비례하는가?`, type: 'choice', choices: ['정비례한다', '정비례하지 않는다'], ans: b ? '정비례하지 않는다' : '정비례한다', sol: [`y ÷ x: ${xs.map(x => +((k * x + b) / x).toFixed(2)).join(', ')}`, b ? '일정하지 않다 → 정비례가 아니다' : `늘 ${k} → 정비례 (y = ${k}x)`] }; } }
  };
  function make(genKey, seed) { const g = G[genKey]; if (!g) return null; const item = g.gen(rngOf(seed)); item.key = genKey; item.name = g.name; item.lv = g.lv; item.hint = HINT[item.type]; return item; }
  return { G, make, check, rngOf, _t: { parseLin, parseFrac, parseFactor, gcd, lcm, factorize, isPrime } };
})();
if (typeof module !== 'undefined') module.exports = PRACTICE;
