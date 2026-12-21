import { playSignature, stopSignature } from './signature.js?v=0799a57e467e';

const welcome = document.querySelector('.welcome');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const title = document.getElementById('hero-name');
const initials = [...title.querySelectorAll('.initial')];
const mark = [...welcome.querySelectorAll('.monogram span')];
let frame, resize;

// The title stays in normal flow. Move only its initials from the centered
// monogram, measuring the untransformed layout even during a phone rotation.
function align() {
  if (!title.offsetParent) return closeIntro();
  const parent = title.offsetParent.getBoundingClientRect();
  const zoom = parseFloat(getComputedStyle(mark[0]).fontSize) / parseFloat(getComputedStyle(title).fontSize);
  const starts = mark.map(letter => letter.getBoundingClientRect());
  // Keep the period beside the V until it leads the reveal of "igneau".
  const run = title.querySelector('.surname + .name-end').getBoundingClientRect().width;
  title.style.setProperty('--run', run + 'px');
  initials.forEach((letter, i) => {
    const from = starts[i];
    const lead = letter.classList.contains('period') ? run : 0;
    const x = lead + from.x + from.width / 2 - parent.x - letter.offsetLeft - letter.offsetWidth / 2;
    const y = from.y + from.height / 2 - (parent.y + window.scrollY) - letter.offsetTop - letter.offsetHeight / 2;
    letter.style.setProperty('--x', x + 'px');
    letter.style.setProperty('--y', y + 'px');
    letter.style.setProperty('--zoom', zoom);
  });
}

function closeIntro() {
  if (!root.classList.contains('entering')) return;
  cancelAnimationFrame(frame);
  window.removeEventListener('wheel', closeIntro);
  window.removeEventListener('touchmove', closeIntro);
  if (resize) window.removeEventListener('resize', resize);
  stopSignature();
  root.classList.remove('entering', 'gathering');
  root.style.removeProperty('--lead');
  welcome.classList.remove('playing');
  title.style.removeProperty('--run');
  for (const letter of initials) {
    for (const key of ['--x', '--y', '--zoom']) letter.style.removeProperty(key);
  }
}

function play() {
  if (reduced.matches || document.hidden) return closeIntro();
  root.classList.add('entering');
  window.addEventListener('wheel', closeIntro, { passive: true });
  window.addEventListener('touchmove', closeIntro, { passive: true });
  const clock = welcome.getAnimations?.()[0];
  // WebKit may run the module before all stylesheets have been applied.
  if (!clock && welcome.getAnimations && document.readyState !== 'complete') {
    frame = requestAnimationFrame(play);
    return;
  }
  if (!clock || clock.playState === 'finished') return closeIntro();
  welcome.classList.add('playing');
  align();
  if (!root.classList.contains('entering')) return;
  // El reloj CSS puede llevar varios cuadros de ventaja al cargar en WebKit.
  // Usa el mismo origen para las partículas y la separación de las iniciales.
  const offset = clock.currentTime || 0;
  if (offset < 900 && playSignature(welcome, clock, offset)) {
    root.style.setProperty('--lead', (offset + 940) + 'ms');
    root.classList.add('gathering');
  }
  resize = () => {
    align();
    if (welcome.querySelector('.signature')) playSignature(welcome, clock, offset);
  };
  window.addEventListener('resize', resize);
  document.fonts.ready.then(() => {
    if (welcome.classList.contains('playing')) align();
  });
}

welcome.addEventListener('animationend', closeIntro);
welcome.addEventListener('animationcancel', closeIntro);
welcome.addEventListener('click', closeIntro);
window.addEventListener('keydown', event => {
  if (!root.classList.contains('entering')) return;
  if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
  if (['Escape', 'Tab', 'Enter', ' '].includes(event.key)) closeIntro();
});
window.addEventListener('hashchange', closeIntro);
document.addEventListener('visibilitychange', () => { if (document.hidden) closeIntro(); });
reduced.addEventListener('change', closeIntro);
document.getElementById('replay').addEventListener('click', () => {
  if (root.classList.contains('paused')) document.getElementById('pause').click();
  window.scrollTo({top: 0, behavior: 'instant'});
  play();
});
if (root.classList.contains('entering')) play();
