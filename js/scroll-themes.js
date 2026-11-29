import { $ } from './dom.js';

const WORLD_META = {
  hero:    { themeColor: '#f7f5f2', badge: '' },
  teclea:  { themeColor: '#101512', badge: '01 · Teclea.io' },
  dns:     { themeColor: '#e9eeeb', badge: '02 · DNS' },
  orsay:   { themeColor: '#090a0e', badge: '03 · Orsay' },
  about:   { themeColor: '#f7f5f2', badge: '' },
  contact: { themeColor: '#111111', badge: '' }
};

export function initScrollThemes() {
  const sections = [...document.querySelectorAll('[data-world]')];
  if (!sections.length) return;

  const header = $('.site-header');
  const pill = $('#world-pill');
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  let current = '';
  let scheduled = false;

  function update() {
    scheduled = false;
    const probeY = (header ? header.offsetHeight : 68) + 8;
    let active = sections[0].dataset.world || 'hero';

    for (const el of sections) {
      if (el.getBoundingClientRect().top <= probeY) {
        active = el.dataset.world || active;
      }
    }

    if (active === current) return;
    current = active;
    document.body.dataset.world = active;

    const meta = WORLD_META[active] || WORLD_META.hero;
    if (themeMeta) themeMeta.setAttribute('content', meta.themeColor);
    if (pill) {
      pill.textContent = meta.badge;
      pill.hidden = !meta.badge;
    }
  }

  function requestUpdate() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();
}
