/* ===== KEVIN Portfolio | Vanilla JS ===== */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* AOS scroll animations (loaded from CDN; page still works if blocked) */
  if (window.AOS) AOS.init({ duration: 800, once: true, offset: 60 });
  $('#yr').textContent = new Date().getFullYear();

  /* ---------- Navbar: sticky style, mobile menu, active link ---------- */
  const nav = $('#nav'), menu = $('#menu'), burger = $('#burger');
  addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 30), { passive: true });
  const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  const links = $$('a', menu);
  const spy = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* ---------- Typing animation ---------- */
  const words = ['Cyber Expert', 'Meta Social Media Marketing Specialist'];
  const typed = $('#typed');
  let w = 0, c = 0, deleting = false;
  (function type() {
    const word = words[w];
    c += deleting ? -1 : 1;
    typed.textContent = word.slice(0, c);
    let delay = deleting ? 35 : 80;
    if (!deleting && c === word.length) { deleting = true; delay = 1600; }
    else if (deleting && c === 0) { deleting = false; w = (w + 1) % words.length; delay = 400; }
    setTimeout(type, delay);
  })();

  /* ---------- Animated particle network ---------- */
  const cv = $('#particles'), ctx = cv.getContext('2d');
  let W, H, dots = [];
  const resize = () => {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    dots = Array.from({ length: Math.min(90, W / 16 | 0) }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4, r: Math.random() * 1.8 + .6
    }));
  };
  const frame = () => {
    ctx.clearRect(0, 0, W, H);
    dots.forEach((p, i) => {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fillStyle = 'rgba(0,212,255,.8)'; ctx.fill();
      for (let j = i + 1; j < dots.length; j++) {
        const q = dots[j], d = Math.hypot(p.x - q.x, p.y - q.y);
        if (d < 120) {
          ctx.strokeStyle = `rgba(0,212,255,${.15 * (1 - d / 120)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    });
    if (!reduce) requestAnimationFrame(frame);
  };
  addEventListener('resize', resize);
  resize(); frame();

  /* ---------- Counters, circular and linear skill bars ---------- */
  const countUp = (el, to, suffix) => {
    const t0 = performance.now();
    (function step(now) {
      const p = Math.min((now - t0) / 1600, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  };
  const reveal = new IntersectionObserver((entries, obs) => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target; obs.unobserve(el);
    if (el.dataset.count) countUp(el, +el.dataset.count, el.dataset.suf || '');
    else if (el.classList.contains('circ')) {
      $('.bar', el).style.strokeDashoffset = 283 * (1 - el.dataset.val / 100);
      countUp($('b', el), +el.dataset.val, '%');
    } else $('u', el).style.width = el.dataset.val + '%';
  }), { threshold: .4 });
  $$('[data-count], [data-val]').forEach(el => reveal.observe(el));

  /* ---------- Testimonial slider ---------- */
  const track = $('#track'), dotWrap = $('#dots'), total = track.children.length;
  let cur = 0, timer;
  for (let i = 0; i < total; i++) {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
    b.addEventListener('click', () => { go(i); autoplay(); });
    dotWrap.appendChild(b);
  }
  const go = i => {
    cur = (i + total) % total;
    track.style.transform = `translateX(-${cur * 100}%)`;
    [...dotWrap.children].forEach((d, k) => d.classList.toggle('on', k === cur));
  };
  const autoplay = () => { clearInterval(timer); timer = setInterval(() => go(cur + 1), 6000); };
  go(0); autoplay();

  /* ---------- Contact form validation ---------- */
  const form = $('#form');
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name (at least 2 characters).',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Enter a valid email address.',
    message: v => v.trim().length >= 10 || 'Write a message of at least 10 characters.'
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    Object.keys(rules).forEach(k => {
      const input = form.elements[k], res = rules[k](input.value);
      input.parentNode.querySelector('.err').textContent = res === true ? '' : res;
      if (res !== true) ok = false;
    });
    if (!ok) return;
    // No backend on GitHub Pages: open the visitor's email app with the message prefilled.
    const d = Object.fromEntries(new FormData(form));
    location.href = `mailto:kevin_98988@proton.me?subject=${encodeURIComponent('Portfolio inquiry from ' + d.name)}&body=${encodeURIComponent(d.message + '\n\nReply to: ' + d.email)}`;
    $('#ok').textContent = 'Opening your email app to send the message.';
    form.reset();
  });

  /* ---------- Button ripple ---------- */
  $$('.btn').forEach(b => b.addEventListener('click', e => {
    const r = b.getBoundingClientRect(), s = Math.max(r.width, r.height);
    const span = document.createElement('span');
    span.className = 'ripple';
    span.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    b.appendChild(span); setTimeout(() => span.remove(), 600);
  }));

  /* ---------- Cursor glow (mouse devices only) ---------- */
  const glow = $('#glow');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    addEventListener('mousemove', e => { glow.style.opacity = 1; glow.style.left = e.clientX + 'px'; glow.style.top = e.clientY + 'px'; });
    document.addEventListener('mouseleave', () => glow.style.opacity = 0);
  }
})();
