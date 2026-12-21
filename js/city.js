import { playSignature, stopSignature } from './signature.js?v=0799a57e467e';
import { $ } from './dom.js?v=eda65346e763';

export function initCity() {
  const hero = $('.intro-hero');
  const stars = $('.stars');
  const night = $('#night');
  const pause = $('#pause');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  $('.scene-settings').hidden = false;

  // Santiago observes daylight saving time. Use the city's time zone on every device.
  const clock = new Intl.DateTimeFormat('es-CL', {
    timeZone: 'America/Santiago', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  function updateClock() {
    $('#local-time').textContent = clock.format(new Date());
  }
  updateClock();
  setInterval(updateClock, 15000);

  for (let i = 0; i < 32; i++) {
    const star = document.createElement('i');
    star.style.left = Math.random() * 99 + '%';
    star.style.top = Math.random() * 25 + '%';
    star.style.setProperty('--s', i % 5 ? '1px' : '2px');
    star.style.animationDelay = (-Math.random() * 8) + 's';
    stars.append(star);
  }
  const city = $('.city');
  const sky = $('.celestial');
  const signature = $('#signature');
  function showSignature() {
    if (motion.matches || document.hidden || root.classList.contains('paused') || root.classList.contains('entering')) return;
    finishEclipse();
    playSignature(hero);
  }
  signature.addEventListener('click', showSignature);
  hero.addEventListener('click', event => {
    if (event.target === hero && !$('.signature', hero)) showSignature();
  });
  function clearSky() {
    if ($('.signature', hero)) stopSignature();
    finishEclipse();
  }
  motion.addEventListener('change', clearSky);
  document.addEventListener('mv-motion', clearSky);
  document.addEventListener('visibilitychange', clearSky);
  window.addEventListener('hashchange', clearSky);
  window.addEventListener('resize', clearSky);

  // El sol y la luna son un atajo al mismo botón accesible del paisaje.
  sky.title = night.title;
  sky.addEventListener('click', () => night.click());
  function finishEclipse() { $('.eclipse', city)?.remove(); }
  night.addEventListener('click', () => {
    clearSky();
    const enabled = hero.classList.toggle('night');
    night.setAttribute('aria-pressed', String(enabled));
    night.title = sky.title = enabled ? 'Volver al atardecer' : 'Ver Santiago de noche';
    if (motion.matches || root.classList.contains('paused')) return;
    const eclipse = document.createElement('div');
    eclipse.className = 'eclipse';
    eclipse.append(document.createElement('i'));
    eclipse.addEventListener('animationend', event => {
      if (event.animationName === 'eclipse-open') eclipse.remove();
    });
    city.append(eclipse);
  });
  pause.addEventListener('click', () => {
    const stopped = root.classList.toggle('paused');
    pause.setAttribute('aria-pressed', String(stopped));
    signature.disabled = stopped;
    pause.title = stopped ? 'Reanudar movimiento' : 'Pausar movimiento';
    document.dispatchEvent(new Event('mv-motion'));
  });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motion.matches || root.classList.contains('paused')) return;
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty('--pan', (0.5 - event.clientX / rect.width) * 18 + 'px');
    hero.style.setProperty('--rise', (0.5 - (event.clientY - rect.top) / rect.height) * 8 + 'px');
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--pan');
    hero.style.removeProperty('--rise');
  });
  new IntersectionObserver(([entry]) => {
    hero.classList.toggle('offscreen', !entry.isIntersecting);
    if (!entry.isIntersecting) clearSky();
  }, { rootMargin: '-80px 0px 0px 0px' }).observe(hero);
  initMusic();
}

// A short original loop. Only create the audio graph after a click.
function initMusic() {
  const button = $('.audio-switch');
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  button.hidden = false;
  const chords = [[50,57,61,66],[45,52,56,61],[47,54,57,62],[43,50,54,59]];
  const melody = [76,0,73,0,0,69,71,0,73,0,0,76,0,73,0,0,74,0,73,0,69,0,66,0,67,0,71,0,0,69,0,0];
  let audio, master, timer, next, step, enabled = false;
  function play(note, t, duration, volume, wave) {
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.type = wave;
    tone.frequency.value = 440 * 2 ** ((note - 69) / 12);
    envelope.gain.setValueAtTime(0, t);
    envelope.gain.linearRampToValueAtTime(volume,t+.025);
    envelope.gain.exponentialRampToValueAtTime(.0001,t+duration);
    tone.connect(envelope).connect(master);
    tone.start(t);
    tone.stop(t+duration+.01);
  }
  function schedule() {
    while (next < audio.currentTime + .4) {
      const chord = chords[Math.floor(step / 8) % 4];
      if (step % 4 === 0) play(chord[0]-12, next, 1.1, .2, 'sine');
      play(chord[[0,1,2,1,3,2,1,2][step%8]],next,.65,.07,'triangle');
      if (melody[step]) play(melody[step],next,.75,.018,'square');
      step = (step + 1) % melody.length;
      next += .205;
    }
  }
  function sync() {
    clearInterval(timer);
    if (!audio) return;
    if (!enabled || document.hidden) {
      audio.suspend();
      return;
    }
    audio.resume();
    next = audio.currentTime + .05;
    schedule();
    timer = setInterval(schedule,150);
  }
  button.addEventListener('click', () => {
    if (!audio) {
      audio = new Audio();
      master = audio.createGain();
      master.gain.value = .52;
      master.connect(audio.destination);
      step = 0;
    }
    enabled = !enabled;
    button.title = enabled ? 'Silenciar música' : 'Activar música';
    button.setAttribute('aria-pressed', String(enabled));
    sync();
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => { clearInterval(timer); audio?.suspend(); });
  window.addEventListener('pageshow', sync);
}
