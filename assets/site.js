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

  /* ---------- Custom cursor ---------- */
  const ring = document.getElementById('cursorRing');
  const dot = document.getElementById('cursorDot');
  if (ring && dot) {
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
