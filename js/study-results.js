import { $, escapeHTML } from './dom.js?v=eda65346e763';
import { DNS_PROFILES, VPN_RESULTS, INDEX_FACTORS } from '../data.js?v=330f8310926f';

const scenarios = {
  dns: {
    sample: '543 dominios',
    profiles: DNS_PROFILES,
    trust: 'Solo DNS4EU Infantil alcanzó la banda A al evaluar contenido adulto, apuestas y armas. Bloqueó 40 de los 42 sitios de apuestas de Subtel. El DNS de mi proveedor de internet no bloqueó ninguno.',
    adultTrust: 'AdGuard Familiar pasó de 62,8 a 98,9 puntos y quedó primero. Los ocho filtros parentales bloquearon los 22 sitios de referencia, pero solo dos cubrieron casi toda la muestra comunitaria de UT1.',
    note: 'Mediciones de 2026 · Quad9 y el ISP sirven de referencia. Mullvad anunció el retiro de su servicio público.'
  },
  vpn: {
    sample: '15 dominios comunes',
    profiles: VPN_RESULTS,
    trust: 'En el mismo túnel de RiseupVPN, el índice pasó de 35,0 a 98,2 al cambiar su DNS interno por DNS4EU Infantil.',
    adultTrust: 'Cloudflare WARP bloqueó las ocho consultas a los cuatro sitios para adultos. Al incluir apuestas y armas, su puntaje bajó de 100,0 a 63,3.',
    note: 'Las VPN se comparan solo entre sí. Las pruebas de DNS usaron una muestra distinta de 543 dominios.'
  },
  proxy: {
    sample: '4 controles HTTPS',
    note: 'Pruebas a través de proxies SOCKS5 externos · Noviembre de 2026'
  }
};

const bandNames = { A: 'Alta', B: 'Moderada-alta', C: 'Limitada', D: 'Insuficiente' };
const bandFor = score => score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D';
const formatScore = score => score.toFixed(1).replace('.', ',');
const percent = new Intl.NumberFormat('es-CL', { style: 'percent', maximumFractionDigits: 2 });

const metricNames = { trust: 'Global', adultTrust: 'Solo contenido adulto' };
const alternate = metric => metric === 'trust' ? 'adultTrust' : 'trust';
const angle = n => n * 2.24 - 112;

// Each segment spans two points. The diamond marks the exact score.
function drawScale() {
  const ticks = [];
  for (let n = 1; n < 100; n += 2) {
    ticks.push(`<rect x="156.5" y="25" width="7" height="18" data-band="${bandFor(n)}"
      transform="rotate(${angle(n)} 160 156)"/>`);
  }
  for (let n = 0; n <= 100; n += 20) {
    const radians = angle(n) * Math.PI / 180;
    const x = 160 + 145 * Math.sin(radians);
    const y = 156 - 145 * Math.cos(radians);
    ticks.push(`<text x="${x}" y="${y}">${n}</text>`);
  }
  $('#dial-scale').innerHTML = ticks.join('');
}

// The score and its diamond are always readable. Only the light travels,
// on a second arc just outside the labels of the existing 320 × 222 dial.
function initOrbit() {
  const face = $('.dial-face');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pin = $('#dial-pin');
  $('svg', face).insertAdjacentHTML('afterbegin', `
    <defs>
      <linearGradient id="comet-tail" gradientUnits="userSpaceOnUse" x1="18" x2="160">
        <stop stop-color="currentColor" stop-opacity="0"/>
        <stop offset=".84" stop-color="currentColor"/>
        <stop offset="1" stop-color="#fff"/>
      </linearGradient>
      <radialGradient id="comet-halo">
        <stop stop-color="#fff"/>
        <stop offset=".12" stop-color="currentColor" stop-opacity=".95"/>
        <stop offset=".53" stop-color="currentColor" stop-opacity=".28"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
      </radialGradient>
      <clipPath id="orbit-sector"><path d="M160 156 -28 265V-35H348V265Z"/></clipPath>
    </defs>
    <g class="dial-orbit" clip-path="url(#orbit-sector)">
      <path d="M8 217.4A164 164 0 1 1 312 217.4" stroke="currentColor" opacity=".28"/>
      <g class="dial-comet">
        <path fill="url(#comet-tail)" d="M18 74A164 164 0 0 1 160 -10V-6A166 166 0 0 0 18 74Z"/>
        <path stroke="url(#comet-tail)" d="M48 30Q94 -13 158 -8"/>
        <g fill="currentColor">
          <circle cx="144" cy="-14" r=".9"/><circle cx="134" cy="0" r="1.3"/>
          <circle cx="123" cy="-13" r="1.1"/><circle cx="110" cy="4" r=".7"/>
          <circle cx="88" cy="1" r="1"/><circle cx="74" cy="21" r=".8"/>
        </g>
        <circle cx="160" cy="-8" r="17" fill="url(#comet-halo)"/>
        <path fill="#fff" d="M160 -20l2 10 8 2-8 2-2 10-2-10-8-2 8-2Z"/>
      </g>
    </g>`);
  pin.insertAdjacentHTML('afterbegin', `
    <g class="dial-echo" stroke="currentColor" stroke-width="1.2">
      <circle cx="160" cy="34" r="15" fill="none"/>
      <circle cx="160" cy="34" r="20" fill="url(#comet-halo)" stroke="none"/>
    </g>`);

  const comet = $('.dial-comet', face);
  let visible = false;
  let pending = true;
  let effects = [];
  function cancel() {
    for (const effect of effects) effect.cancel();
    effects = [];
  }
  function play() {
    cancel();
    pending = !visible;
    if (pending || reduced.matches || document.hidden || document.documentElement.classList.contains('paused')) return;
    comet.style.transform = pin.style.transform;
    effects.push(
      $('.dial-orbit', face).animate({ opacity: [0, 1, 1, 1, 1, 0] }, 1050),
      comet.animate({ transform: [`rotate(${angle(0)}deg)`, pin.style.transform] },
        { duration: 900, easing: 'cubic-bezier(.32,.04,.24,1)' }),
      $('.dial-echo', pin).animate({ transform: ['scale(.45)', 'scale(1.55)'], opacity: [1, 0] },
        { delay: 820, duration: 470, easing: 'ease-out' })
    );
    document.querySelectorAll('#dial-factors i').forEach((bar, i) => {
      effects.push(bar.animate({ transform: ['scaleX(0)', 'scaleX(1)'] },
        { delay: i * 65, duration: 530, easing: 'ease-out', fill: 'backwards' }));
    });
  }
  // Only start once the dial is in view. The ranking can be far below it on mobile.
  new IntersectionObserver(entries => {
    for (const entry of entries) {
      visible = entry.isIntersecting && entry.intersectionRatio >= .7;
      if (!entry.isIntersecting) {
        cancel();
        pending = true;
      } else if (visible && pending) play();
    }
  }, { threshold: [0, .7], rootMargin: '-72px 0px 0px' }).observe(face);
  reduced.addEventListener('change', cancel);
  document.addEventListener('mv-motion', cancel);
  document.addEventListener('visibilitychange', cancel);
  return play;
}

function scoreRow(profile, metric, index) {
  const score = profile[metric];
  const other = profile[alternate(metric)];
  const band = bandFor(score);
  return `<li><button type="button" data-rank="${index}" data-band="${band}" aria-pressed="false">
    <span class="rank-number mono">${String(index + 1).padStart(2, '0')}</span>
    <span>${escapeHTML(profile.name)}</span>
    <span class="study-track" aria-hidden="true" style="--score:${score}%;--other:${other}%">
      <i></i><i></i>
    </span>
    <strong class="mono">${formatScore(score)}</strong>
    <span class="study-band mono"><span class="sr-only">Banda </span>${band}</span>
    <span class="sr-only">${metricNames[alternate(metric)]} · ${formatScore(other)}</span>
  </button></li>`;
}

// Sección 6.3 del informe. La comparación de sensibilidad mantiene separados
// el índice global de DNS, la medición solo de adultos y los túneles VPN.
function initWeightComparison() {
  const variants = [
    { efficacy: 65, precision: 15, consistency: 8, transparency: 7, availability: 5 },
    { efficacy: 45, precision: 15, consistency: 15, transparency: 15, availability: 10 }
  ];
  const select = $('#weight-profile');
  const profiles = [...DNS_PROFILES].sort((a, b) => b.trust - a.trust);
  for (const profile of profiles) select.add(new Option(profile.name, profile.id));
  select.value = 'adguard_family';
  $('#weight-rows').innerHTML = INDEX_FACTORS.map(({ key, label, weight }) => {
    const row = [weight, ...variants.map(v => v[key])];
    return `<tr><th scope="row">${label}</th>${row.map(value =>
      `<td style="--weight:${value}%">${value}%</td>`).join('')}</tr>`;
  }).join('');

  function compare() {
    const profile = profiles[select.selectedIndex];
    const scores = [profile.trust, ...variants.map(weights =>
      INDEX_FACTORS.reduce((sum, { key }) => sum + weights[key] * profile.components[key], 0)
    )];
    $('#weight-scores').innerHTML = '<th scope="row">Índice <small>Banda</small></th>' +
      scores.map(score => `<td data-band="${bandFor(score)}">${formatScore(score)}<small>${bandFor(score)}</small></td>`).join('');
    const labels = ['Base', 'Más bloqueo', 'Más operación'];
    $('#weight-readout').textContent = profile.name + '. ' + scores.map((score, i) =>
      `${labels[i]}, ${formatScore(score)}, banda ${bandFor(score)}`
    ).join('. ');
  }
  select.addEventListener('change', compare);
  compare();
  $('#weight-comparison').hidden = false;
}

export function initStudyResults() {
  const study = $('.study');
  // Keep the static results if the dial stylesheet failed to load.
  if (!getComputedStyle(study).getPropertyValue('--dial-styled').trim()) {
    if (document.readyState !== 'complete') window.addEventListener('load', initStudyResults, { once: true });
    return;
  }
  const station = study.closest('.station');
  const source = $('#study-source');
  const chart = $('#study-chart');
  const metricGroup = $('#study-metric');
  let environment = 'dns';
  let metric = 'trust';
  let ranking = [];
  let selected = 0;
  drawScale();
  const playOrbit = initOrbit();
  const ticks = study.querySelectorAll('#dial-scale rect');

  function selectProfile(index) {
    selected = (index + ranking.length) % ranking.length;
    const profile = ranking[selected];
    const score = profile[metric];
    const band = bandFor(score);
    const label = `Banda ${band} · ${bandNames[band]}`;
    chart.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', i === selected));
    $('#dial-name').textContent = profile.name;
    $('#dial-score').textContent = formatScore(score);
    $('#dial-band').textContent = label;
    const otherScore = formatScore(profile[alternate(metric)]);
    const otherLabel = metricNames[alternate(metric)];
    $('#dial-announcement').textContent = `${profile.name}, ${formatScore(score)} de 100. ${label}. ${otherLabel}, ${otherScore}.`;
    $('#index-dial').dataset.band = band;
    $('#dial-metric').textContent = metric === 'trust' ? 'Global / 100' : 'Adultos / 100';
    $('#dial-other-name').textContent = otherLabel;
    $('#dial-other-score').textContent = otherScore;
    ticks.forEach((tick, i) => tick.classList.toggle('lit', score >= 2 * i + 1));
    $('#dial-pin').style.transform = `rotate(${angle(score)}deg)`;
    $('#dial-factors').innerHTML = INDEX_FACTORS.map(({ key, label, weight }) => {
      const field = key === 'efficacy' && metric === 'adultTrust' ? 'adultEfficacy' : key;
      const value = profile.components[field];
      return `<li>
        <span>${label} <small class="mono">${weight}%</small></span>
        <span class="study-track" aria-hidden="true"><i style="width:${value * 100}%"></i></span>
        <span class="mono">${percent.format(value)}</span>
      </li>`;
    }).join('');
    playOrbit();
  }

  function render(index = 0) {
    const scenario = scenarios[environment];
    const isProxy = environment === 'proxy';
    for (const button of study.querySelectorAll('[data-study]')) {
      button.setAttribute('aria-pressed', button.dataset.study === environment);
    }
    for (const button of metricGroup.children) {
      button.setAttribute('aria-pressed', button.dataset.score === metric);
    }
    metricGroup.hidden = isProxy;
    $('#study-bands').hidden = isProxy;
    $('.study-key').hidden = isProxy;
    $('#index-dial').hidden = isProxy;
    $('#proxy-info').hidden = !isProxy;
    $('#study-sample').textContent = scenario.sample;
    $('#study-note').textContent = scenario.note;
    source.hash = isProxy ? 'page=26' : 'page=28';
    source.textContent = isProxy ? 'Tabla 12 · PDF p. 26' : 'Tabla 15 · PDF p. 28';

    if (isProxy) {
      $('#study-unit').textContent = 'Acceso al sitio de control';
      $('#study-explanation').textContent = 'Los tres proxies quedaron en banda D. No calculé el índice porque estas pruebas no incluían portales educativos ni consultas DNS A y AAAA.';
      chart.innerHTML = ['Cloudflare WARP', 'AdGuard VPN', 'Tor'].map(name =>
        `<li class="study-proxy"><span>${name}</span><strong>Permitido</strong></li>`
      ).join('');
      return;
    }

    $('#study-unit').textContent = 'Selecciona un perfil';
    $('#bar-label').textContent = metricNames[metric];
    $('#diamond-label').textContent = metricNames[alternate(metric)];
    $('#study-explanation').textContent = scenario[metric];
    ranking = [...scenario.profiles].sort((a, b) => b[metric] - a[metric]);
    chart.innerHTML = ranking.map((profile, i) => scoreRow(profile, metric, i)).join('');
    selectProfile(index);
  }

  const globalDNS = () => environment === 'dns' && metric === 'trust';
  station.addEventListener('mv-preview', ({detail}) => {
    if (globalDNS() && selected === detail) return;
    environment = 'dns';
    metric = 'trust';
    render(detail);
  });
  study.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const { study: mode, score, rank, step } = button.dataset;
    if (rank !== undefined) {
      selectProfile(Number(rank));
      // On stacked layouts the dial is above the list and can be off screen.
      if (matchMedia('(max-width: 850px)').matches && event.detail > 0) {
        study.scrollIntoView({ block: 'start' });
      }
    } else if (step) {
      selectProfile(selected + Number(step));
    } else {
      if (mode) environment = mode;
      if (score) metric = score;
      render();
    }
    if (globalDNS()) station.dispatchEvent(new CustomEvent('mv-preview', { detail: selected }));
  });

  render();
  study.hidden = false;
  $('#study-summary').hidden = true;
  initWeightComparison();
}
