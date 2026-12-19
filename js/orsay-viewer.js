import { $ } from './dom.js?v=eda65346e763';

const hints = {
  catalogo: 'Con las flechas del control de la tele recorro las películas. Pulso OK para abrir una ficha.',
  series: 'Al elegir una serie puedo recorrer las temporadas y abrir cada capítulo con el control remoto.',
  idioma: 'En «Audio y subtítulos» elijo la versión de la película y puedo activar un archivo de subtítulos.'
};

export function initOrsayViewer(views) {
  const image = $('#orsay-image');
  const remote = $('.remote-switch');
  if (!image || !remote) return;
  const station = image.closest('.station');
  const buttons = [...remote.querySelectorAll('[data-orsay]')];
  const dialog = $('.tv-dialog');
  const enlarged = $('.tv-enlarged');
  const preview = $('img', enlarged);
  const zoom = $('.tv-zoom', dialog);
  let selected = 0;
  let magnified = false;

  function showScreen() {
    const button = buttons[selected];
    const key = button.dataset.orsay;
    image.src = views[key].src;
    image.alt = views[key].alt;
    buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    $('#tv-count').textContent = '0' + (selected + 1) + ' / 0' + buttons.length;
    $('.tv-hint').textContent = hints[key];
    if (dialog.open) {
      preview.src = image.src;
      preview.alt = image.alt;
      $('.tv-toolbar span').textContent = button.getAttribute('aria-label') || button.textContent.trim();
      setZoom(magnified);
    }
  }

  function change(index) {
    if (index === selected) return;
    const next = (index + buttons.length) % buttons.length;
    station.dispatchEvent(new CustomEvent('mv-preview', { detail: next }));
    const visible = dialog.open ? preview : image;
    if (!document.documentElement.classList.contains('paused') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      visible.animate([
        { opacity: .12, transform: 'scaleY(.06)' },
        { opacity: .9, transform: 'scaleY(1)', offset: .46 },
        { opacity: 1 }
      ], { duration: 290, easing: 'ease-out' });
    }
  }

  function setZoom(on) {
    magnified = on;
    zoom.setAttribute('aria-pressed', String(on));
    enlarged.scrollLeft = (enlarged.scrollWidth - enlarged.clientWidth) / 2;
    enlarged.scrollTop = (enlarged.scrollHeight - enlarged.clientHeight) / 2;
  }

  function expand() {
    dialog.showModal();
    showScreen();
  }

  station.addEventListener('mv-preview', ({detail}) => {
    selected = detail;
    showScreen();
  });
  buttons.forEach((button, i) => button.addEventListener('click', () => change(i)));
  $('.tv-open').addEventListener('click', expand);
  $('.tv-viewport').addEventListener('click', expand);
  $('.tv-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => setZoom(false));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  zoom.addEventListener('click', () => setZoom(!magnified));
  preview.addEventListener('click', () => setZoom(!magnified));
  for (const button of dialog.querySelectorAll('[data-channel]')) {
    button.addEventListener('click', () => change(selected + Number(button.dataset.channel)));
  }
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });

  for (const panel of [$('.tv-frame'), dialog]) {
    panel.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key) || event.altKey || event.metaKey) return;
      event.preventDefault();
      change(selected + (event.key === 'ArrowLeft' ? -1 : 1));
      if (remote.contains(event.target)) buttons[selected].focus({preventScroll:true});
    });
  }

  const stages = [...$('.signal-stops').querySelectorAll('button')];
  function showStage(current) {
    for (const button of stages) {
      button.setAttribute('aria-pressed', String(button === current));
      document.getElementById(button.getAttribute('aria-controls')).hidden = button !== current;
    }
  }
  for (const button of stages) button.addEventListener('click', () => showStage(button));
  showStage(stages[0]);
}
