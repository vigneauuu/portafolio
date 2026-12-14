import { $, escapeHTML } from './dom.js';
import { DNS_CATEGORIES, DNS_DEFAULTS, DNS_PROFILES, FINGER_MAP, STRIP_ACCENT } from '../data.js';

const typingPhrase = 'cada dedo en su tecla';
const formatRate = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const categoryLabels = {
  adultos_reg: 'Contenido adulto · lista regulada',
  adultos_cand: 'Contenido adulto · muestra A–Z',
  apuestas_subtel: 'Apuestas · Subtel Chile',
  apuestas_cand: 'Apuestas · muestra A–Z',
  armas_verif: 'Sitios de armas',
  educativo_verif: 'Sitios universitarios'
};

export function initHeroDemos(screen, field) {
  const panels = [...screen.querySelectorAll('.micro-panel')];
  const input = $('#micro-type-input', screen);
  const phraseEl = $('#micro-phrase', screen);
  const keyHint = $('#micro-key-hint', screen);
  const typeStatus = $('#micro-type-status', screen);
  const tecleaProject = $('#proyecto-teclea');
  const tecleaTitle = $('#title-teclea', tecleaProject);
  const category = $('#micro-dns-category', screen);
  const dnsResults = $('#micro-dns-results', screen);
  const tv = $('#micro-tv', screen);
  const play = $('#micro-play', screen);
  const orsayStatus = $('#micro-orsay-status', screen);
  const nodes = [...screen.querySelectorAll('.micro-orbit li')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  input.maxLength = typingPhrase.length;
  let active = 'signal';
  let typingTimer;
  let orsayTimer;
  let orsayStep = -1;

  function nextKey() {
    const char = typingPhrase[input.value.length] || '';
    return STRIP_ACCENT[char] || char;
  }

  function renderTyping(completeText = 'Línea lista') {
    const typed = input.value;
    const key = nextKey();
    phraseEl.innerHTML = [...typingPhrase].map((char, index) => {
      const state = index < typed.length ? (typed[index] === char ? 'is-done' : 'is-error') : index === typed.length ? 'is-next' : '';
      return `<span class="${state}">${escapeHTML(char)}</span>`;
    }).join('');
    keyHint.textContent = key
      ? `Tecla ${key === ' ' ? 'espacio' : key.toUpperCase()} · ${FINGER_MAP[typingPhrase[typed.length]] || 'Teclado'}`
      : typed === typingPhrase ? completeText : 'Revisa las letras marcadas';
    typeStatus.textContent = key ? '' : keyHint.textContent;
    if (active === 'teclea') field.setForm({ shape: 'keyboard', key });
  }

  input.addEventListener('input', event => {
    clearTimeout(typingTimer);
    const ready = !event.isComposing && active === 'teclea' && input.value === typingPhrase;
    renderTyping(ready ? 'Línea lista. Vamos a Teclea.io.' : undefined);
    if (!ready) return;
    typingTimer = setTimeout(() => {
      input.blur();
      if (location.hash !== '#proyecto-teclea') history.pushState(null, '', '#proyecto-teclea');
      tecleaTitle.focus({ preventScroll: true });
      tecleaProject.scrollIntoView({ behavior: motion.matches ? 'instant' : 'smooth' });
      keyHint.textContent = 'Línea lista';
    }, 650);
  });
  renderTyping();

  category.replaceChildren(...DNS_CATEGORIES.map(item => new Option(categoryLabels[item.id] || item.short, item.id)));
  category.value = DNS_DEFAULTS.category;
  const profiles = [DNS_DEFAULTS.a, DNS_DEFAULTS.b].map(id => DNS_PROFILES.find(item => item.id === id));

  function renderDNS() {
    const index = category.selectedIndex;
    dnsResults.innerHTML = profiles.map(profile => {
      const rate = profile.rates[index];
      const count = profile.counts[index];
      return `<div class="micro-result" style="--micro-rate:${rate}%">
        <strong>${escapeHTML(profile.name)}</strong>
        <output>${formatRate.format(rate)} %</output>
        <span>${escapeHTML(count)} bloqueados</span>
      </div>`;
    }).join('');
  }

  category.addEventListener('change', () => {
    renderDNS();
    field.pulse();
  });
  renderDNS();

  function showStep(step) {
    orsayStep = step;
    const complete = step === nodes.length - 1;
    for (const [index, node] of nodes.entries()) {
      node.toggleAttribute('data-active', index === step);
      node.toggleAttribute('data-visited', index <= step);
    }
    tv.hidden = !complete;
    if (complete) screen.dataset.tv = 'on';
    else delete screen.dataset.tv;
    play.textContent = complete ? 'Repetir recorrido' : step >= 0 ? 'Reiniciar recorrido' : 'Reproducir recorrido';
    orsayStatus.textContent = complete ? 'La película llega al televisor.' : '';
    if (active === 'orsay') field.setForm({ shape: 'screen', step });
  }

  function advanceOrsay() {
    showStep(orsayStep + 1);
    if (orsayStep < nodes.length - 1) orsayTimer = setTimeout(advanceOrsay, 420);
  }

  play.addEventListener('click', () => {
    clearTimeout(orsayTimer);
    if (motion.matches) {
      showStep(nodes.length - 1);
      return;
    }
    showStep(-1);
    advanceOrsay();
  });

  return form => {
    const previous = active;
    active = form.id;
    if (active !== 'teclea') clearTimeout(typingTimer);
    if (previous === 'orsay' && active !== 'orsay') {
      clearTimeout(orsayTimer);
      showStep(-1);
    }

    screen.dataset.demo = active;
    for (const panel of panels) panel.hidden = panel.id !== `micro-${active}`;

    if (active === 'teclea') {
      renderTyping();
    } else if (active === 'orsay') {
      showStep(orsayStep);
    } else {
      field.setForm(form);
    }
  };
}
