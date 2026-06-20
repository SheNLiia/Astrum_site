/* ============================================================
   ASTRUM — shared site behaviour
   · custom double-ring cursor
   · smooth fade page transitions (200–300ms)
   · active nav highlighting
============================================================ */
(function () {
  'use strict';

  /* ---------- Fade-in on load ---------- */
  function markLoaded() { document.body.classList.add('loaded'); }
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    requestAnimationFrame(markLoaded);
  } else {
    window.addEventListener('DOMContentLoaded', () => requestAnimationFrame(markLoaded));
  }

  /* ---------- Fade-out before internal navigation ---------- */
  const FADE_MS = 280;
  function isInternal(a) {
    if (!a) return false;
    const href = a.getAttribute('href');
    if (!href) return false;
    if (href.startsWith('#')) return false;                 // same-page anchor
    if (a.target === '_blank') return false;
    if (href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return false;
    return /\.html?($|[?#])/.test(href) || !href.includes(':');
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || !isInternal(a)) return;
    const href = a.getAttribute('href');
    // let pure hash links scroll normally
    if (href.startsWith('#')) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    document.body.classList.remove('loaded');
    setTimeout(() => { window.location.href = href; }, FADE_MS);
  });

  // restore fade-in when navigating back via bfcache
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      document.body.classList.remove('leaving');
      requestAnimationFrame(markLoaded);
    }
  });

  /* ---------- Active nav link ---------- */
  const path = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('.nav-link').forEach((a) => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href === path || (path === '' && href === 'index.html')) a.classList.add('is-active');
  });

  /* ---------- Burger + fullscreen mobile menu (injected) ---------- */
  (function buildMobileNav() {
    const header = document.querySelector('.main-header');
    if (!header || document.querySelector('.burger')) return;

    // burger button
    const burger = document.createElement('button');
    burger.className = 'burger';
    burger.setAttribute('aria-label', 'Меню');
    burger.setAttribute('aria-expanded', 'false');
    burger.innerHTML = '<span></span><span></span><span></span>';
    header.appendChild(burger);

    // fullscreen menu, cloned from existing nav + contact link
    const menu = document.createElement('nav');
    menu.className = 'mobile-menu';
    menu.setAttribute('aria-hidden', 'true');

    let html = '<a href="index.html"><span class="mm-num">00</span>Главная</a>';
    const nums = ['01', '02', '03', '04'];
    document.querySelectorAll('.header-nav .nav-link').forEach((a, i) => {
      const href = a.getAttribute('href');
      html += '<a href="' + href + '"><span class="mm-num">' + (nums[i] || '') + '</span>' + a.textContent.trim() + '</a>';
    });
    const contact = document.querySelector('.contact-btn');
    const contactHref = contact ? contact.getAttribute('href') : 'contact.html';
    html += '<a class="mm-contact" href="' + contactHref + '">Связаться</a>';
    menu.innerHTML = html;
    document.body.appendChild(menu);

    // mark active link inside menu
    menu.querySelectorAll('a').forEach((a) => {
      const href = (a.getAttribute('href') || '').toLowerCase();
      if (href === path || (path === '' && href === 'index.html')) a.classList.add('mm-active');
    });

    const open = () => { document.body.classList.add('menu-open'); burger.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false'); };
    const close = () => { document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true'); };
    const toggle = () => document.body.classList.contains('menu-open') ? close() : open();

    burger.addEventListener('click', toggle);
    // close on link tap (navigation/fade still proceeds)
    menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    // close on Esc
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    // close when tapping empty backdrop area
    menu.addEventListener('click', (e) => { if (e.target === menu) close(); });
    // auto-close if resized to desktop
    window.addEventListener('resize', () => { if (window.innerWidth > 768) close(); });
  })();

  /* ---------- Custom cursor (desktop / fine-pointer only) ---------- */
  const ring = document.getElementById('cursorRing');
  const dot = document.getElementById('cursorDot');
  const finePointer = window.matchMedia('(pointer: fine)').matches && window.innerWidth > 768;
  if (ring && dot && finePointer) {
    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let rx = tx, ry = ty;

    window.addEventListener('mousemove', (e) => {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = `translate(${tx}px, ${ty}px) translate(-50%,-50%)`;
    });

    (function loop() {
      rx += (tx - rx) * 0.18;
      ry += (ty - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    })();

    const addHover = (el) => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    };
    document.querySelectorAll('a, button, input, textarea, .contact-btn, .nav-link').forEach(addHover);
  }
})();
