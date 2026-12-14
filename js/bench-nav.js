import { $ } from './dom.js?v=eda65346e763';

const STATION_META = {
  hero:    { surface: 'dark',  themeColor: '#090a0d', badge: '', nav: '' },
  teclea:  { surface: 'dark',  themeColor: '#121419', badge: '01 · Teclea.io', nav: '#proyectos' },
  dns:     { surface: 'light', themeColor: '#f1efe9', badge: '02 · Práctica I', nav: '#proyectos' },
  orsay:   { surface: 'dark',  themeColor: '#07080c', badge: '03 · Reviví mi TV antigua', nav: '#proyectos' },
  stack:   { surface: 'dark',  themeColor: '#15141a', badge: '', nav: '' },
  about:   { surface: 'light', themeColor: '#f5f3ef', badge: '', nav: '#sobre-mi' },
  contact: { surface: 'dark',  themeColor: '#090a0d', badge: '', nav: '#contacto' }
};

export function initBenchNav() {
  const sections = [...document.querySelectorAll('main [data-station]')];
  if (!sections.length) return;

  const header = $('.site-header');
  const pill = $('#station-pill');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const navLinks = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const rulerLinks = [...document.querySelectorAll('.bench-ruler a[data-target]')];

  let current = '';
  let scheduled = false;

  function update() {
    scheduled = false;
    const probeY = (header ? header.offsetHeight : 64) + 12;
    const bands = sections.map(el => ({ id: el.dataset.station, rect: el.getBoundingClientRect() }));
    let active = sections[0].dataset.station || 'hero';

    for (const { id, rect } of bands) if (rect.top <= probeY) active = id || active;

    for (const link of rulerLinks) {
      const box = link.getBoundingClientRect();
      if (!box.height) continue;
      const y = box.top + box.height / 2;
      const band = bands.find(({ rect }) => rect.top <= y && y < rect.bottom);
      const surface = STATION_META[band?.id]?.surface || 'dark';
      if (link.dataset.surface !== surface) link.dataset.surface = surface;
    }

    if (active === current) return;
    current = active;

    const meta = STATION_META[active] || STATION_META.hero;
    document.body.dataset.station = active;
    document.body.dataset.surface = meta.surface;

    if (themeMeta) themeMeta.setAttribute('content', meta.themeColor);
    if (pill) {
      pill.textContent = meta.badge;
      pill.hidden = !meta.badge;
    }

    for (const link of navLinks) {
      link.classList.toggle('is-active', Boolean(meta.nav) && link.getAttribute('href') === meta.nav);
    }
    for (const rLink of rulerLinks) {
      const match = rLink.dataset.target === active;
      rLink.classList.toggle('is-active', match);
      if (match) rLink.setAttribute('aria-current', 'location');
      else rLink.removeAttribute('aria-current');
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
