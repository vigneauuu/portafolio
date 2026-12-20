import { $, escapeHTML } from './dom.js?v=eda65346e763';

// A small pixel glove, mirrored so each thumb faces the keyboard's centre.
function glove(slots, right) {
  const fingers = slots.map(({id}, i) => {
    const y = [10, 5, 2, 6][i];
    return `<g data-finger="${escapeHTML(id)}" transform="translate(${2 + 7 * i} ${y})">
      <path fill="currentColor" d="M0 ${19-y}V2h1V1h1V0h2v1h1v1h1V${19-y}Z"/>
      <path fill="#271b4a" opacity=".28" d="M4 1h1v1h1V${19-y}H4Z"/>
      <path fill="#fff" opacity=".65" d="M1 2h1V1h2v1H2v5H1Z"/>
    </g>`;
  }).join('');
  return `<svg class="fg-hand" viewBox="0 0 44 42" shape-rendering="crispEdges" aria-hidden="true">
    <g transform="${right ? 'translate(44 0) scale(-1 1)' : 'translate(0 0)'}">
      <path fill="#0a081d" d="M0 10h2V8h4V5h2V3h6V1h2V0h6v2h2v2h5v2h2v15h2v-2h3v-2h5v2h2v6h-2v2h-2v2h-2v2h-3v2h-3v2h-2v6H6v-7H4v-3H2v-4H0Z"/>
      ${fingers}
      <path fill="currentColor" d="M2 19h27v13h-2v2H8v-3H6v-3H4v-3H2Z"/>
      <g data-finger="Pulgar">
        <path fill="currentColor" d="M27 23h4v-1h2v-2h3v-1h4v2h1v3h-2v2h-2v2h-3v2h-3v2h-4Z"/>
        <path fill="#fff" opacity=".65" d="M31 23h2v-2h3v-1h3v1h-3v1h-3v2h-2Z"/>
      </g>
      <path fill="#30215a" opacity=".35" d="M40 21h1v3h-2v2h-2v2h-3v2h-3v2h-4v2H8v-3H6v-3h2v2h3v1h13v-1h3v-2h5v-2h3v-2h3v-2h2Z"/>
      <path fill="#fff" opacity=".5" d="M2 19h2v5H2zM4 24h2v3H4zM6 27h2v1H6z"/>
      <path fill="#a44960" d="M8 35h20v5H8Z"/>
      <path fill="#ff996c" d="M8 35h16v4H8Z"/>
      <path fill="#ffdeb7" d="M8 35h15v1H8zM10 37h2v1h-2z"/>
    </g>
  </svg>`;
}

function initGallery() {
  const picker = $('.teclea-picker');
  if (!picker) return;
  const options = [...picker.querySelectorAll('button')];
  function select(option) {
    for (const button of options) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      button.setAttribute('aria-pressed', String(button === option));
      panel.hidden = button !== option;
      if (panel.hidden) $('video', panel)?.pause();
    }
    // Keep the homepage free of movie and poster requests.
    const video = $('.teclea-preview:not([hidden]) video');
    if (video && !video.poster) video.poster = video.dataset.poster;
  }
  function syncRoute() {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest('#proyecto-teclea')) {
      const direct = options.find(button => button.getAttribute('aria-controls') === target.id);
      select(direct || $('[aria-pressed=true]', picker));
    } else {
      for (const video of document.querySelectorAll('.teclea-preview video')) video.pause();
    }
  }
  for (const button of options) button.addEventListener('click', () => select(button));
  $('#watch-class').addEventListener('click', () => {
    const option = $('[aria-controls="teclea-class"]', picker);
    select(option);
    const movie = $('#teclea-class video');
    movie.scrollIntoView({block:'center'});
    movie.focus({preventScroll:true});
    movie.play().catch(() => {}); // Los controles nativos siguen disponibles.
  });
  picker.hidden = false;
  syncRoute();
  window.addEventListener('hashchange', syncRoute);
}

export function initTypingDemo({ lines, kbRows, stripAccent, fingerMap, fingerSlots }) {
  initGallery();
  const bench = $('#typing-bench');
  const input = $('#typing-input');
  const line = $('#typing-line');
  const keyboard = $('#mini-keyboard');
  const guide = $('#finger-guide');
  if (!input || !line || !lines.length) return;

  guide.insertAdjacentHTML('afterbegin', glove(fingerSlots.filter(f => f.hand === 'left'), false));
  guide.insertAdjacentHTML('beforeend', glove(fingerSlots.filter(f => f.hand === 'right').reverse(), true));
  keyboard.innerHTML = kbRows.map(row => `<div class="kb-row">${row.map(k => {
    const key = escapeHTML(k);
    return `<button type="button" class="kb-key" tabindex="-1" aria-label="${k === ' ' ? 'Espacio' : key.toUpperCase()}" data-key="${key}">${k === ' ' ? 'Espacio' : key}</button>`;
  }).join('')}</div>`).join('');
  keyboard.lastElementChild.insertAdjacentHTML('beforeend', `<button type="button" class="kb-key" tabindex="-1" data-key="Backspace" aria-label="Borrar">
    <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M9 5h13v14H9l-7-7zM12 9l6 6m0-6-6 6"/></svg>
  </button>`);

  let index = 0;
  let started = 0;
  let total = 0;
  let correct = 0;
  let previous = '';

  const touch = matchMedia('(pointer: coarse) and (hover: none)');
  const forcePractice = new URLSearchParams(location.search).get('teclado') === '1';
  const title = $('#leccion :is(h2,h3)');
  const hint = $('#leccion p');
  const original = [title.textContent, hint.textContent, bench.getAttribute('aria-label')];
  let exploring;
  let lastKey = 'd';

  function setMode() {
    exploring = touch.matches && !forcePractice;
    bench.classList.toggle('explore', exploring);
    title.textContent = exploring ? 'Mira cómo funciona' : original[0];
    hint.textContent = exploring ? 'Toca una tecla para ver qué dedo la usa' : original[1];
    bench.setAttribute('aria-label', exploring ? 'Explorar el teclado' : original[2]);
    if (exploring) input.blur();
    input.disabled = input.hidden = exploring;
    for (const node of bench.querySelectorAll('.demo-head,.typing-surface,.demo-foot,[data-key=Backspace]')) {
      node.hidden = exploring;
    }
    $('#watch-class').hidden = !exploring;
    for (const cap of keyboard.querySelectorAll('[data-key]')) cap.tabIndex = exploring ? 0 : -1;
    if (exploring) {
      bench.classList.remove('complete');
      showFinger(lastKey, fingerMap[lastKey]);
    } else render();
  }

  function showFinger(key, finger, complete = false) {
    for (const cap of keyboard.querySelectorAll('[data-key]')) {
      cap.classList.toggle('active', cap.dataset.key === key || (key === undefined && !complete && cap.dataset.key === 'Backspace'));
    }
    for (const slot of guide.querySelectorAll('[data-finger]')) {
      slot.classList.toggle('active', slot.dataset.finger === finger);
    }
    $('#typing-key').textContent = complete ? '✓' : key === undefined ? '⌫' : key === ' ' ? 'Espacio' : key.toUpperCase();
    $('#typing-finger').textContent = complete ? 'Completado' : finger || 'Corrige la frase';
  }

  function render() {
    const target = lines[index];
    const typed = input.value;
    const complete = typed === target;
    const next = target[typed.length];
    const finger = fingerMap[next] || '';
    const key = stripAccent[next] || next;
    let matches = 0;
    line.innerHTML = Array.from(target, (char, i) => {
      const ch = escapeHTML(char);
      if (i > typed.length) return ch;
      if (i === typed.length) return `<span class="ch-cur">${ch}</span>`;
      const hit = typed[i] === char;
      if (hit) matches++;
      return `<span class="${hit ? 'ch-ok' : 'ch-err'}">${ch}</span>`;
    }).join('');

    showFinger(key, finger, complete);
    $('#typing-progress').style.width = `${100 * typed.length / target.length}%`;
    const elapsed = performance.now() - started;
    const wpm = elapsed < 1000 ? 0 : Math.round(matches / 5 * 60000 / elapsed);
    $('#typing-wpm').textContent = String(wpm);
    $('#typing-acc').textContent = `${total ? Math.round(100 * correct / total) : 100}%`;
    bench.classList.toggle('complete', complete);
    $('#typing-status').textContent = complete ? '¡Frase lista!' : `${typed.length} / ${target.length}`;
  }

  function update() {
    const value = input.value;
    if (!started && value) started = performance.now();
    // Count each new character once, including pasted text and mobile suggestions.
    let prefix = 0;
    while (prefix < previous.length && value[prefix] === previous[prefix]) prefix++;
    let suffix = 0;
    const overlap = Math.min(previous.length, value.length) - prefix;
    while (suffix < overlap && previous.at(-1 - suffix) === value.at(-1 - suffix)) suffix++;
    for (let i = prefix; i < value.length - suffix; i++) {
      total++;
      if (value[i] === lines[index][i]) correct++;
    }
    previous = value;
    render();
  }

  function reset() {
    input.value = previous = '';
    started = total = correct = 0;
    input.maxLength = lines[index].length;
    $('#typing-phrase').textContent = `Frase ${index + 1} / ${lines.length}`;
    render();
  }

  input.addEventListener('input', update);
  // The invisible input covers the phrase. A tap should resume at the cursor.
  input.addEventListener('click', () => input.setSelectionRange(input.value.length, input.value.length));
  keyboard.addEventListener('click', event => {
    const cap = event.target.closest('[data-key]');
    if (!cap) return;
    const key = cap.dataset.key;
    if (exploring) {
      lastKey = key;
      showFinger(key, fingerMap[key]);
      return;
    }
    if (key === 'Backspace') input.value = input.value.slice(0, -1);
    else if (input.value.length < input.maxLength) {
      const expected = lines[index][input.value.length];
      input.value += stripAccent[expected] === key ? expected : key;
    } else return;
    update();
  });

  // WebKit may label a touch-generated click as a mouse click. Check pointerdown
  // so tapping the virtual keys never opens the system keyboard.
  let useNativeKeyboard = false;
  bench.addEventListener('pointerdown', event => {
    useNativeKeyboard = event.pointerType === 'mouse' ||
      (document.activeElement === input && !keyboard.contains(event.target));
  });
  bench.addEventListener('click', event => {
    if (!exploring && event.target.closest('button') && (useNativeKeyboard || !event.detail)) {
      input.focus({preventScroll: true});
    }
  });
  $('#typing-reset').addEventListener('click', reset);
  $('#typing-next').addEventListener('click', () => {
    index = (index + 1) % lines.length;
    reset();
  });
  reset();
  touch.addEventListener('change', setMode);
  setMode();
  bench.hidden = false;
}
