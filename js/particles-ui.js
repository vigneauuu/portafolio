import { $, escapeHTML } from './dom.js?v=eda65346e763';
import { initHeroDemos } from './hero-demos.js?v=6e62a141b994';
import { createParticleField } from '../molecules.js?v=8f40fd77ef56';

export function initParticlesUI(forms) {
  const heroCanvas = $('#hero-field');
  const screen = $('.bench-screen');
  const tabs = $('#form-tabs');
  const announce = $('#field-announce');
  const bar = $('.screen-bar');

  if (heroCanvas && screen && tabs && forms.length) {
    const heroField = createParticleField(heroCanvas, forms[0]);
    const showDemo = initHeroDemos(screen, heroField);
    let formIndex = 0;

    tabs.innerHTML = forms.map((form, index) => `
      <button type="button" class="form-tab" data-index="${index}" aria-pressed="${index === 0}"${index === 0 ? '' : ` aria-controls="micro-${form.id}"`}>
        <span class="tab-num" aria-hidden="true">0${index + 1}</span><span>${escapeHTML(form.name)}</span>
      </button>
    `).join('');

    const buttons = [...tabs.querySelectorAll('.form-tab')];

    function selectForm(index) {
      formIndex = (index + forms.length) % forms.length;
      const form = forms[formIndex];
      showDemo(form);
      for (const [buttonIndex, button] of buttons.entries()) {
        button.setAttribute('aria-pressed', String(buttonIndex === formIndex));
      }
      if (announce) announce.textContent = `Vista activa: ${form.name}`;
    }

    tabs.addEventListener('click', event => {
      const button = event.target.closest('.form-tab');
      if (button) selectForm(Number(button.dataset.index));
    });
    $('#field-prev')?.addEventListener('click', () => selectForm(formIndex - 1));
    $('#field-next')?.addEventListener('click', () => selectForm(formIndex + 1));
    bar?.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      selectForm(formIndex + (event.key === 'ArrowLeft' ? -1 : 1));
      if (tabs.contains(event.target)) buttons[formIndex].focus();
    });
  }

  const horizonCanvas = $('#horizon-field');
  if (horizonCanvas) createParticleField(horizonCanvas, { shape: 'horizon' });
}
