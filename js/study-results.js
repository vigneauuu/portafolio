import { $, escapeHTML } from './dom.js?v=eda65346e763';
import { DNS_PROFILES, VPN_RESULTS, INDEX_FACTORS } from '../data.js?v=134d5de437a6';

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

// A 240° arc centered at (160,150), with one tick per point.
function drawScale() {
  const ticks = [];
  for (let n = 0; n <= 100; n++) {
    const angle = n * 2.4 - 120;
    const length = n % 10 === 0 ? 11 : n % 5 === 0 ? 7 : 4;
    ticks.push(`<path transform="rotate(${angle} 160 150)" d="M160 6v${length}" stroke="${n % 5 === 0 ? '#dcdbe1' : '#656877'}"/>`);
    if (n % 20 === 0) {
      const radians = angle * Math.PI / 180;
      const endpoint = n === 0 || n === 100;
      const x = 160 + (endpoint ? 123 : 99) * Math.sin(radians);
      const y = endpoint ? 230 : 150 - 99 * Math.cos(radians);
      ticks.push(`<text x="${x}" y="${y}">${n}</text>`);
    }
  }
  $('#dial-scale').innerHTML = ticks.join('');
}

function scoreRow(profile, metric, index) {
  const score = profile[metric];
  return `<li><button type="button" data-rank="${index}" aria-pressed="false">
    <span class="rank-number mono">${String(index + 1).padStart(2, '0')}</span>
    <span>${escapeHTML(profile.name)}</span>
    <span class="study-track" aria-hidden="true"><i style="width:${score}%"></i></span>
    <strong class="mono">${formatScore(score)}</strong>
    <span class="study-band mono"><span class="sr-only">Banda </span>${bandFor(score)}</span>
  </button></li>`;
}

export function initStudyResults() {
  const study = $('.study');
  // Keep the static results if the dial stylesheet failed to load.
  if (!getComputedStyle(study).getPropertyValue('--dial-styled').trim()) return;
  const source = $('#study-source');
  const chart = $('#study-chart');
  const metricGroup = $('#study-metric');
  let environment = 'dns';
  let metric = 'trust';
  let ranking = [];
  let selected = 0;
  drawScale();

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
    $('#dial-announcement').textContent = `${profile.name}, ${formatScore(score)} de 100. ${label}.`;
    $('#dial-progress').style.strokeDashoffset = 100 - score;
    $('#dial-pin').style.transform = `rotate(${score * 2.4 - 120}deg)`;
    $('#dial-factors').innerHTML = INDEX_FACTORS.map(({ key, label, weight }) => {
      const field = key === 'efficacy' && metric === 'adultTrust' ? 'adultEfficacy' : key;
      const value = profile.components[field];
      return `<li>
        <span>${label} <small class="mono">${weight}%</small></span>
        <span class="study-track" aria-hidden="true"><i style="width:${value * 100}%"></i></span>
        <span class="mono">${percent.format(value)}</span>
      </li>`;
    }).join('');
  }

  function render() {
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
    $('#index-dial').hidden = isProxy;
    $('#proxy-info').hidden = !isProxy;
    $('#study-sample').textContent = scenario.sample;
    $('#study-note').textContent = scenario.note;
    source.hash = isProxy ? 'page=26' : 'page=28';
    source.textContent = isProxy ? 'Tabla 12 · pág. 24' : 'Tabla 15 · pág. 26';

    if (isProxy) {
      $('#study-unit').textContent = 'Acceso al sitio de control';
      $('#study-explanation').textContent = 'Los tres proxies quedaron en banda D. No calculé el índice porque estas pruebas no incluían portales educativos ni consultas DNS A y AAAA.';
      chart.innerHTML = ['Cloudflare WARP', 'AdGuard VPN', 'Tor'].map(name =>
        `<li class="study-proxy"><span>${name}</span><strong>Permitido</strong></li>`
      ).join('');
      return;
    }

    $('#study-unit').textContent = 'Selecciona un perfil';
    $('#study-explanation').textContent = scenario[metric];
    ranking = [...scenario.profiles].sort((a, b) => b[metric] - a[metric]);
    chart.innerHTML = ranking.map((profile, i) => scoreRow(profile, metric, i)).join('');
    selectProfile(0);
  }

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
      return;
    }
    if (step) return selectProfile(selected + Number(step));
    if (mode) environment = mode;
    if (score) metric = score;
    render();
  });

  $('#micro-dns .micro-project-link').addEventListener('click', () => {
    environment = 'dns';
    metric = $('#micro-dns-score').value;
    render();
  });
  render();
  study.hidden = false;
  $('#study-summary').hidden = true;
}
