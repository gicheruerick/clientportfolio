/* ==========================================================
   lynncate.Dev — portfolio interactions
   ========================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  root.classList.add('js');

  const header = document.querySelector('.header');
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  const navLinks = [...nav.querySelectorAll('a')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Move the profile photo beside the hero text ---------- */
  const profile = document.querySelector('.profile');
  const home = document.querySelector('.home');
  if (profile && home) {
    ['orbit', 'orbit orbit--rev'].forEach((cls) => {
      const ring = document.createElement('span');
      ring.className = cls;
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = '<span></span><span></span>';
      profile.append(ring);
    });
    ['</>', '{ }', '#'].forEach((text, i) => {
      const chip = document.createElement('span');
      chip.className = `chip chip--${i + 1}`;
      chip.setAttribute('aria-hidden', 'true');
      chip.textContent = text;
      profile.append(chip);
    });
    home.append(profile);
  }

  /* ---------- Hamburger menu ---------- */
  const setMenu = (open) => {
    hamburger.classList.toggle('active', open);
    nav.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };

  hamburger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      hamburger.focus();
    }
  });

  document.addEventListener('click', (e) => {
    if (nav.classList.contains('open') && !header.contains(e.target)) setMenu(false);
  });

  matchMedia('(min-width: 821px)').addEventListener('change', (e) => {
    if (e.matches) setMenu(false);
  });

  /* ---------- Scroll progress, header state, back-to-top ---------- */
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.prepend(progress);

  const toTop = document.createElement('button');
  toTop.className = 'to-top';
  toTop.type = 'button';
  toTop.setAttribute('aria-label', 'Back to top');
  toTop.innerHTML = '<i class="fas fa-arrow-up" aria-hidden="true"></i>';
  toTop.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  );
  document.body.append(toTop);

  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    const max = root.scrollHeight - window.innerHeight;
    progress.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    header.classList.toggle('scrolled', y > 20);
    toTop.classList.toggle('show', y > 600);
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------- Reveal on scroll (staggered inside each group) ----------
     Replays in both directions: the class is added when an element enters
     the viewport and removed when it leaves, so scrolling back up animates
     again. */
  const revealTargets = document.querySelectorAll(
    '.about h2, .about p, .projects h2, .project1, .project2, .skills h2, .skills h4, .card, .contact h2, .contact p, .social-icons a'
  );
  const groupCount = new Map();
  revealTargets.forEach((el) => {
    const i = groupCount.get(el.parentElement) || 0;
    groupCount.set(el.parentElement, i + 1);
    el.classList.add('reveal');
    el.style.setProperty('--d', `${i * 110}ms`);
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle('in-view', entry.isIntersecting);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in-view'));
  }

  /* ---------- Highlight the nav link of the section in view ---------- */
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            const active = link.getAttribute('href') === id;
            link.classList.toggle('active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
          });
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    navLinks
      .map((link) => document.querySelector(link.getAttribute('href')))
      .filter(Boolean)
      .forEach((section) => spy.observe(section));
  }

  /* ---------- Cursor spotlight + gentle tilt on cards ---------- */
  if (finePointer) {
    document.querySelectorAll('.card, .project1, .project2').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        if (!reduceMotion) {
          card.style.setProperty('--ry', `${((x / r.width) - 0.5) * 8}deg`);
          card.style.setProperty('--rx', `${(0.5 - (y / r.height)) * 8}deg`);
        }
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }
})();