import { PROJECTS, CATEGORIES } from './data.js';
import { createParticleField } from './molecules.js';

const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#${name}"/></svg>`;

const covers = {
  'teclea-io': 'teclea',
  'practica-dns': 'dns',
  'notas-udp': 'notas'
};

function projectCard(project) {
  return `<article class="project-card">
    <div class="project-image"><img src="./assets/${covers[project.id]}.webp" alt="" width="960" height="640" decoding="async"></div>
    <p class="project-label meta">${escapeHTML(project.categoryLabel)}</p>
    <div class="project-title-line">
      <h3><button type="button" class="project-trigger" data-project="${escapeHTML(project.id)}" aria-haspopup="dialog">${escapeHTML(project.title)}</button></h3>
      <span class="round open-icon" aria-hidden="true">${icon('arrow-right')}</span>
    </div>
    <p class="project-summary">${escapeHTML(project.summary)}</p>
  </article>`;
}

function projectRow(project) {
  return `<button type="button" class="project-row" data-project="${escapeHTML(project.id)}" aria-haspopup="dialog">
    <span class="row-title">${escapeHTML(project.title)}</span>
    <span class="row-type">${escapeHTML(project.categoryLabel)}</span>
    <span class="round open-icon" aria-hidden="true">${icon('arrow-right')}</span>
  </button>`;
}

const filters = $('#filters');
const results = $('#project-results');

function filterProjects(category) {
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.category === category));
  }
  const projects = PROJECTS.filter(project => category === 'all' || project.category === category);
  $('#project-count').textContent = `(${projects.length})`;
  const featured = projects.filter(project => covers[project.id]);
  const others = projects.filter(project => !covers[project.id]);
  const grid = featured.length ? `<div class="project-grid">${featured.map(projectCard).join('')}</div>` : '';
  let archive = others.length ? `<div class="archive">${others.map(projectRow).join('')}</div>` : '';
  if (archive && category === 'all') {
    archive = `<details class="more-projects"><summary>
      <span class="more-label">Ver ${others.length} proyectos más</span><span class="less-label">Ver menos proyectos</span>${icon('chevron')}</summary>${archive}</details>`;
  }
  results.innerHTML = grid + archive;
}

filters.innerHTML = CATEGORIES.map(category => `<button type="button" class="filter" data-category="${escapeHTML(category.id)}" aria-controls="project-results">${escapeHTML(category.label)}</button>`).join('');
filters.addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (button) filterProjects(button.dataset.category);
});
filterProjects('all');

const dialog = $('#project-dialog');
let projectField;

function openProject(project) {
  $('#dialog-title').textContent = project.title;
  $('#dialog-meta').textContent = `${project.categoryLabel} · ${project.year}`;
  $('#dialog-detail').textContent = project.detail;
  $('#dialog-stack').innerHTML = project.stack.map(item => `<li>${escapeHTML(item)}</li>`).join('');
  const links = [];
  if (project.liveUrl) links.push({ label: 'Abrir aplicación', url: project.liveUrl });
  if (project.repoUrl) links.push({ label: 'Ver en GitHub', url: project.repoUrl });
  links.push(...(project.extraLinks || []));
  const note = project.repoNote ? `<small>${escapeHTML(project.repoNote)}</small>` : '';
  $('#dialog-links').innerHTML = links.map((link, index) =>
    `<a class="pill${index === 0 ? ' primary' : ''}" href="${escapeHTML(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(link.label)} ${icon('arrow-up-right')}</a>`
  ).join('') + note;
  $('#project-fallback').textContent = project.word;
  dialog.showModal();
  dialog.scrollTop = 0;
  projectField = createParticleField($('#project-field'), { text: project.word });
}

results.addEventListener('click', event => {
  const button = event.target.closest('[data-project]');
  const project = button && PROJECTS.find(item => item.id === button.dataset.project);
  if (project) openProject(project);
});
$('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  projectField?.destroy();
  projectField = null;
  $('#project-field').removeAttribute('data-ready');
});

const forms = [
  { name: 'Nudo toroidal', shape: 'knot' },
  { name: 'Matías Vigneau', text: 'MATÍAS VIGNEAU' },
  ...PROJECTS.map(project => ({ name: project.title, text: project.word }))
];
const heroField = createParticleField($('#hero-field'), forms[0]);
let formIndex = 0;
const pad = value => String(value).padStart(2, '0');

function selectForm(index) {
  formIndex = (index + forms.length) % forms.length;
  const form = forms[formIndex];
  heroField.setForm(form);
  $('#field-index').textContent = `${pad(formIndex + 1)} / ${pad(forms.length)}`;
  $('#field-name').textContent = form.name;
}
$('#field-index').textContent = `01 / ${pad(forms.length)}`;
$('#field-prev').addEventListener('click', () => selectForm(formIndex - 1));
$('#field-next').addEventListener('click', () => selectForm(formIndex + 1));
$('.form-nav').addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    selectForm(formIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

function bindCopy(button, source, status, success, fallback) {
  let timer;
  button.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      status.textContent = success;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = fallback;
    }
    timer = setTimeout(() => { status.textContent = ''; }, 3200);
  });
}

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado para copiar');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado para copiar');
