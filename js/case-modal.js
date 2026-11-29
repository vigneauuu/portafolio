import { $ } from './dom.js';

const CASE_META = {
  teclea: {
    kicker: '01 · Mecanografía web · En producción',
    title: 'Teclea.io',
    liveUrl: 'https://teclea-io.vercel.app',
    liveLabel: 'Abrir aplicación',
    note: 'Código privado'
  },
  dns: {
    kicker: '02 · Práctica laboral · Redes',
    title: 'DNS protector',
    liveUrl: 'https://github.com/vigneauuu/Practica_DNS_VPN',
    liveLabel: 'Ver estudio y código',
    note: '43.840 consultas medidas'
  },
  orsay: {
    kicker: '03 · Sistema en uso · Solo LAN',
    title: 'Jellyfin en Samsung Orsay',
    liveUrl: null,
    liveLabel: '',
    note: 'Red local doméstica'
  },
  notas: {
    kicker: '04 · Herramienta estudiantil · En producción',
    title: 'Notas UDP',
    liveUrl: 'https://vigneauuu.github.io/notas-udp/',
    liveLabel: 'Abrir calculadora',
    repoUrl: 'https://github.com/vigneauuu/notas-udp',
    note: '100 % client-side'
  }
};

export function initCaseModal() {
  const modal = $('#case-modal');
  const kickerEl = $('#case-kicker');
  const titleEl = $('#case-title');
  const actionsEl = $('#case-actions');
  const closeBtn = $('#case-close');
  if (!modal) return;

  const panels = [...modal.querySelectorAll('[data-case-panel]')];

  function openCase(id) {
    const meta = CASE_META[id];
    if (!meta) return;

    for (const panel of panels) {
      panel.hidden = panel.dataset.casePanel !== id;
    }
    if (kickerEl) kickerEl.textContent = meta.kicker;
    if (titleEl) titleEl.textContent = meta.title;

    if (actionsEl) {
      const links = [];
      if (meta.liveUrl) {
        links.push(
          `<a class="pill primary pill-sm" href="${meta.liveUrl}" target="_blank" rel="noopener noreferrer">${meta.liveLabel} <svg class="icon" aria-hidden="true"><use href="#arrow-up-right"/></svg></a>`
        );
      }
      if (meta.repoUrl) {
        links.push(
          `<a class="pill pill-sm" href="${meta.repoUrl}" target="_blank" rel="noopener noreferrer">GitHub <svg class="icon" aria-hidden="true"><use href="#arrow-up-right"/></svg></a>`
        );
      }
      if (!meta.liveUrl && meta.note) {
        links.push(`<span class="quiet-note mono">${meta.note}</span>`);
      }
      actionsEl.innerHTML = links.join('');
    }

    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    document.body.classList.add('modal-open');
  }

  function closeCase() {
    if (modal.open) modal.close();
  }

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-open-case]');
    if (!trigger) return;
    // Allow direct external links inside cards to behave normally
    if (event.target.closest('a[href]')) return;
    openCase(trigger.dataset.openCase);
  });

  // Allow keyboard activation on interactive card headers/triggers
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const trigger = event.target.closest('[data-open-case]');
    if (!trigger || trigger.tagName === 'BUTTON' || trigger.tagName === 'A') return;
    event.preventDefault();
    openCase(trigger.dataset.openCase);
  });

  closeBtn?.addEventListener('click', closeCase);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeCase();
  });
  modal.addEventListener('close', () => {
    document.body.classList.remove('modal-open');
  });
}
