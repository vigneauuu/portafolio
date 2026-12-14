import { $, escapeHTML } from './dom.js';
import { DNS_PROFILES, VPN_RESULTS } from '../data.js';

const scenarios = {
  dns: {
    sample: 'DNS · 543 dominios',
    profiles: DNS_PROFILES,
    trust: [
      'Un solo filtro alcanzó la banda A',
      'DNS4EU Infantil obtuvo 97,8 puntos al evaluar contenido adulto, apuestas y armas. El DNS de mi proveedor de internet (ISP) no bloqueó ninguno de los 42 dominios de apuestas de Subtel.'
    ],
    adultTrust: [
      'AdGuard Familiar pasó al primer lugar',
      'Al evaluar solo contenido adulto, AdGuard Familiar pasó de 62,8 a 98,9 puntos. Los ocho filtros parentales bloquearon los 22 sitios de referencia, pero solo dos cubrieron casi toda la muestra comunitaria de UT1.'
    ],
    note: 'Mediciones de 2026 · Quad9 y el ISP sirven de referencia. Mullvad anunció el retiro de su servicio público.'
  },
  vpn: {
    sample: 'VPN · 15 dominios comunes',
    profiles: VPN_RESULTS,
    trust: [
      'El mismo túnel, dos resultados',
      'Con el DNS interno de RiseupVPN no observé filtrado parental. Al usar DNS4EU Infantil dentro del mismo túnel, el índice pasó de 35,0 a 98,2 puntos.'
    ],
    adultTrust: [
      'WARP bloqueó los cuatro sitios para adultos',
      'El túnel familiar de Cloudflare WARP bloqueó las ocho consultas a esos sitios en dos rondas. Su puntuación bajó al incluir apuestas y armas, categorías que dejó pasar.'
    ],
    note: 'Los cuatro puntajes se comparan solo entre túneles. La prueba DNS usó una muestra distinta de 543 dominios.'
  },
  proxy: {
    sample: 'SOCKS5 · 4 controles HTTPS',
    finding: 'El filtro del túnel no se trasladó al proxy',
    explanation: 'WARP y AdGuard VPN bloquearon contenido adulto en modo túnel. Al cambiar a sus proxies SOCKS5, ambos permitieron abrir el sitio para adultos de control. Tor dio el mismo resultado.',
    note: 'Banda D en los tres casos. Sin puntaje compuesto porque estas pruebas no incluían portales educativos ni consultas DNS A y AAAA.'
  }
};

function scoreRow(profile, metric) {
  const score = profile[metric];
  const band = score >= 80 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D';
  return `<li>
    <span>${escapeHTML(profile.name)}</span>
    <span class="study-track" aria-hidden="true"><i style="width:${score}%"></i></span>
    <strong class="mono">${score.toFixed(1).replace('.', ',')}</strong>
    <span class="study-band mono"><span class="sr-only">Banda </span>${band}</span>
  </li>`;
}

export function initStudyResults() {
  const study = $('.study');
  const source = $('#study-source');
  const metricGroup = $('#study-metric');
  const chart = $('#study-chart');
  let environment = 'dns';
  let metric = 'trust';

  function render() {
    const scenario = scenarios[environment];
    const isProxy = environment === 'proxy';
    const [finding, explanation] = isProxy
      ? [scenario.finding, scenario.explanation]
      : scenario[metric];

    for (const button of study.querySelectorAll('[data-study]')) {
      button.setAttribute('aria-pressed', button.dataset.study === environment);
    }
    for (const button of metricGroup.children) {
      button.setAttribute('aria-pressed', button.dataset.score === metric);
    }
    metricGroup.hidden = isProxy;
    $('#study-bands').hidden = isProxy;
    $('#study-sample').textContent = scenario.sample;
    $('#study-finding').textContent = finding;
    $('#study-explanation').textContent = explanation;
    $('#study-note').textContent = scenario.note;
    source.hash = isProxy ? 'page=26' : 'page=28';
    source.textContent = isProxy ? 'Tabla 12 · pág. 24' : 'Tabla 15 · pág. 26';

    if (isProxy) {
      $('#study-unit').textContent = 'Acceso al sitio para adultos de control';
      chart.innerHTML = ['Cloudflare WARP', 'AdGuard VPN', 'Tor'].map(name =>
        `<li class="study-proxy"><span>${name}</span><strong>Permitido</strong></li>`
      ).join('');
    } else {
      $('#study-unit').textContent = 'Índice de confiabilidad · Puntos sobre 100';
      chart.innerHTML = [...scenario.profiles]
        .sort((a, b) => b[metric] - a[metric])
        .map(profile => scoreRow(profile, metric)).join('');
    }
  }

  study.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.study) environment = button.dataset.study;
    if (button.dataset.score) metric = button.dataset.score;
    render();
  });
  render();
}
