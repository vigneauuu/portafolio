// Cursor-proximity border illumination for .glow-card elements (desktop fine pointer only)
export function initSpotlight() {
  if (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(pointer: fine)').matches
  ) {
    return;
  }

  const grid = document.querySelector('#ambient-grid');
  let x = -999;
  let y = -999;
  let queued = false;

  function flush() {
    queued = false;
    if (grid) {
      grid.style.setProperty('--cx', `${x}px`);
      grid.style.setProperty('--cy', `${y}px`);
    }
    const cards = document.querySelectorAll('.glow-card');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const rect = card.getBoundingClientRect();
      if (rect.bottom < -320 || rect.top > window.innerHeight + 320) continue;
      card.style.setProperty('--mx', `${(x - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(y - rect.top).toFixed(1)}px`);
    }
  }

  window.addEventListener(
    'pointermove',
    e => {
      x = e.clientX;
      y = e.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(flush);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      if (x > -500 && !queued) {
        queued = true;
        requestAnimationFrame(flush);
      }
    },
    { passive: true }
  );
}
