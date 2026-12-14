// Progressive enhancement: the original project list works without JavaScript.
const scene = document.querySelector('.world-scene');
const controls = document.querySelector('.world-controls');
const featured = document.querySelector('.featured');
const filters = document.querySelector('.filters');

if (scene && controls && featured && filters) {
  const buttons = [...controls.querySelectorAll('[data-world-view]')];
  const sceneButton = buttons.find(button => button.dataset.worldView === 'scene');
  let preferred = 'scene';

  function render() {
    const filter = filters.querySelector('[aria-pressed="true"]')?.dataset.filter || 'todos';
    const available = filter === 'todos';
    const mode = available ? preferred : 'list';
    scene.hidden = mode !== 'scene';
    featured.hidden = mode === 'scene';
    sceneButton.disabled = !available;
    sceneButton.title = available ? '' : 'Selecciona Todos para recorrer la mesa completa';
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.worldView === mode));
    }
    controls.querySelector('p').textContent = available
      ? 'Tres proyectos, tres objetos. Elige uno para explorarlo.'
      : 'Mostrando proyectos del área seleccionada.';
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      preferred = button.dataset.worldView;
      render();
    });
  }
  filters.addEventListener('click', event => {
    if (event.target.closest('[data-filter]')) queueMicrotask(render);
  });
  controls.hidden = false;
  render();
}
