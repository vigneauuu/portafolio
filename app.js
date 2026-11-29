import {
  PARTICLE_FORMS,
  TYPING_LINES,
  KB_ROWS,
  STRIP_ACCENT,
  FINGER_MAP,
  DNS_CATEGORIES,
  DNS_PROFILES,
  ORSAY_VIEWS,
  ARCHIVE_PROJECTS,
  COURT_CONFIG
} from './data.js';
import { $, bindCopy, escapeHTML } from './js/dom.js';
import { initParticlesUI } from './js/particles-ui.js';
import { initTypingDemo } from './js/typing-demo.js';
import { initDnsExplorer } from './js/dns-explorer.js';
import { initOrsayViewer } from './js/orsay-viewer.js';
import { initCourtDemo } from './js/court-demo.js';
import { initSpotlight } from './js/spotlight.js';
import { initCaseModal } from './js/case-modal.js';

function renderArchive(items) {
  const list = $('#archive-list');
  if (!list || !items?.length) return;

  list.innerHTML = items
    .map(
      item => `<li class="archive-row">
        <span class="archive-year mono">${escapeHTML(item.year)}</span>
        <div class="archive-main">
          <div class="archive-title-row">
            <strong>${escapeHTML(item.title)}</strong>
            <span class="archive-ctx mono">${escapeHTML(item.context)}</span>
          </div>
          <p class="archive-summary">${escapeHTML(item.summary)}</p>
        </div>
        <div class="archive-tags">
          ${item.stack.map(s => `<span class="chip mono">${escapeHTML(s)}</span>`).join('')}
        </div>
        <div class="archive-links">
          <a class="archive-link" href="${escapeHTML(item.url)}" target="_blank" rel="noopener noreferrer">GitHub <svg class="icon" aria-hidden="true"><use href="#arrow-up-right"/></svg></a>
          ${
            item.secondaryUrl
              ? `<a class="archive-link archive-link-sub" href="${escapeHTML(item.secondaryUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.secondaryLabel || 'Ver')} <svg class="icon" aria-hidden="true"><use href="#arrow-up-right"/></svg></a>`
              : ''
          }
        </div>
      </li>`
    )
    .join('');
}

function initScrollSpy() {
  const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
  const sections = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (!sections.length) return;

  const observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const id = '#' + entry.target.id;
          for (const link of links) {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          }
        }
      }
    },
    { rootMargin: '-32% 0px -58% 0px' }
  );

  for (const section of sections) observer.observe(section);
}

renderArchive(ARCHIVE_PROJECTS);
initParticlesUI(PARTICLE_FORMS);
initTypingDemo({
  lines: TYPING_LINES,
  kbRows: KB_ROWS,
  stripAccent: STRIP_ACCENT,
  fingerMap: FINGER_MAP
});
initDnsExplorer({ categories: DNS_CATEGORIES, profiles: DNS_PROFILES });
initOrsayViewer(ORSAY_VIEWS);
initCourtDemo(COURT_CONFIG);
initCaseModal();
initSpotlight();
initScrollSpy();

bindCopy($('#copy-email'), $('#contact-email'), $('#copy-status'), 'Correo copiado', 'Correo seleccionado');
bindCopy($('#copy-discord'), $('#discord-user'), $('#discord-status'), 'Usuario copiado', 'Usuario seleccionado');
