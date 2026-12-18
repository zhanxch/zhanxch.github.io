/* Xiangcheng Zhan — small progressive enhancements.
   All content is readable without this file. */
(() => {
  'use strict';

  /* ── Active section in the top nav ─────────────────── */
  const links = [...document.querySelectorAll('.topnav a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.hash)).filter(Boolean);
  const setActive = () => {
    const line = Math.min(window.innerHeight * 0.3, 220);
    let current = sections[0];
    for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s;
    const root = document.documentElement;
    if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight - 2) current = sections[sections.length - 1];
    for (const a of links) {
      if (current && a.hash === '#' + current.id) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  };
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { setActive(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', setActive);
  setActive();

  /* ── Publication filters ───────────────────────────── */
  const bar = document.querySelector('.filters');
  const status = document.querySelector('.filter-status');
  const pubs = [...document.querySelectorAll('.pub-list .item[data-cat]')];
  if (bar && pubs.length) {
    const buttons = [...bar.querySelectorAll('.filter')];
    bar.hidden = false;
    bar.addEventListener('click', event => {
      const button = event.target.closest('.filter');
      if (!button) return;
      const key = button.dataset.filter;
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      let shown = 0;
      for (const item of pubs) {
        const match = key === 'all' || item.dataset.cat.split(/\s+/).includes(key);
        item.hidden = !match;
        if (match) shown++;
      }
      if (status) status.textContent = `Showing ${shown} of ${pubs.length} publications`;
    });
  }

  /* ── Copy e-mail ───────────────────────────────────── */
  document.querySelectorAll('.copy[data-copy]').forEach(button => {
    const tip = button.querySelector('.copy-tip');
    let timer;
    button.hidden = false;
    button.addEventListener('click', async () => {
      const text = button.dataset.copy;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; }
      catch (e) {
        const area = Object.assign(document.createElement('textarea'), { value: text });
        area.setAttribute('readonly', '');
        area.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(area);
        area.select();
        try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        area.remove();
      }
      if (tip) tip.textContent = ok ? 'Copied' : 'Press Ctrl+C';
      button.classList.add('is-copied');
      clearTimeout(timer);
      timer = setTimeout(() => { button.classList.remove('is-copied'); if (tip) tip.textContent = ''; }, 1600);
    });
  });
})();
