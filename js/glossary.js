/* 수학 3D 튜터 — 영문 약어·기호 용어집. 본문의 GCD, SSS, sin … 을 찾아 밑줄을 긋고 누르면(또는 올리면) 뜻이 뜬다. */
const GLOSSARY = (function () {
  'use strict';
  const TERMS = {
    GCD: { en: 'Greatest Common Divisor', ko: '최대공약수', d: '두 수의 공통인 약수 중 가장 큰 수. 소인수분해에서 공통 소인수를 작은 지수로 곱한다. 예: 12와 18의 GCD = 6.' },
    LCM: { en: 'Least Common Multiple', ko: '최소공배수', d: '두 수의 공통인 배수 중 가장 작은 수. 나온 소인수를 모두 큰 지수로 곱한다. 예: 12와 18의 LCM = 36.' },
    SSS: { en: 'Side–Side–Side', ko: '세 변', d: '세 변의 길이가 각각 같으면 합동, 세 변의 길이의 비가 같으면 닮음.' },
    SAS: { en: 'Side–Angle–Side', ko: '두 변과 끼인각', d: '두 변의 길이(또는 비)와 그 사이에 끼인 각이 같다. 끼인각이 아니면 성립하지 않는다.' },
    ASA: { en: 'Angle–Side–Angle', ko: '한 변과 양 끝 각', d: '한 변의 길이와 그 변의 양 끝에 있는 두 각이 같으면 합동.' },
    AAA: { en: 'Angle–Angle–Angle', ko: '세 각', d: '세 각이 모두 같아도 크기가 다를 수 있어 합동이 아니라 닮음이다.' },
    AA: { en: 'Angle–Angle', ko: '두 각', d: '두 쌍의 대응각이 같으면 닮음. 세 번째 각은 자동으로 같아진다(내각의 합 180°).' },
    SSA: { en: 'Side–Side–Angle', ko: '두 변과 끼인각이 아닌 각', d: '삼각형이 두 개 그려지거나 안 그려질 수 있어 합동 조건이 아니다.' },
    RHA: { en: 'Right angle–Hypotenuse–Angle', ko: '직각·빗변·예각', d: '직각삼각형에서 빗변의 길이와 한 예각이 같으면 합동. 사실상 ASA.' },
    RHS: { en: 'Right angle–Hypotenuse–Side', ko: '직각·빗변·한 변', d: '직각삼각형에서 빗변과 다른 한 변이 같으면 합동. 피타고라스로 나머지 변도 같아지므로 SSS.' },
    sin: { en: 'sine (사인)', ko: '높이 ÷ 빗변', d: '직각삼각형에서 기준각의 맞은편 변(높이)을 빗변으로 나눈 값. 단위원에서는 점의 y좌표. sin 30° = 1/2.' },
    cos: { en: 'cosine (코사인)', ko: '밑변 ÷ 빗변', d: '기준각에 붙은 변(밑변)을 빗변으로 나눈 값. 단위원에서는 점의 x좌표. cos 60° = 1/2.' },
    tan: { en: 'tangent (탄젠트)', ko: '높이 ÷ 밑변', d: '높이를 밑변으로 나눈 값 = sin ÷ cos. 직선의 기울기와 같은 뜻. tan 45° = 1.' },
    log: { en: 'logarithm (로그)', ko: '몇 제곱?', d: 'log_a N은 "a를 몇 제곱해야 N이 되는가". log₂ 8 = 3. 곱셈을 덧셈으로 바꾸기 위해 발명됐다.' },
    ln: { en: 'natural logarithm (자연로그)', ko: '밑이 e인 로그', d: '밑이 e ≈ 2.718인 로그. 미적분에서 가장 자연스러운 로그.' },
    rad: { en: 'radian (라디안)', ko: '호도법 단위', d: '반지름과 길이가 같은 호에 대한 중심각이 1 rad. 180° = π rad ≈ 3.14 rad, 1 rad ≈ 57.3°.' },
    GPS: { en: 'Global Positioning System', ko: '위성 위치 측정', d: '여러 위성까지의 거리로 현재 위치를 계산하는 장치. 원리는 삼각측량(삼각비·거리 공식)이다.' },
    LOGO: { en: 'LOGO (프로그래밍 언어)', ko: '거북이 그림 언어', d: '"앞으로 10, 오른쪽으로 60°" 같은 명령으로 거북이를 움직여 도형을 그리는 교육용 프로그래밍 언어. 다각형의 외각을 그대로 쓴다.' },
    HUD: { en: 'Head-Up Display', ko: '화면 위 정보 상자', d: '이 앱에서는 3D·그래프 화면 왼쪽 위에 겹쳐 뜨는 수치 상자(꼭짓점 수, 넓이, 각도 등)를 가리킨다.' },
    D: null,
    'π': { en: 'pi (파이)', ko: '원주율', d: '원의 둘레 ÷ 지름 = 3.14159… 어떤 원이든 같다. 분수로 쓸 수 없는 무리수.' },
    'Σ': { en: 'sigma (시그마)', ko: '합 기호', d: '여러 항을 더하라는 기호. Σ k (k = 1부터 n까지) = 1 + 2 + … + n.' },
    vinculum: { en: 'vinculum', ko: '가로선', d: '근호 √ 위에 긋는 가로선. 어디까지가 근호 안인지 묶어 준다.' },
    TeX: { en: 'TeX (텍)', ko: '수식 표기법', d: '수식을 글자로 적는 규칙. 이 앱과 AI 튜터가 수식을 그릴 때 쓴다. 예: \\frac{1}{3}\\pi r^2 h' }
  };
  delete TERMS.D;
  const keys = Object.keys(TERMS).sort((a, b) => b.length - a.length);
  const SRC = '(?<![A-Za-z\\\\])(' + keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![A-Za-z])';
  const RE = new RegExp(SRC, 'g'), RE1 = new RegExp(SRC);
  const SKIP = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE', 'TEXTAREA', 'BUTTON', 'MJX-CONTAINER', 'SELECT', 'OPTION', 'INPUT']);

  function annotate(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        let p = n.parentNode;
        while (p && p !== root) { if (SKIP.has(p.nodeName) || (p.classList && (p.classList.contains('term') || p.classList.contains('viz-link') || p.classList.contains('term-pop')))) return NodeFilter.FILTER_REJECT; p = p.parentNode; }
        return RE1.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const nodes = []; let n; while ((n = walker.nextNode())) nodes.push(n);
    for (const t of nodes) {
      // TeX 구간($...$) 안은 건드리지 않는다 — 조각으로 나눠 홀수 조각(수식)은 그대로
      const parts = t.nodeValue.split(/(\$\$[\s\S]*?\$\$|\$[^$\n]*\$)/);
      const frag = document.createDocumentFragment();
      parts.forEach((part, i) => {
        if (i % 2 === 1 || !RE1.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        let last = 0; RE.lastIndex = 0; let m;
        while ((m = RE.exec(part))) {
          if (m.index > last) frag.appendChild(document.createTextNode(part.slice(last, m.index)));
          const s = document.createElement('span'); s.className = 'term'; s.dataset.term = m[1]; s.textContent = m[1]; s.tabIndex = 0; s.setAttribute('role', 'button');
          frag.appendChild(s); last = m.index + m[0].length;
        }
        if (last < part.length) frag.appendChild(document.createTextNode(part.slice(last)));
      });
      t.parentNode.replaceChild(frag, t);
    }
  }

  let pop, title, body, current = null, hoverTimer = null;
  function show(el) {
    const t = TERMS[el.dataset.term]; if (!t) return;
    if (current) current.classList.remove('on'); current = el; el.classList.add('on');
    title.textContent = el.dataset.term + (t.ko ? ' · ' + t.ko : '');
    body.innerHTML = `<div class="en">${t.en}</div>${t.d}`;
    pop.hidden = false; place(el);
  }
  function place(el) {
    const r = el.getBoundingClientRect(); const pw = pop.offsetWidth, ph = pop.offsetHeight;
    let x = Math.min(window.innerWidth - pw - 8, Math.max(8, r.left)); let y = r.bottom + 6;
    if (y + ph > window.innerHeight - 8) y = r.top - ph - 6;
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function hide() { pop.hidden = true; if (current) current.classList.remove('on'); current = null; }
  function init() {
    pop = document.getElementById('term-pop'); title = document.getElementById('term-pop-title'); body = document.getElementById('term-pop-body');
    document.getElementById('term-pop-close').addEventListener('click', hide);
    document.addEventListener('click', e => {
      const el = e.target.closest && e.target.closest('.term');
      if (el) { e.preventDefault(); current === el && !pop.hidden ? hide() : show(el); return; }
      if (!e.target.closest || !e.target.closest('.term-pop')) hide();
    });
    document.addEventListener('mouseover', e => {
      const el = e.target.closest && e.target.closest('.term'); if (!el || !window.matchMedia('(hover: hover)').matches) return;
      clearTimeout(hoverTimer); hoverTimer = setTimeout(() => show(el), 250);
    });
    document.addEventListener('mouseout', e => { if (e.target.closest && e.target.closest('.term')) clearTimeout(hoverTimer); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); if (e.key === 'Enter' && document.activeElement && document.activeElement.classList.contains('term')) show(document.activeElement); });
    // 스크롤하면 팝업이 용어를 따라가고, 용어가 화면 밖으로 나가면 닫는다
    const follow = () => { if (pop.hidden || !current) return; const r = current.getBoundingClientRect(); const stage = document.getElementById('stage'); const top = (stage && current.closest('#lesson')) ? stage.getBoundingClientRect().bottom : 0; if (r.bottom < top || r.top > window.innerHeight) { hide(); return; } place(current); };
    document.getElementById('main').addEventListener('scroll', follow, { passive: true });
    const log = document.getElementById('tutor-log'); if (log) log.addEventListener('scroll', follow, { passive: true });
    window.addEventListener('resize', follow);
  }
  return { init, annotate, TERMS };
})();
