import { drawing } from './stack-drawings.js?v=ade1b457f308';
import { $ } from './dom.js?v=eda65346e763';

const github = 'https://github.com/vigneauuu/';
const projects = {
  gallery: ['Ver modelos 3D', '#proyectos'],
  dns: ['Ver investigación', '#proyecto-dns'],
  teclea: ['Probar Teclea.io', '#proyecto-teclea'],
  tv: ['Ver MatiFlix', '#proyecto-orsay'],
  frontend: ['Ver interfaz de la tienda', github + 'Entrega4WEB'],
  store: ['Ver API de la tienda', github + 'Entrega3WEB'],
  code: ['Ver ejercicios', github + 'ProgramacionUdp'],
  queue: ['Ver laboratorio', github + 'RabbitMQ'],
  ssh: ['Ver laboratorio', github + 'lab4-criptografia-ssh-aesgcm'],
  http: ['Ver laboratorio HTTP', github + 'Lab2-Criptografia']
};

const examples = {
  three: ['Uso Three.js para mostrar el router, el teclado y la tele en este portafolio.', 'gallery'],
  vercel: ['La web y la API de Teclea.io se publican en Vercel.', 'teclea'],
  playwright: ['Con Playwright pruebo el registro, una clase y los duelos en Teclea.io.', 'teclea'],
  actions: ['GitHub Actions ejecuta las pruebas de Teclea.io en cada integración a main.', 'teclea'],
  python: ['Programé pdns-lab para medir el bloqueo de sitios con filtros parentales.', 'dns'],
  javascript: ['Sincronicé las manos y las teclas de Teclea.io con cada pulsación.', 'teclea'],
  nodejs: ['La API de Teclea.io valida los intentos y calcula el resultado de cada duelo.', 'teclea'],
  htmlcss: ['Adapté el teclado y las manos de Teclea.io a distintos tamaños de pantalla.', 'teclea'],
  sqlite: ['Guardé las respuestas DNS de cada perfil para poder comparar los filtros.', 'dns'],
  postgresql: ['En la tienda usamos tablas para guardar los productos del catálogo.', 'store'],
  express: ['Conecté las rutas de la tienda con los controladores de la API.', 'store'],
  bootstrap: ['La tienda usa la cuadrícula de Bootstrap para ordenar el catálogo.', 'frontend'],
  fetch: ['La tienda pide productos a la API y actualiza el catálogo con la respuesta.', 'frontend'],
  swagger: ['La tienda expone la documentación de sus rutas en Swagger UI.', 'store'],
  handlb: ['En una primera versión de la tienda usé plantillas para mostrar el carrito.', 'code'],
  cplusplus: ['Resolví ejercicios de programación en C++ durante la carrera.', 'code'],
  java: ['Practiqué árboles AVL y colas de prioridad en los cursos de programación.', 'code'],
  linux: ['Monté el servidor de medios de MatiFlix en mi PC de casa.', 'tv'],
  jellyfin: ['Organicé las películas por idioma para elegir la versión desde la tele.', 'tv'],
  ffmpeg: ['Preparé el audio y el video para reproducirlos directamente en mi TV.', 'tv'],
  systemd: ['Configuré Jellyfin como servicio de usuario en Linux.', 'tv'],
  turso: ['Teclea.io guarda el progreso de las lecciones en una base de datos remota.', 'teclea'],
  docker: ['Levanté un servidor SSH en un contenedor Debian para estudiar la conexión.', 'ssh'],
  compose: ['Configuré las variables del entorno de mensajería para el equipo.', 'queue'],
  rabbitmq: ['Documenté las pruebas del equipo con un emisor y un receptor AMQP.', 'queue'],
  bash: ['Comparé respuestas HTTP en un laboratorio local con scripts de consola.', 'http'],
  dns: ['Comparé 20 perfiles de nueve proveedores desde una red residencial chilena.', 'dns'],
  dohdot: ['Comparé consultas cifradas por HTTPS y TLS con las consultas por UDP y TCP.', 'dns'],
  dnstools: ['Contrasté la respuesta DNS con la del sitio web para identificar bloqueos.', 'dns'],
  pytest: ['Comprobé el funcionamiento de pdns-lab con 36 pruebas unitarias.', 'dns'],
  wireshark: ['Observé cómo el cliente y el servidor negocian una conexión SSH.', 'ssh'],
  ssh: ['Configuré los algoritmos que aceptaba el servidor del laboratorio.', 'ssh'],
  jwt: ['Trabajé en la autenticación de la tienda con tokens y contraseñas protegidas.', 'store'],
  crypto: ['Verifiqué la autenticidad de 40 transacciones de laboratorio en Python.', 'ssh'],
  burp: ['Analicé las respuestas de un formulario de acceso en un entorno local.', 'http'],
  latex: ['Redacté el informe del laboratorio de SSH con sus capturas de Wireshark.', 'ssh']
};

function initTools() {
  const panel = $('.tool-detail');
  const buttons = [...document.querySelectorAll('[data-tool]')];
  const filters = $('.stack-filters');
  const preview = $('.tool-plan', panel);
  const dialog = $('#plan-dialog');
  const slider = $('input', dialog);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const titles = {
    dns: 'Filtros DNS y VPN', teclea: 'Teclea.io', tv: 'MatiFlix', gallery: 'Galería 3D',
    frontend: 'Tienda en línea · Interfaz', store: 'Tienda en línea · API', code: 'Programación UDP',
    queue: 'Mensajería con RabbitMQ', ssh: 'Laboratorio SSH', http: 'Laboratorio HTTP'
  };
  let selected, frame;
  function split(value) {
    slider.value = value;
    dialog.style.setProperty('--split', slider.valueAsNumber / 100);
  }
  function stop() { cancelAnimationFrame(frame); }
  preview.addEventListener('click', () => {
    stop();
    const diagram = $('.plan-image svg', preview).cloneNode(true);
    diagram.setAttribute('viewBox', '-13 -42 266 265');
    $('.plan-image', dialog).replaceChildren(diagram);
    dialog.showModal();
    if (motion.matches || document.documentElement.classList.contains('paused')) return split(100);
    split(0);
    const start = performance.now();
    function unfold(now) {
      const t = Math.min(1, Math.max(0, (now - start) / 760));
      split(100 * t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(unfold);
    }
    frame = requestAnimationFrame(unfold);
  });
  slider.addEventListener('pointerdown', stop);
  slider.addEventListener('input', () => { stop(); split(slider.value); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    stop();
    $('.plan-image', dialog).replaceChildren();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('button')) dialog.close();
  });
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
  motion.addEventListener('change', stop);
  document.addEventListener('mv-motion', stop);
  function select(button) {
    selected = button;
    const key = button.dataset.tool;
    const [description, id] = examples[key];
    const [label, url] = projects[id];
    const related = [];
    for (const b of buttons) {
      const same = examples[b.dataset.tool][1] === id;
      b.setAttribute('aria-pressed', String(b === selected));
      b.classList.toggle('same-project', same && b !== selected);
      if (same) related.push(b.textContent.trim());
    }
    if (dialog.showModal) {
      preview.hidden = false;
      preview.setAttribute('aria-label', 'Ver por piezas · ' + titles[id]);
      $('.plan-image', preview).innerHTML = drawing(id);
      $('#plan-title').textContent = titles[id];
      $('#plan-tools').textContent = related.join(' · ');
    }
    const name = document.createElement('strong');
    name.textContent = button.textContent.trim();
    $('p', panel).replaceChildren(name, ' · ' + description);
    const link = $('a', panel);
    $('span', link).textContent = label;
    $('use', link).setAttribute('href', url.startsWith('#') ? '#arrow-right' : '#arrow-up-right');
    link.href = url;
    link.target = url.startsWith('#') ? '_self' : '_blank';
    link.rel = 'noopener noreferrer';
    panel.hidden = false;
  }
  for (const b of buttons) {
    b.addEventListener('click', () => {
      select(b);
      // En pantallas muy bajas el detalle no se fija bajo la cabecera.
      if (panel.getBoundingClientRect().top < $('.site-header').offsetHeight - 1) {
        panel.scrollIntoView({block:'start'});
      }
    });
  }
  // El filtro describe el ejemplo enlazado, sin atribuir un nivel de dominio.
  for (const filter of filters.children) {
    filter.addEventListener('click', () => {
      const use = filter.dataset.use;
      for (const option of filters.children) option.setAttribute('aria-pressed', String(option === filter));
      for (const button of buttons) {
        const project = examples[button.dataset.tool][1];
        const group = ['dns', 'teclea', 'tv', 'gallery'].includes(project) ? 'featured' : 'academic';
        button.closest('li').hidden = use !== 'all' && group !== use;
      }
      if (selected.closest('li').hidden) select(buttons.find(b => !b.closest('li').hidden));
    });
  }
  select($('[data-tool="python"]'));
  const reveal = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .65) return;
    panel.classList.add('in-view');
    reveal.disconnect();
  }, { threshold: .65 });
  reveal.observe(panel);
  $('[data-use="featured"]', filters).click();
  filters.hidden = false;
}

// A fragment records the last link, not where the reader stopped scrolling.
// Keep the bookmark on this history entry only, including after tab eviction.
function initReadingPosition() {
  let leaving = false;
  let saved = history.state?.mvReading;
  function remember() {
    if (leaving || saved) return;
    const sections = document.querySelectorAll('.home > section[id], article.station, #contacto');
    const anchor = [...sections].find(el => {
      const rect = el.getBoundingClientRect();
      return rect.top <= 0 && rect.bottom > 0;
    });
    saved = {
      url: location.href, y: Math.max(0, scrollY),
      id: anchor?.id, top: anchor?.getBoundingClientRect().top
    };
    history.replaceState({...history.state, mvReading: saved}, '');
  }
  function resume() {
    if (!saved || document.hidden) return;
    const point = saved;
    saved = null;
    const state = {...history.state};
    delete state.mvReading;
    history.replaceState(state, '');
    // Allow WebKit to finish its own fragment scroll before correcting it.
    requestAnimationFrame(() => {
      if (document.hidden || location.href !== point.url) return;
      const anchor = point.id && document.getElementById(point.id);
      const top = anchor?.offsetHeight ? scrollY + anchor.getBoundingClientRect().top - point.top : point.y;
      if (Math.abs(top - scrollY) > 1) window.scrollTo({top, behavior:'instant'});
    });
  }
  // Ordinary navigation and explicit reload fire pagehide before visibilitychange.
  window.addEventListener('pagehide', () => { leaving = true; });
  window.addEventListener('pageshow', () => { leaving = false; resume(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) remember();
    else resume();
  });
}

export function initNavigation() {
  const header = $('.site-header');
  const menu = $('#menu');
  const toggle = $('.menu-toggle');
  const sections = [...menu.querySelectorAll('a[href^="#"]')].map(link => [link, $(link.hash)]);
  const contact = $('.nav-contact');
  const contactSection = $(contact.hash);
  const skip = $('.skip-link');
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
    if (contactSection.getBoundingClientRect().top <= line || (length > 0 && scrollY >= length - 2)) {
      current = contact;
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
    skip.setAttribute('href', next ? '#' + next.id : '#contenido');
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
  initReadingPosition();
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
