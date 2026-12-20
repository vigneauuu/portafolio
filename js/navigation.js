import { $ } from './dom.js?v=eda65346e763';

const github = 'https://github.com/vigneauuu/';
const projects = {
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
  htmlcss: ["La interfaz de Teclea y el portafolio usan HTML y CSS adaptable.","teclea"],
  bootstrap: ["La tienda utiliza Bootstrap 5 para organizar formularios y catálogo.","frontend"],
  fetch: ["El frontend consulta la API REST y transforma las respuestas JSON en elementos del DOM.","frontend"],
  swagger: ["La API documenta rutas, operaciones y contratos en api.yaml y Swagger UI.","store"],
  typescript: ["Teclea contiene el esquema de datos y la entrada Worker en TypeScript.","teclea"],
  drizzle: ["Teclea define usuarios, sesiones, intentos y duelos con tablas y migraciones versionadas.","teclea"],
  sqlite: ["La práctica guarda mediciones en SQLite; Teclea utiliza bases de datos compatibles con SQLite.","dns"],
  handlb: ["En las entregas web iniciales utilicé plantillas Handlebars con Express.","code"],
  workers: ["Teclea incluye una arquitectura de ejecución Worker y base D1 compatible.","teclea"],
  turso: ["La versión pública de Teclea en Vercel utiliza almacenamiento persistente libSQL.","teclea"],
  compose: ["El laboratorio AMQP orquesta broker, emisor y receptor en una red Docker.","queue"],
  amqp: ["El laboratorio usa clientes Python Pika para publicar y consumir mensajes AMQP.","queue"],
  jellyfin: ["Configuré un servidor de medios Linux para reproducir contenido en mi TV.","tv"],
  dnstools: ["pdns-lab declara estas dependencias para las consultas DNS y HTTP.","dns"],
  dohdot: ["Mi práctica compara transportes DNS y documenta validación DNSSEC.","dns"],
  scapy: ["El laboratorio AMQP incluye un sniffer básico para observar tráfico en el entorno de pruebas.","queue"],
  jwt: ["La API de tienda incluye bibliotecas de autenticación y gestión de credenciales.","store"],
  ssh: ["Configuré un servidor SSH en Docker para analizar la negociación del protocolo.","ssh"],
  crypto: ["El laboratorio de criptografía combina estas técnicas y comprueba autenticidad en Python.","ssh"],
  burp: ["En el laboratorio académico analicé respuestas HTTP de autenticación en un entorno local.","http"],
  latex: ["El informe de mi práctica y los laboratorios se documentaron con LaTeX.","dns"],
  javascript: ['Programé la guía de dedos y las lecciones interactivas de Teclea.io.', 'teclea'],
  nodejs: ['Trabajé en el servidor de la tienda, desde las rutas hasta la autenticación.', 'store'],
  express: ['Usé Express para conectar las rutas de la API con sus controladores.', 'store'],
  python: ['Desarrollé pdns-lab en Python para medir y comparar filtros parentales.', 'dns'],
  postgresql: ['En la tienda usamos PostgreSQL para guardar los datos del catálogo.', 'store'],
  cplusplus: ['Practiqué programación y estructuras de datos con C++ en la UDP.', 'code'],
  java: ['Resolví ejercicios de programación en Java durante la carrera.', 'code'],
  linux: ['Monté un servidor de medios en mi PC con Linux para ver películas en la tele.', 'tv'],
  bash: ['Uso Bash para automatizar tareas en mi servidor de casa.', 'tv'],
  docker: ['Monté un servidor SSH en un contenedor para estudiar cómo se establece la conexión.', 'ssh'],
  rabbitmq: ['Probamos el envío y la recepción de mensajes en una cola con RabbitMQ.', 'queue'],
  ffmpeg: ['Preparé los archivos de video y audio para reproducirlos directamente en mi TV.', 'tv'],
  systemd: ['Configuré Jellyfin como servicio de usuario en Linux con systemd.', 'tv'],
  wireshark: ['Analicé la negociación de una conexión SSH en Wireshark.', 'ssh'],
  pytest: ['Escribí 36 pruebas unitarias para mi herramienta de medición de DNS.', 'dns'],
  dns: ['Comparé 20 perfiles DNS de nueve proveedores desde una red residencial chilena.', 'dns']
};

function initTools() {
  const panel = $('.tool-detail');
  const buttons = document.querySelectorAll('[data-tool]');
  function select(key) {
    const [description, id] = examples[key];
    const [label, url] = projects[id];
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.tool === key));
    const name = document.createElement('strong');
    name.textContent = $('[aria-pressed=true][data-tool]').textContent.trim();
    $('p', panel).replaceChildren(name, ' · ' + description);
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
      // En pantallas muy bajas el detalle no se fija bajo la cabecera.
      if (panel.getBoundingClientRect().top < $('.site-header').offsetHeight - 1) {
        panel.scrollIntoView({block:'start'});
      }
    });
  }
  select('python');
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
  const sections = [...menu.querySelectorAll('a')].map(link => [link, $(link.hash)]);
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
    document.title = next ? $('h1', next).textContent + ' · Matías Vigneau' : title;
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
