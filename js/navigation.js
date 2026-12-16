import { $ } from './dom.js?v=eda65346e763';

const github = 'https://github.com/vigneauuu/';
const projects = {
  teclea: ['Probar Teclea.io', '#proyecto-teclea'],
  dns: ['Ver investigación', '#proyecto-dns'],
  tv: ['Ver MatiFlix', '#proyecto-orsay'],
  ssh: ['Ver laboratorio', github + 'lab4-criptografia-ssh-aesgcm']
};

const examples = {
  javascript: ['Programé la guía de dedos y las lecciones interactivas de Teclea.io.', 'teclea'],
  python: ['Desarrollé pdns-lab en Python para medir y comparar filtros parentales.', 'dns'],
  htmlcss: ['La interfaz de Teclea.io, Notas UDP y este portafolio usan HTML y CSS adaptable.', 'teclea'],
  sqlite: ['La práctica guarda mediciones en SQLite; Teclea.io utiliza bases de datos compatibles con SQLite.', 'dns'],
  linux: ['Monté un servidor de medios en mi PC con Linux para ver películas en la tele.', 'tv'],
  bash: ['Uso Bash para automatizar tareas en mi servidor de casa.', 'tv'],
  jellyfin: ['Configuré un servidor de medios Linux para reproducir contenido en mi TV.', 'tv'],
  ffmpeg: ['Preparé los archivos de video y audio para reproducirlos directamente en mi TV.', 'tv'],
  dns: ['Comparé 20 perfiles DNS de nueve proveedores desde una red residencial chilena.', 'dns'],
  wireshark: ['Analicé la negociación de una conexión SSH en Wireshark.', 'ssh'],
  pytest: ['Escribí 36 pruebas unitarias para mi herramienta de medición de DNS.', 'dns'],
  docker: ['Monté un servidor SSH en un contenedor para estudiar cómo se establece la conexión.', 'ssh']
};

function initTools() {
  const panel = $('.tool-detail');
  const buttons = document.querySelectorAll('[data-tool]');
  function select(key) {
    const [description, id] = examples[key];
    const [label, url] = projects[id];
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.tool === key));
    $('p', panel).textContent = description;
    const link = $('a', panel);
    link.textContent = label + (url.startsWith('#') ? ' →' : ' ↗');
    link.href = url;
    link.target = url.startsWith('#') ? '_self' : '_blank';
    link.rel = 'noopener noreferrer';
    panel.hidden = false;
  }
  for (const b of buttons) {
    b.addEventListener('click', () => {
      select(b.dataset.tool);
      if (panel.getBoundingClientRect().top < $('.site-header').offsetHeight) {
        panel.scrollIntoView({block:'start'});
      }
    });
  }
  select('javascript');
}

export function initNavigation() {
  const header = $('.site-header');
  const menu = $('#menu');
  const toggle = $('.menu-toggle');
  const sections = [...menu.querySelectorAll('a')].map(link => [link, $(link.hash)]);
  const title = document.title;
  const progress = $('.scroll-track');
  let activeCase;
  let activeLink;

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', open);
  }

  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  header.addEventListener('focusout', event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });

  function update() {
    const length = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--read', length > 0 ? Math.min(1, Math.max(0, scrollY / length)) : 0);
    header.classList.toggle('solid', !!activeCase || scrollY > 24);
    const line = header.offsetHeight + 70;
    let current = activeCase ? sections[0][0] : null;
    if (!activeCase) {
      for (const [link, area] of sections) {
        if (area.getBoundingClientRect().top <= line) current = link;
      }
    }
    if (current === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    current?.setAttribute('aria-current', 'location');
    activeLink = current;
  }

  // Preserve native fragment history and let CSS switch views before measuring.
  function route() {
    const target = document.getElementById(location.hash.slice(1));
    const next = target?.closest('article.station');
    const switchView = activeCase !== next;
    activeCase = next;
    document.title = next ? $('h2', next).textContent + ' · Matías Vigneau' : title;
    if (next) document.dispatchEvent(new CustomEvent('mv-case', {detail: next.dataset.station}));
    if (target?.id === 'comparar-dns') target.open = true;
    if (target && (switchView || target.id === 'comparar-dns')) {
      target.scrollIntoView({behavior:'instant', block:'start'});
      if (target === next) next.focus({preventScroll:true});
    }
    setMenu(false);
    update();
  }
  initTools();
  route();
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  new ResizeObserver(update).observe(document.body);
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) {
    for (const box of document.querySelectorAll('.project-small,.stack-group')) {
      box.addEventListener('pointermove', event => {
        const bounds = box.getBoundingClientRect();
        box.style.setProperty('--mx', (event.clientX - bounds.left) + 'px');
        box.style.setProperty('--my', (event.clientY - bounds.top) + 'px');
      });
      box.addEventListener('pointerleave', () => box.style.removeProperty('--mx'));
    }
  }
}
