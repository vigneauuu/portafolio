import { $ } from './dom.js?v=eda65346e763';

export function initOrsayViewer(views) {
  const img = $('#orsay-image');
  const switcher = $('.remote-switch');
  if (!img || !switcher) return;

  for (const key of Object.keys(views)) {
    if (key !== 'catalogo' && views[key]?.src) {
      const preload = new Image();
      preload.src = views[key].src;
    }
  }

  switcher.addEventListener('click', event => {
    const btn = event.target.closest('[data-orsay]');
    if (!btn) return;
    const key = btn.dataset.orsay;
    const view = views[key];
    if (!view) return;
    img.src = view.src;
    img.alt = view.alt;
    for (const item of switcher.querySelectorAll('[data-orsay]')) {
      item.setAttribute('aria-pressed', String(item.dataset.orsay === key));
    }
  });
}
