/* ===== Настройки: меняйте здесь ===== */
const WEDDING_DATE = new Date('2027-06-20T16:00:00'); // дата и время церемонии
const RSVP_ENDPOINT = ''; // URL для отправки анкеты (необязательно)

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;

/* ===== Прелоадер + запуск hero ===== */
function prepSplit() {
  $$('[data-split]').forEach(el => {
    const t = el.textContent; el.textContent = '';
    [...t].forEach((c, i) => {
      const w = document.createElement('span'); w.className = 'ch';
      const n = document.createElement('i'); n.textContent = c; n.style.transitionDelay = (i * 0.07) + 's';
      w.appendChild(n); el.appendChild(w);
    });
  });
}
prepSplit();
window.addEventListener('load', () => setTimeout(() => {
  $('#preloader').classList.add('done');
  $('#hero').classList.add('go');
  $$('#hero .draw').forEach(d => d.classList.add('in'));
}, reduce ? 0 : 2200));

/* ===== Появление при скролле (stagger внутри секции) ===== */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
}), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
$$('section').forEach(sec => $$('.reveal', sec).forEach((el, i) => { el.style.setProperty('--d', Math.min(i * .08, .5) + 's'); io.observe(el); }));
$$('.rule,.deco').forEach(el => io.observe(el));

/* ===== Меню ===== */
const burger = $('#burger'), menu = $('#menu');
const toggleMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); document.body.style.overflow = open ? 'hidden' : ''; };
burger.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
$$('a', menu).forEach(a => a.addEventListener('click', () => toggleMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') toggleMenu(false); });

/* ===== Скролл: прогресс, меню, параллакс, таймлайн (один rAF) ===== */
const bar = $('#progress'), nav = $('#nav'), tl = $('#timeline'), tlLine = $('#tlLine');
const par = $$('[data-speed]');
let ticking = false;
function onScroll() {
  const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
  nav.classList.toggle('solid', y > 60);
  if (!reduce && !touch) par.forEach(el => { el.style.transform = `translate3d(0,${y * parseFloat(el.dataset.speed)}px,0)`; });
  const r = tl.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * .7 - r.top) / r.height));
  tlLine.style.setProperty('--p', p);
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* ===== Лепестки ===== */
if (!reduce) {
  const box = $('#petals'), n = innerWidth < 600 ? 8 : 16;
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'petal';
    p.style.left = Math.random() * 100 + '%';
    p.style.setProperty('--x', (Math.random() * 160 - 80) + 'px');
    p.style.animationDuration = (9 + Math.random() * 9) + 's';
    p.style.animationDelay = (-Math.random() * 15) + 's';
    p.style.transform = `scale(${.6 + Math.random() * .8})`;
    box.appendChild(p);
  }
}

/* ===== Таймер с плавной сменой цифр ===== */
const cells = {}; $$('.flip').forEach(el => cells[el.dataset.u] = el);
function setCell(k, v) { const el = cells[k]; if (el.textContent !== v) { el.textContent = v; if (!reduce) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); } } }
function updateTimer() {
  let d = Math.max(0, WEDDING_DATE - Date.now()) / 1000 | 0;
  setCell('d', String(d / 86400 | 0).padStart(3, '0'));
  setCell('h', String(d % 86400 / 3600 | 0).padStart(2, '0'));
  setCell('m', String(d % 3600 / 60 | 0).padStart(2, '0'));
  setCell('s', String(d % 60).padStart(2, '0'));
}
updateTimer(); setInterval(updateTimer, 1000);

/* ===== RSVP ===== */
const form = $('#form');
const setErr = (id, msg) => { $(`[data-for=${id}]`).textContent = msg; $('#' + id).classList.toggle('bad', !!msg); };
form.addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('#f-name').value.trim(), cnt = +$('#f-count').value;
  let ok = true;
  setErr('f-name', name.length < 2 ? 'Укажите имя и фамилию' : ''); if (name.length < 2) ok = false;
  const bad = !(cnt >= 1 && cnt <= 6);
  setErr('f-count', bad ? 'Введите число от 1 до 6' : ''); if (bad) ok = false;
  if (!ok) return;
  if (RSVP_ENDPOINT) { try { await fetch(RSVP_ENDPOINT, { method: 'POST', body: new FormData(form) }); } catch (_) { } }
  form.hidden = true; $('#thanks').hidden = false;
  if (!reduce) confetti();
});

/* ===== Конфетти (canvas) ===== */
function confetti() {
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.appendChild(c);
  const x = c.getContext('2d'), W = c.width = innerWidth, H = c.height = innerHeight;
  const cols = ['#b8975a', '#efe8da', '#b9bc9a', '#7b7d5c', '#fff'];
  const ps = Array.from({ length: 140 }, () => ({ x: W / 2, y: H * .6, vx: (Math.random() - .5) * 14, vy: -Math.random() * 16 - 4, s: 4 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[Math.random() * 5 | 0] }));
  let f = 0;
  (function loop() {
    x.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++f < 200) requestAnimationFrame(loop); else c.remove();
  })();
}

/* ===== Кастомный курсор (только мышь) ===== */
if (!touch) {
  const cu = $('#cursor'); let mx = 0, my = 0, cx = 0, cy = 0;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });
  (function mv() { cx += (mx - cx) * .2; cy += (my - cy) * .2; cu.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(mv); })();
  document.addEventListener('mouseover', e => cu.classList.toggle('big', !!e.target.closest('a,button,input,textarea,label')));
}

/* ===== Музыка (положите файл audio/music.mp3) ===== */
const mb = $('#music'), au = $('#audio');
mb.addEventListener('click', () => {
  const on = mb.getAttribute('aria-pressed') !== 'true';
  mb.setAttribute('aria-pressed', on);
  on ? au.play().catch(() => mb.setAttribute('aria-pressed', false)) : au.pause();
});