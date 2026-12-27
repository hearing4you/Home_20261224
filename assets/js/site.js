(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
root.classList.add(mobile ? 'mobile' : 'pc');

// 전화: 모바일에서만 연결, PC에서는 번호만 표시
if (!mobile) $$('[data-tel]').forEach(a => { a.removeAttribute('href'); a.dataset.tip = '전화번호 (휴대폰에서 누르면 연결됩니다)'; });

// 툴팁
const tip = document.body.appendChild(Object.assign(document.createElement('div'), {className: 'tip', id: 'tip'})); tip.setAttribute('role', 'tooltip');
let tipFor, tt;
const showTip = el => { clearTimeout(tt); if (el.closest('.di')) return;   // 서브메뉴에 설명이 함께 보임
  tipFor?.removeAttribute('aria-describedby'); tipFor = el; tip.textContent = el.dataset.tip; el.setAttribute('aria-describedby', 'tip');
  (el.closest('dialog[open]') || document.body).append(tip);
  const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; let x, y;
  if (el.closest('.dock')) { x = r.left - w - 16; y = r.top + (r.height - h) / 2; }
  else if (el.closest('.has-sub ul')) { x = r.right + 12; y = r.top + (r.height - h) / 2; if (x + w > innerWidth - 8) x = r.left - w - 12; }
  else if (el.closest('.gnb')) { x = r.left + (r.width - w) / 2; y = r.top - 4; }
  else { x = r.left + Math.min(r.width, 420) / 2 - w / 2; y = r.top - h - 9; if (y < 86) y = Math.min(r.bottom + 9, innerHeight - h - 8); }
  tip.style.left = Math.max(8, Math.min(x, innerWidth - w - 8)) + 'px'; tip.style.top = Math.max(4, y) + 'px'; tip.classList.add('show'); };
const hideTip = () => { clearTimeout(tt); tip.classList.remove('show'); tipFor?.removeAttribute('aria-describedby'); tipFor = null; };
if (!mobile) {
  document.addEventListener('pointerover', e => { const el = e.target.closest('[data-tip]'); if (el === tipFor) return; hideTip(); if (el) tt = setTimeout(showTip, 220, el); });
  document.addEventListener('focusin', e => { const el = e.target.closest('[data-tip]'); el && el.matches(':focus-visible') ? showTip(el) : hideTip(); });
  addEventListener('scroll', hideTip, {passive: true}); addEventListener('keydown', e => e.key === 'Escape' && hideTip());
  document.addEventListener('pointerdown', hideTip);
}

// 사이드 메뉴의 서브메뉴: 누르면 옆으로 밀려 나온다
const subs = $$('.dock [data-sub]'), setSub = (b, on) => { b.setAttribute('aria-expanded', on); b.parentElement.classList.toggle('open', on); };
subs.forEach(b => b.onclick = () => { const on = b.getAttribute('aria-expanded') !== 'true'; subs.forEach(x => setSub(x, x === b && on)); });
document.addEventListener('pointerdown', e => { if (!e.target.closest('.di')) subs.forEach(b => setSub(b, false)); });
document.addEventListener('focusin', e => subs.forEach(b => b.parentElement.contains(e.target) || setSub(b, false)));
addEventListener('keydown', e => { if (e.key === 'Escape') subs.forEach(b => { if (b.getAttribute('aria-expanded') === 'true') { if (b.parentElement.contains(document.activeElement)) b.focus(); setSub(b, false); } }); });
// 상단 메뉴: 터치 화면에서는 한 번 누르면 서브메뉴가 펼쳐지고, 한 번 더 누르면 이동한다. Esc로 닫는다
const tops = $$('.gnb .has-sub'); let touch = false;
tops.forEach(li => {
  const a = li.firstElementChild; a.addEventListener('pointerdown', e => { touch = e.pointerType !== 'mouse'; });
  a.addEventListener('click', e => { if (touch && !li.classList.contains('open')) { e.preventDefault(); tops.forEach(x => { x.classList.toggle('open', x === li); x.classList.remove('shut'); }); } touch = false; });
  li.addEventListener('pointerenter', () => li.classList.remove('shut'));
  li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) li.classList.remove('shut'); });
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.has-sub')) tops.forEach(x => x.classList.remove('open')); });
addEventListener('keydown', e => { if (e.key === 'Escape') tops.forEach(x => { if (x.matches(':hover,:focus-within,.open')) { x.classList.remove('open'); x.classList.add('shut'); if (x.contains(document.activeElement)) x.firstElementChild.focus(); } }); });
$$('.drawer [data-sub]').forEach(b => b.onclick = () => b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'));

// 창 열고 닫기
$$('[data-open-menu]').forEach(b => b.onclick = () => $('#drawer').showModal());
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));
$$('[data-talk-pending]').forEach(a => a.onclick = e => { e.preventDefault(); $('#talkbox').showModal(); });

// 리플: 누른 자리에서 물결이 퍼짐
document.addEventListener('pointerdown', e => {
  const el = e.target.closest('a[href],button,summary,.chips label'); if (!el || calm || e.button) return;
  const r = el.getBoundingClientRect(), box = document.createElement('span'), dot = document.createElement('i'), x = e.clientX - r.left, y = e.clientY - r.top;
  const d = 2 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)), cs = getComputedStyle(el);
  box.className = 'rip'; box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${cs.borderRadius === '0px' ? '8px' : cs.borderRadius};color:${cs.color}`;
  dot.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px`; box.append(dot);
  (el.closest('dialog[open]') || document.body).append(box); setTimeout(() => box.remove(), 650);
}, {passive: true});

// 유리 메뉴: 뒤 화면이 어두우면 밝은 글자로
const dock = $('.dock'), darks = $$('.hero,.ph,.cta,.foot');
const tone = () => { const r = dock.getBoundingClientRect(), part = darks.reduce((n, d) => { const q = d.getBoundingClientRect(); return n + Math.max(0, Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top)); }, 0) / r.height;
  dock.classList.toggle('dark', part > .9); dock.classList.toggle('mix', part > .02 && part <= .9); };   // 반쯤 걸치면 유리를 조금 더 불투명하게
let tk; const later = () => { if (!tk) tk = requestAnimationFrame(() => { tk = 0; tone(); }); }; addEventListener('scroll', later, {passive: true}); addEventListener('resize', later); tone();

// 첫 화면이 보이지 않을 때는 배경과 음파의 움직임을 쉰다
const hero = $('.hero');
if (hero) new IntersectionObserver(([e]) => hero.classList.toggle('away', !e.isIntersecting)).observe(hero);
// 첫 화면 제목: 자음, 모음 순서로 한 글자씩 치고 잠시 뒤 지웠다가 다시 친다
if (hero && !calm) {
  const h1 = $('h1', hero), CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', C = [];
  h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim());
  $$('.ln', h1).forEach(m => { const s = m.textContent; m.textContent = ''; m.setAttribute('aria-hidden', 'true');
    for (const ch of s) { const el = document.createElement('span'), n = ch.charCodeAt(0) - 0xAC00; el.className = 'ch off'; el.textContent = ch; m.append(el);
      C.push({el, m, ch, st: n >= 0 && n < 11172 ? [CHO[Math.floor(n / 588)], String.fromCharCode(0xAC00 + n - n % 28), ch].filter((x, i, a) => a.indexOf(x) === i) : [ch]}); } });
  const fix = () => C.forEach(c => { c.el.style.width = ''; c.el.textContent = c.ch; c.w = c.el.getBoundingClientRect().width; }), hold = () => C.forEach(c => c.el.style.width = c.w + 'px');
  const cur = (i, zero) => C.forEach((c, k) => { c.el.classList.toggle('cur', k === i); c.el.classList.toggle('zero', k === i && !!zero); });
  let i = 0, s = 0, back = false, tid;
  const full = () => { C.forEach(c => { c.el.textContent = c.ch; c.el.classList.remove('off'); }); cur(-1); };
  const tick = () => { let d;
    if (hero.classList.contains('still')) { full(); i = C.length; s = 0; back = false; return void (tid = setTimeout(tick, 400)); }
    if (hero.classList.contains('away') || document.hidden) return void (tid = setTimeout(tick, 400));
    if (!back && i < C.length) { const c = C[i]; c.el.classList.remove('off'); c.el.textContent = c.st[s]; cur(i); d = 85; if (++s >= c.st.length) { s = 0; i++; d = c.ch === ' ' ? 60 : 125; if (i < C.length && C[i].m !== c.m) d = 420; if (i === C.length) { back = true; d = 5000; } } }
    else if (back && i > 0) { i--; C[i].el.classList.add('off'); i ? cur(i - 1) : cur(0, true); d = 45; if (!i) { back = false; d = 500; } }
    else { back = true; d = 5000; }
    tid = setTimeout(tick, d); };
  const begin = () => { fix(); hold(); cur(0, true); tid = setTimeout(tick, 350); };
  document.fonts?.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]).then(begin) : begin();
  addEventListener('resize', () => { const t = C.map(c => c.el.textContent); fix(); hold(); C.forEach((c, k) => c.el.textContent = t[k]); });
}
// 첫 페이지: 스크롤하면 흐릿하던 내용이 또렷해진다
if (!calm && 'IntersectionObserver' in window) {
  // 화면 밖으로 완전히 나가면 다시 흐리게 준비하고, 위에서든 아래에서든 들어오면 또렷해진다. 끝나면 흔적을 남기지 않아 원래 효과(마우스 올림 등)가 그대로 산다
  const tm = new WeakMap(), away = new IntersectionObserver(es => es.forEach(({target: t, isIntersecting: on, boundingClientRect: r}) => {
    if (on || !r.height) return; clearTimeout(tm.get(t)); t.classList.remove('in'); t.classList.add('blur'); t.style.setProperty('--y', r.top < 0 ? '-20px' : '20px'); }));
  const near = new IntersectionObserver(es => es.forEach(({target: t, isIntersecting: on}) => {
    if (!on || !t.classList.contains('blur') || t.classList.contains('in')) return; t.classList.add('in'); tm.set(t, setTimeout(() => t.classList.remove('blur', 'in'), 1400)); }), {rootMargin: '-4% 0px -4% 0px'});
  const put = (t, i = 0) => { t.style.setProperty('--i', i); away.observe(t); near.observe(t); };
  // 세부페이지: 화면보다 긴 덩어리는 알맞은 크기가 될 때까지 나눈다
  const split = (t, i = 0) => { if (t.matches('dialog,script,[hidden]') || !t.offsetHeight) return; const k = [...t.children];
    if (t.offsetHeight > innerHeight * .55 && k.length && t.matches('div,ul,ol,dl,section,article,li')) k.forEach((c, n) => split(c, k.slice(0, n).filter(b => Math.abs(b.offsetTop - c.offsetTop) < 8).length)); else put(t, Math.min(i, 5)); };
  if (hero) $$('main>.s').forEach(s => $$('h2,.paths>a,.place figure,.place p,.place li,.brands>li,.qa,.visit .facts>div,.visit img,.more', s).filter((x, _, a) => !a.some(y => y !== x && y.contains(x))).forEach(x => put(x, x.matches('.paths>a,.brands>li,.place li') ? [...x.parentElement.children].indexOf(x) % 6 : 0)));
  else $$('main>.s>.wrap,main>.cta>.wrap').forEach(w => [...w.children].forEach(c => split(c)));
}
// 첫 화면: 제품이 커졌다 작아지며 바뀜
const st = $('.stage');
if (st) {
  const S = $$('.slide', st), D = $$('.dots button', st), pp = $('.pp', st); let k = 0, tm, stop = calm;
  const go = n => { k = (n + S.length) % S.length; S.forEach((s, i) => { s.classList.toggle('on', i === k); i === k ? (s.removeAttribute('tabindex'), s.removeAttribute('aria-hidden')) : (s.tabIndex = -1, s.setAttribute('aria-hidden', 'true')); });
    D.forEach((d, i) => i === k ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); run(); };
  const run = () => { clearTimeout(tm); if (!stop) tm = setTimeout(() => go(k + 1), 5200); };
  const paint = () => { st.classList.toggle('paused', stop); pp.setAttribute('aria-label', stop ? '자동 전환 재생' : '자동 전환 멈춤'); $('path', pp).setAttribute('d', stop ? 'M9 6l9 6-9 6z' : 'M9 6v12M15 6v12'); };
  D.forEach((d, i) => d.onclick = () => go(i)); pp.onclick = () => { stop = !stop; paint(); hero.classList.toggle('still', stop); stop ? clearTimeout(tm) : go(k); }; paint(); run();
}
// 보청기 종류: 회전
const ring = $('.ring');
if (ring) {
  let L = $$('ul:not([hidden]) li', ring), n = L.length, a = 0, goal = 0, auto = !calm, hold = false, last = 0;
  const paint = () => { const R = Math.min(ring.clientWidth * .37, 430); L.forEach((l, i) => { const th = a + i * 2 * Math.PI / n, z = Math.cos(th), s = .42 + .29 * (z + 1); l.style.transform = `translate3d(${Math.sin(th) * R}px,${(1 - z) * -8}px,0) scale(${s})`; l.style.zIndex = Math.round(z * 100) + 100; l.style.opacity = z > .9 ? 1 : Math.max(.18, .55 + .4 * z); l.style.setProperty('--lab', z < Math.cos(Math.min((ring.clientWidth < 700 ? 1 : 2.6) * Math.PI / n, 1.9)) ? 0 : 1); }); };
  const step = t => { const dt = Math.min(t - last, 50); last = t; if (auto && !hold) goal -= dt * .00032; a += (goal - a) * (calm ? 1 : Math.min(1, dt * .009)); paint(); requestAnimationFrame(step); };
  requestAnimationFrame(step);
  ring.addEventListener('pointerenter', e => e.pointerType === 'mouse' && (hold = true)); ring.addEventListener('pointerleave', () => hold = false);
  ring.addEventListener('focusin', e => { hold = true; const i = L.indexOf(e.target.closest('li')), q = 2 * Math.PI / n; if (i >= 0 && e.target.matches(':focus-visible')) goal = Math.round((goal + i * q) / (2 * Math.PI)) * 2 * Math.PI - i * q; }); ring.addEventListener('focusout', () => hold = false);
  let sx = null; ring.addEventListener('touchstart', e => sx = e.touches[0].clientX, {passive: true}); ring.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) turn(d < 0 ? 1 : -1); });
  const stopBtn = $('[data-r="0"]'), turn = d => { const q = 2 * Math.PI / n; goal = (Math.round(goal / q) - d) * q; if (auto) flip(); };
  const label = () => { stopBtn.setAttribute('aria-label', auto ? '회전 멈춤' : '회전 재생'); $('path', stopBtn).setAttribute('d', auto ? 'M9 6v12M15 6v12' : 'M9 6l9 6-9 6z'); }, flip = () => { auto = !auto; label(); }; label();
  const pressed = (bs, b) => bs.forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('.pick button').forEach(b => b.onclick = () => { pressed($$('.pick button'), b); $$('ul', ring).forEach(u => u.hidden = u.dataset.b !== b.dataset.b); L = $$('ul:not([hidden]) li', ring); n = L.length; a = .9; goal = 0; });
  $$('[data-r]').forEach(b => b.onclick = () => +b.dataset.r ? turn(+b.dataset.r) : flip());
}
// 센터 사진 크게 보기
const lb = $('#lb');
if (lb) { const F = $$('figure', lb); let k = 0; const show = i => { k = (i + F.length) % F.length; F.forEach((f, j) => f.hidden = j !== k); };
  $$('[data-full]').forEach((b, i) => b.onclick = () => { show(i); lb.showModal(); }); $('.lb-p').onclick = () => show(k - 1); $('.lb-n').onclick = () => show(k + 1);
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(k - 1); if (e.key === 'ArrowRight') show(k + 1); }); F.forEach(f => f.onclick = e => e.target === f && lb.close()); }
// 질문 분류
if ($('.fg')) $$('.filter button').forEach(b => b.onclick = () => { $$('.filter button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.fg').forEach(g => g.hidden = b.dataset.c && g.dataset.g !== b.dataset.c); });
// 청력도 예시 바꾸기
$$('#exs button').forEach(b => b.onclick = () => { $$('#exs button').forEach(x => x.setAttribute('aria-pressed', x === b)); $$('.ex,.exn').forEach(g => g.toggleAttribute('hidden', g.dataset.e !== b.dataset.e)); });
// 주소의 #항목 열기
const hit = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (hit?.tagName === 'DETAILS') hit.open = true;

// 상담 예약
const f = $('#rsv');
if (f) {
  const E = f.elements, out = $('#result'), btn = $('[type=submit]', f), pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const now = new Date(), max = new Date(now); max.setMonth(max.getMonth() + 3); E.date.min = iso(now); E.date.max = iso(max);
  const off = ['01-01', '03-01', '05-05', '06-06', '08-15', '10-03', '10-09', '12-25'];
  const holi = ['2027-02-06', '2027-02-08', '2027-02-09', '2027-05-13', '2027-08-16', '2027-09-14', '2027-09-15', '2027-09-16', '2027-10-04', '2027-10-11', '2027-12-27'];   // 해마다 바뀌는 연휴와 대체공휴일
  const day = v => new Date(v + 'T00:00').getDay();
  const slots = v => { const r = [], end = day(v) === 6 ? 14 * 60 : 17 * 60, n = new Date(), cur = v === iso(n) ? n.getHours() * 60 + n.getMinutes() + 30 : 0; for (let m = 570; m <= end; m += 30) if (m > cur) r.push(pad(Math.floor(m / 60)) + ':' + pad(m % 60)); return r; };
  const rule = { name: v => v.trim() ? '' : '성함을 적어 주세요.', phone: v => /^0\d{8,10}$/.test(v.replace(/\D/g, '')) ? '' : '전화번호를 다시 확인해 주세요. 예: 010-1234-5678',
    date: v => !v ? '희망 날짜를 골라 주세요.' : v < E.date.min ? '오늘 이후 날짜를 골라 주세요.' : v > E.date.max ? '3개월 안의 날짜를 골라 주세요.' : day(v) === 0 ? '일요일은 쉽니다. 다른 날짜를 골라 주세요.' : off.includes(v.slice(5)) || holi.includes(v) ? '공휴일은 쉽니다. 다른 날짜를 골라 주세요.' : !slots(v).length ? '오늘 상담 시간이 끝났습니다. 다른 날짜를 골라 주세요.' : '',
    time: v => v ? '' : '희망 시간을 골라 주세요.', agree: () => E.agree.checked ? '' : '동의하셔야 온라인으로 신청할 수 있습니다.',
    health: () => E.health.checked || !(E.memo.value.trim() || $$('[name=topic]:checked', f).length) ? '' : '상담 내용이나 남기실 말씀을 적으셨다면 이 항목에도 동의해 주세요. 원하지 않으시면 적으신 내용을 지워 주세요.',
    adult: () => E.adult.checked ? '' : '만 14세 미만이면 보호자가 신청해 주세요.' };
  const check = k => { const m = rule[k](E[k].value), p = $('#' + k + '-e'); p.textContent = m; m ? (E[k].setAttribute('aria-invalid', 'true'), E[k].setAttribute('aria-describedby', p.id)) : (E[k].removeAttribute('aria-invalid'), k === 'phone' ? E[k].setAttribute('aria-describedby', 'phone-h') : E[k].removeAttribute('aria-describedby')); return !m; };
  for (const k in rule) { E[k].addEventListener('blur', () => E[k].value && check(k)); E[k].addEventListener('input', () => E[k].hasAttribute('aria-invalid') && check(k)); }
  f.addEventListener('input', () => E.health.hasAttribute('aria-invalid') && check('health'));
  E.phone.addEventListener('input', () => { const d = E.phone.value.replace(/\D/g, '').slice(0, 11); if (E.phone.selectionStart < E.phone.value.length) return; E.phone.value = d.startsWith('02') ? d.replace(/^(02)(\d{3,4})(\d{4})$/, '$1-$2-$3') : d.length > 10 ? d.replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3') : d.length > 6 ? d.replace(/(\d{3})(\d{3})(\d+)/, '$1-$2-$3') : d.length > 3 ? d.replace(/(\d{3})(\d+)/, '$1-$2') : d; });
  E.date.addEventListener('change', () => { const ok = check('date'); E.time.innerHTML = `<option value="">${ok ? '시간을 고르세요' : '날짜를 먼저 고르세요'}</option>` + (ok ? slots(E.date.value).map(s => `<option>${s}</option>`).join('') : ''); });
  const say = (bad, h, html) => { out.className = 'result' + (bad ? ' bad' : ''); out.innerHTML = `<h3>${h}</h3>${html}`; out.hidden = false; out.focus(); };
  f.addEventListener('submit', async e => { e.preventDefault(); if (btn.disabled) return;
    const bad = Object.keys(rule).filter(k => !check(k)); if (bad.length) { E[bad[0]].focus(); return; }
    const data = new URLSearchParams(new FormData(f)), topics = data.getAll('topic').join(', ');
    const text = `성함: ${E.name.value}\n연락처: ${E.phone.value}\n희망 일시: ${E.date.value} ${E.time.value}\n상담 내용: ${topics || '-'}\n남기실 말씀: ${E.memo.value || '-'}`;
    if (!f.dataset.endpoint) { // 구글 시트 연결 전: 메일로 보내기
      say(false, '메일 창에서 보내기를 눌러 주세요', `<p>아직 접수되지 않았습니다. 열린 메일을 보내셔야 신청이 끝납니다.</p><p>메일 창이 열리지 않으면 아래 내용을 복사해 <b>${f.dataset.mail}</b>로 보내거나 031-793-0766으로 전화해 주세요.</p><pre></pre><button type="button" class="btn ghost">내용 복사하기</button>`);
      $('pre', out).textContent = text; $('button', out).onclick = async ev => { try { await navigator.clipboard.writeText(text); ev.target.textContent = '복사했습니다'; } catch { getSelection().selectAllChildren($('pre', out)); ev.target.textContent = '선택된 글을 복사해 주세요'; } };
      location.href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent('[상담 예약] ' + E.name.value + ' ' + E.date.value + ' ' + E.time.value)}&body=${encodeURIComponent(text)}`; return; }
    btn.disabled = true; btn.textContent = '보내는 중입니다'; out.hidden = true;
    try { const ab = new AbortController(), t = setTimeout(() => ab.abort(), 20000), r = await fetch(f.dataset.endpoint, {method: 'POST', body: data, signal: ab.signal}); clearTimeout(t); const j = await r.json(); if (!j.ok) throw j.error;
      f.reset(); E.time.innerHTML = '<option value="">날짜를 먼저 고르세요</option>'; say(false, '상담 신청을 받았습니다', '<p>센터에서 전화로 확인해 드리면 예약이 확정됩니다.</p>'); }
    catch (er) { er === 'limit' ? say(true, '오늘은 온라인 신청을 더 받을 수 없습니다', '<p>031-793-0766으로 전화해 주시면 바로 예약을 도와드리겠습니다.</p>') : say(true, '신청이 접수되었는지 확인하지 못했습니다', '<p>적으신 내용은 그대로 남아 있습니다. 잠시 뒤 다시 누르시거나 031-793-0766으로 전화해 주세요.</p>'); }
    btn.disabled = false; btn.textContent = '상담 신청하기'; });
}
})();
