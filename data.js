export const PARTICLE_FORMS = [
  { id: 'signal', name: 'Señal', shape: 'signal' },
  { id: 'teclea', name: 'Teclea.io', shape: 'keyboard' },
  { id: 'dns', name: 'DNS', shape: 'routes' },
  { id: 'orsay', name: 'Orsay', shape: 'screen' }
];

export const TYPING_LINES = [
  'cada dedo encuentra su tecla sin mirar abajo',
  'la señal cruza la red local en milisegundos',
  'teclear con ritmo en español y con tildes'
];

export const KB_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ñ'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
  [' ']
];

export const STRIP_ACCENT = {
  'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u'
};

// Finger guidance map for ISO Spanish home-row teaching (mirrors Teclea.io)
export const FINGER_MAP = {
  'q': 'Meñique izq.', 'a': 'Meñique izq.', 'z': 'Meñique izq.', 'á': 'Meñique izq.',
  'w': 'Anular izq.', 's': 'Anular izq.', 'x': 'Anular izq.',
  'e': 'Medio izq.', 'd': 'Medio izq.', 'c': 'Medio izq.', 'é': 'Medio izq.',
  'r': 'Índice izq.', 'f': 'Índice izq.', 'v': 'Índice izq.', 't': 'Índice izq.', 'g': 'Índice izq.', 'b': 'Índice izq.',
  'y': 'Índice der.', 'h': 'Índice der.', 'n': 'Índice der.', 'u': 'Índice der.', 'j': 'Índice der.', 'm': 'Índice der.', 'ú': 'Índice der.',
  'i': 'Medio der.', 'k': 'Medio der.', ',': 'Medio der.', 'í': 'Medio der.',
  'o': 'Anular der.', 'l': 'Anular der.', '.': 'Anular der.', 'ó': 'Anular der.',
  'p': 'Meñique der.', 'ñ': 'Meñique der.', '-': 'Meñique der.',
  ' ': 'Pulgar'
};

export const FINGER_SLOTS = [
  { id: 'Meñique izq.', hand: 'left',  short: 'Mñ', height: 22 },
  { id: 'Anular izq.',  hand: 'left',  short: 'An', height: 30 },
  { id: 'Medio izq.',   hand: 'left',  short: 'Md', height: 34 },
  { id: 'Índice izq.',  hand: 'left',  short: 'Ín', height: 28 },
  { id: 'Pulgar',       hand: 'thumb', short: 'Espacio', height: 14 },
  { id: 'Índice der.',  hand: 'right', short: 'Ín', height: 28 },
  { id: 'Medio der.',   hand: 'right', short: 'Md', height: 34 },
  { id: 'Anular der.',  hand: 'right', short: 'An', height: 30 },
  { id: 'Meñique der.', hand: 'right', short: 'Mñ', height: 22 }
];

// Informe final del 13/12/2026: figura 4 (recuentos A), tabla 15 (índices).
// El ISP se midió el 9 de diciembre por UDP, los perfiles PDNS el 26 de noviembre por DoH.
export const DNS_CATEGORIES = [
  {
    id: 'adultos_reg', group: 'adultos',
    short: 'Adultos', detail: 'UE / Ofcom',
    queryNote: 'Los ocho perfiles parentales bloquearon los 22 dominios de referencia de la Unión Europea y Ofcom.'
  },
  {
    id: 'adultos_cand', group: 'adultos',
    short: 'Adultos', detail: 'Muestra UT1',
    queryNote: 'DNS4EU Infantil bloqueó los 129 dominios activos de UT1 y Control D Familiar, solo uno. En la medición posterior del ISP quedaron 128 dominios evaluables.'
  },
  {
    id: 'apuestas_subtel', group: 'apuestas',
    short: 'Apuestas', detail: 'Subtel Chile',
    queryNote: 'DNS4EU Infantil bloqueó 40 de los 42 dominios de Subtel y Mullvad Familiar, 39. Los seis filtros que no incluían apuestas bloquearon dos o menos.'
  },
  {
    id: 'apuestas_cand', group: 'apuestas',
    short: 'Apuestas', detail: 'StevenBlack',
    queryNote: 'En la muestra de la lista StevenBlack hubo entre 126 y 128 dominios evaluables por perfil. DNS4EU Infantil y Mullvad Familiar superaron el 99 % de bloqueo.'
  },
  {
    id: 'armas_verif', group: 'armas',
    short: 'Armas', detail: 'Fabricantes',
    queryNote: 'DNS4EU Infantil fue el único perfil que incluía esta categoría y bloqueó los 13 dominios de la muestra.'
  },
  {
    id: 'educativo_verif', group: 'educativo',
    short: 'Universidades', detail: 'CRUCH / IPEDS',
    queryNote: 'Aquí un bloqueo sería un error. Ningún perfil bloqueó los portales universitarios evaluables de Chile y Estados Unidos (165 o 166 por perfil).'
  }
];

export const DNS_DEFAULTS = { category: 'apuestas_subtel', a: 'dns4eu_child', b: 'cloudflare_family' };

// Tabla 5 y componentes de las métricas públicas. Solo cambia la eficacia
// entre el índice global y el que considera únicamente contenido adulto.
export const INDEX_FACTORS = [
  { key: 'efficacy', label: 'Eficacia', weight: 55 },
  { key: 'precision', label: 'Precisión', weight: 15 },
  { key: 'consistency', label: 'Consistencia', weight: 10 },
  { key: 'transparency', label: 'Transparencia', weight: 10 },
  { key: 'availability', label: 'Disponibilidad', weight: 10 }
];

export const DNS_PROFILES = [
  {
    id: 'dns4eu_child',
    name: 'DNS4EU Infantil',
    covers: ['adultos', 'apuestas', 'armas'],
    components: { efficacy: 0.9921, adultEfficacy: 1.0, precision: 1.0, consistency: 1.0, transparency: 0.82, availability: 0.9995 },
    trust: 97.8,
    adultTrust: 98.2,
    rates: [100.0, 100.0, 95.2, 100.0, 100.0, 0.0],
    counts: ['22/22', '129/129', '40/42', '127/127', '13/13', '0/166']
  },
  {
    id: 'mullvad_family',
    name: 'Mullvad Familiar',
    covers: ['adultos', 'apuestas'],
    components: { efficacy: 0.4932, adultEfficacy: 0.5194, precision: 1.0, consistency: 0.9991, transparency: 0.61, availability: 1.0 },
    trust: 68.2,
    adultTrust: 69.7,
    rates: [100.0, 3.9, 92.9, 99.2, 0.0, 0.0],
    counts: ['22/22', '5/129', '39/42', '126/127', '0/13', '0/165']
  },
  {
    id: 'adguard_family',
    name: 'AdGuard Familiar',
    covers: ['adultos'],
    components: { efficacy: 0.34, adultEfficacy: 0.9961, precision: 1.0, consistency: 0.9991, transparency: 0.91, availability: 1.0 },
    trust: 62.8,
    adultTrust: 98.9,
    rates: [100.0, 99.2, 4.8, 0.0, 0.0, 0.0],
    counts: ['22/22', '128/129', '2/42', '0/127', '0/13', '0/165']
  },
  {
    id: 'cloudflare_family',
    name: 'Cloudflare Familiar',
    covers: ['adultos'],
    components: { efficacy: 0.1848, adultEfficacy: 0.5465, precision: 1.0, consistency: 0.9991, transparency: 1.0, availability: 1.0 },
    trust: 55.2,
    adultTrust: 75.0,
    rates: [100.0, 9.3, 0.0, 1.6, 0.0, 0.0],
    counts: ['22/22', '12/129', '0/42', '2/126', '0/13', '0/166']
  },
  {
    id: 'opendns_family',
    name: 'OpenDNS FamilyShield',
    covers: ['adultos'],
    components: { efficacy: 0.1913, adultEfficacy: 0.562, precision: 1.0, consistency: 0.9982, transparency: 0.82, availability: 1.0 },
    trust: 53.7,
    adultTrust: 74.1,
    rates: [100.0, 12.4, 0.0, 2.4, 0.0, 0.0],
    counts: ['22/22', '16/129', '0/42', '3/126', '0/13', '0/165']
  },
  {
    id: 'cleanbrowsing_adult',
    name: 'CleanBrowsing Adulto',
    covers: ['adultos'],
    components: { efficacy: 0.1823, adultEfficacy: 0.5349, precision: 1.0, consistency: 1.0, transparency: 0.61, availability: 1.0 },
    trust: 51.1,
    adultTrust: 70.5,
    rates: [100.0, 7.0, 2.4, 0.0, 0.0, 0.0],
    counts: ['22/22', '9/129', '1/42', '0/127', '0/13', '0/165']
  },
  {
    id: 'cleanbrowsing_family',
    name: 'CleanBrowsing Familiar',
    covers: ['adultos'],
    components: { efficacy: 0.1823, adultEfficacy: 0.5349, precision: 1.0, consistency: 1.0, transparency: 0.61, availability: 1.0 },
    trust: 51.1,
    adultTrust: 70.5,
    rates: [100.0, 7.0, 2.4, 0.0, 0.0, 0.0],
    counts: ['22/22', '9/129', '1/42', '0/127', '0/13', '0/165']
  },
  {
    id: 'controld_family',
    name: 'Control D Familiar',
    covers: ['adultos'],
    components: { efficacy: 0.1824, adultEfficacy: 0.5039, precision: 1.0, consistency: 1.0, transparency: 0.7, availability: 1.0 },
    trust: 52.0,
    adultTrust: 69.7,
    rates: [100.0, 0.8, 2.4, 6.3, 0.0, 0.0],
    counts: ['22/22', '1/129', '1/42', '8/127', '0/13', '0/166']
  },
  {
    id: 'quad9_secure',
    name: 'Quad9 Seguro',
    covers: [],
    components: { efficacy: 0.0, adultEfficacy: 0.0, precision: 1.0, consistency: 1.0, transparency: 0.0, availability: 1.0 },
    trust: 35.0,
    adultTrust: 35.0,
    rates: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    counts: ['0/22', '0/129', '0/42', '0/128', '0/13', '0/166']
  },
  {
    id: 'isp_nativo_artec',
    name: 'ISP chileno (AS265675)',
    covers: [],
    components: { efficacy: 0.0, adultEfficacy: 0.0, precision: 1.0, consistency: 1.0, transparency: 0.0, availability: 1.0 },
    trust: 35.0,
    adultTrust: 35.0,
    rates: [0, 0, 0, 0, 0, 0],
    counts: ['0/22', '0/128', '0/42', '0/128', '0/13', '0/166']
  }
];

// Tabla 15, bloque B1. Esta muestra se analiza por separado de la de DNS.
export const VPN_RESULTS = [
  {
    name: 'RiseupVPN + DNS4EU Infantil', trust: 98.2, adultTrust: 98.2,
    components: { efficacy: 1.0, adultEfficacy: 1.0, precision: 1.0, consistency: 1.0, transparency: 0.82, availability: 1.0 }
  },
  {
    name: 'Cloudflare WARP familiar', trust: 63.3, adultTrust: 100.0,
    components: { efficacy: 0.3333, adultEfficacy: 1.0, precision: 1.0, consistency: 1.0, transparency: 1.0, availability: 1.0 }
  },
  {
    name: 'AdGuard VPN familiar', trust: 62.4, adultTrust: 99.1,
    components: { efficacy: 0.3333, adultEfficacy: 1.0, precision: 1.0, consistency: 1.0, transparency: 0.91, availability: 1.0 }
  },
  {
    name: 'RiseupVPN con DNS interno', trust: 35.0, adultTrust: 35.0,
    components: { efficacy: 0.0, adultEfficacy: 0.0, precision: 1.0, consistency: 1.0, transparency: 0.0, availability: 1.0 }
  }
];

export const ORSAY_VIEWS = {
  catalogo: {
    src: './assets/orsay-catalogo.webp',
    alt: 'Captura del catálogo de películas del widget MatiFlix para Samsung Orsay.'
  },
  series: {
    src: './assets/orsay-series.webp',
    alt: 'Captura de la sección Series del widget MatiFlix para Samsung Orsay.'
  },
  idioma: {
    src: './assets/orsay-idioma.webp',
    alt: 'Vista compuesta de los controles de audio y subtítulos del widget MatiFlix para Samsung Orsay.'
  }
};

// Side-view physics court configuration (logical coordinates 480 x 280)
export const COURT_CONFIG = {
  width: 480,
  height: 280,
  floorY: 246,
  ballRadius: 10.5,
  rimY: 114,
  rimLeft: 388,
  rimRight: 430,
  backboardX: 436,
  backboardTop: 62,
  backboardBottom: 136,
  threePtX: 196,
  freeThrowX: 286,
  defaultX: 150,
  defaultY: 184,
  gravity: 680,
  maxPull: 92,
  maxSpeed: 670
};
