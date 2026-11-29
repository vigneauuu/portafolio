import {
  PROFILE,
  TELEMETRY,
  CATEGORIES,
  PROJECTS,
  STACK_GROUPS,
  EDUCATION,
  CERTIFICATIONS,
  FOCUS_TRACKS
} from './data.js';
import { createMolecularHero } from './molecules.js';

const $ = s => document.querySelector(s);
const esc = s =>
  String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

let activeCategory = 'all';
let toastTimer = null;

function showToast(msg) {
  const host = $('#toast-host');
  if (!host) return;
  clearTimeout(toastTimer);
  host.innerHTML = `<div class="toast" role="status">${esc(msg)}</div>`;
  toastTimer = setTimeout(() => {
    const t = host.querySelector('.toast');
    if (t) t.classList.add('toast-out');
    setTimeout(() => {
      if (host.querySelector('.toast-out')) host.innerHTML = '';
    }, 240);
  }, 2600);
}

// Cursor-Proximity Border Illumination Engine (Linear / Raycast style)
// Tracks mouse position in a single rAF loop so nearby cards light up their borders seamlessly.
function initSpotlightEngine() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  const gridEl = $('#ambient-grid');
  let latestX = -1000;
  let latestY = -1000;
  let scheduled = false;

  function flushSpotlight() {
    scheduled = false;
    if (gridEl) {
      gridEl.style.setProperty('--cx', `${latestX}px`);
      gridEl.style.setProperty('--cy', `${latestY}px`);
    }
    const cards = document.querySelectorAll('.glow-card');
    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const rect = card.getBoundingClientRect();
      // Only compute proximity glow for cards near the viewport
      if (rect.bottom < -350 || rect.top > window.innerHeight + 350) continue;
      card.style.setProperty('--mx', `${(latestX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--my', `${(latestY - rect.top).toFixed(1)}px`);
    }
  }

  window.addEventListener(
    'pointermove',
    e => {
      latestX = e.clientX;
      latestY = e.clientY;
      if (!scheduled) {
        scheduled = true;
        requestAnimationFrame(flushSpotlight);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    'scroll',
    () => {
      if (latestX > -500 && !scheduled) {
        scheduled = true;
        requestAnimationFrame(flushSpotlight);
      }
    },
    { passive: true }
  );
}

function renderTelemetry() {
  const host = $('#telemetry-strip');
  if (!host) return;
  host.innerHTML = TELEMETRY.map(
    item => `<div class="glow-card telemetry-card">
      <div class="glow-surface telemetry-inner">
        <strong class="telemetry-value">${esc(item.value)}</strong>
        <span class="telemetry-label">${esc(item.label)}</span>
        <small class="telemetry-sub">${esc(item.sub)}</small>
      </div>
    </div>`
  ).join('');
}

function renderFilters() {
  const bar = $('#filter-bar');
  if (!bar) return;
  bar.innerHTML = CATEGORIES.map(
    c =>
      `<button type="button" role="tab" aria-selected="${activeCategory === c.id}" class="filter-btn ${activeCategory === c.id ? 'active' : ''}" data-category="${c.id}">${esc(c.label)}</button>`
  ).join('');
}

function renderProjects() {
  const grid = $('#projects-grid');
  if (!grid) return;
  const visible = activeCategory === 'all' ? PROJECTS : PROJECTS.filter(p => p.category === activeCategory);

  grid.innerHTML = visible
    .map((p, idx) => {
      const isLive = !!p.liveUrl;
      // Symmetrical 6-col Bento layout on "Todos": 2 wide (3+3) + 3 medium (2+2+2) + 2 wide (3+3) = 7
      const isBottomPair = activeCategory === 'all' && visible.length === 7 && idx >= 5;
      const featuredClass =
        (p.featured && activeCategory === 'all') || isBottomPair ? 'bento-wide' : '';
      return `<article class="glow-card project-card ${featuredClass}" data-project-id="${esc(p.id)}">
        <div class="glow-surface project-inner">
          <div class="project-top">
            <span class="project-cat">${esc(p.categoryLabel)}</span>
            <span class="project-status ${isLive ? 'is-live' : ''}">${isLive ? '<i class="live-dot"></i>' : ''}${esc(p.status)}</span>
          </div>
          <h3 class="project-title">${esc(p.title)}</h3>
          <p class="project-subtitle">${esc(p.subtitle)}</p>
          <p class="project-summary">${esc(p.summary)}</p>
          <div class="chip-row">
            ${p.stack.slice(0, 5).map(s => `<span class="tech-chip">${esc(s)}</span>`).join('')}
            ${p.stack.length > 5 ? `<span class="tech-chip tech-chip-muted">+${p.stack.length - 5}</span>` : ''}
          </div>
          <div class="project-actions">
            <button type="button" class="card-btn card-btn-primary" data-open-project="${esc(p.id)}">Ver arquitectura →</button>
            ${
              p.liveUrl
                ? `<a class="card-btn card-btn-live" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Abrir en vivo ↗</a>`
                : ''
            }
            ${
              p.repoUrl
                ? `<a class="card-btn" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">GitHub ↗</a>`
                : ''
            }
          </div>
        </div>
      </article>`;
    })
    .join('');
}

function renderStack() {
  const grid = $('#stack-grid');
  if (!grid) return;
  grid.innerHTML = STACK_GROUPS.map(
    g => `<section class="glow-card stack-card">
      <div class="glow-surface stack-inner">
        <div class="stack-head">
          <h3>${esc(g.title)}</h3>
          <span class="mono-badge">${esc(g.tag)}</span>
        </div>
        <p class="stack-desc">${esc(g.description)}</p>
        <div class="chip-row">
          ${g.items.map(item => `<span class="tech-chip">${esc(item)}</span>`).join('')}
        </div>
      </div>
    </section>`
  ).join('');
}

function renderTrajectory() {
  const grid = $('#trajectory-grid');
  if (!grid) return;

  const certHtml =
    CERTIFICATIONS.length > 0
      ? CERTIFICATIONS.map(
          c => `<div class="focus-item">
            <div class="focus-top"><b>${esc(c.title)}</b><span class="mono-badge">${esc(c.year)}</span></div>
            <p>${esc(c.issuer)}${c.url ? ` · <a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">Verificar ↗</a>` : ''}</p>
          </div>`
        ).join('')
      : `<div class="cert-honest-note">
          <span class="mono-badge">ESPACIO VERIFICABLE</span>
          <p>Aún sin certificaciones externas formales — prefiero mostrar proyectos funcionando en producción y código auditable en lugar de rellenar con insignias vacías. Próximas certificaciones en ruta se integrarán aquí.</p>
        </div>
        <div class="focus-list">
          ${FOCUS_TRACKS.map(
            f => `<div class="focus-item">
              <div class="focus-top"><b>${esc(f.title)}</b><span class="focus-status">${esc(f.status)}</span></div>
              <p>${esc(f.detail)}</p>
            </div>`
          ).join('')}
        </div>`;

  grid.innerHTML = `<section class="glow-card trajectory-card">
      <div class="glow-surface trajectory-inner">
        <div class="stack-head">
          <h3>Formación &amp; Experiencia</h3>
          <span class="mono-badge">ACADEMIA · PRÁCTICA</span>
        </div>
        <div class="timeline">
          ${EDUCATION.map(
            e => `<div class="timeline-item">
              <span class="timeline-period">${esc(e.period)}</span>
              <h4>${esc(e.role)}</h4>
              <span class="timeline-org">${esc(e.org)}</span>
              <p>${esc(e.detail)}</p>
            </div>`
          ).join('')}
        </div>
      </div>
    </section>
    <section class="glow-card trajectory-card">
      <div class="glow-surface trajectory-inner">
        <div class="stack-head">
          <h3>Certificaciones &amp; Líneas de Enfoque</h3>
          <span class="mono-badge">EN RUTA</span>
        </div>
        ${certHtml}
      </div>
    </section>`;
}

function openProjectModal(projectId) {
  const p = PROJECTS.find(x => x.id === projectId);
  const modal = $('#project-modal');
  if (!p || !modal) return;

  $('#modal-category').textContent = `${p.categoryLabel} · ${p.year}`;
  $('#modal-title').textContent = p.title;
  $('#modal-body').innerHTML = `
    <p class="modal-lead">${esc(p.summary)}</p>
    <div class="modal-two-col">
      <div class="modal-block">
        <h4>Problema</h4>
        <p>${esc(p.problem)}</p>
      </div>
      <div class="modal-block">
        <h4>Enfoque técnico</h4>
        <p>${esc(p.solution)}</p>
      </div>
    </div>
    <div class="modal-block">
      <h4>Aspectos clave de arquitectura</h4>
      <ul class="modal-list">
        ${p.highlights.map(h => `<li>${esc(h)}</li>`).join('')}
      </ul>
    </div>
    <div class="modal-block">
      <h4>Stack utilizado</h4>
      <div class="chip-row">${p.stack.map(s => `<span class="tech-chip">${esc(s)}</span>`).join('')}</div>
    </div>
    ${p.repoNote ? `<p class="modal-note">${esc(p.repoNote)}</p>` : ''}
  `;

  const links = [];
  if (p.liveUrl) {
    links.push(
      `<a class="btn btn-emerald" href="${esc(p.liveUrl)}" target="_blank" rel="noopener noreferrer">Abrir aplicación en vivo ↗</a>`
    );
  }
  if (p.repoUrl) {
    links.push(
      `<a class="btn btn-primary" href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer">Ver repositorio en GitHub ↗</a>`
    );
  }
  if (p.extraLinks?.length) {
    for (const ex of p.extraLinks) {
      links.push(
        `<a class="btn btn-ghost" href="${esc(ex.url)}" target="_blank" rel="noopener noreferrer">${esc(ex.label)} ↗</a>`
      );
    }
  }
  $('#modal-foot').innerHTML = links.length ? links.join('') : '<span class="modal-note">Proyecto de infraestructura local privada.</span>';
  modal.showModal();
}

function initScrollSpy() {
  const navLinks = [...document.querySelectorAll('.site-nav .nav-link')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === id));
        }
      }
    },
    { rootMargin: '-35% 0px -55% 0px' }
  );
  sections.forEach(s => observer.observe(s));
}

function initMorphControls(hero) {
  const host = $('#morph-pills');
  const captionEl = $('#molecule-caption');
  if (!host) return;

  function drawPills(activeIdx) {
    host.innerHTML = PROFILE.morphWords
      .map(
        (w, i) =>
          `<button type="button" class="morph-pill ${i === activeIdx ? 'active' : ''}" data-morph-idx="${i}">${esc(w.label)}</button>`
      )
      .join('');
    if (captionEl && PROFILE.morphWords[activeIdx]?.sub) {
      captionEl.textContent = PROFILE.morphWords[activeIdx].sub;
    }
  }

  drawPills(0);
  host.addEventListener('click', e => {
    const btn = e.target.closest('[data-morph-idx]');
    if (!btn) return;
    const idx = Number(btn.dataset.morphIdx);
    hero.setWord(idx);
    drawPills(idx);
  });
}

function bindEvents() {
  document.addEventListener('click', e => {
    const filterBtn = e.target.closest('[data-category]');
    if (filterBtn) {
      activeCategory = filterBtn.dataset.category;
      renderFilters();
      renderProjects();
      return;
    }

    const openBtn = e.target.closest('[data-open-project]');
    if (openBtn) {
      openProjectModal(openBtn.dataset.openProject);
      return;
    }
  });

  $('#modal-close')?.addEventListener('click', () => $('#project-modal')?.close());
  $('#project-modal')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  });

  $('#copy-email-btn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      const btn = $('#copy-email-btn');
      if (btn) {
        btn.textContent = '✓ Copiado';
        setTimeout(() => {
          btn.textContent = 'Copiar';
        }, 1800);
      }
      showToast('Correo copiado al portapapeles.');
    } catch {
      showToast(`Correo: ${PROFILE.email}`);
    }
  });
}

function boot() {
  renderTelemetry();
  renderFilters();
  renderProjects();
  renderStack();
  renderTrajectory();
  bindEvents();
  initSpotlightEngine();
  initScrollSpy();

  const canvas = $('#molecule-canvas');
  if (canvas) {
    const hero = createMolecularHero(canvas, PROFILE.morphWords);
    initMorphControls(hero);
  }
}

boot();
