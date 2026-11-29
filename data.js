export const PARTICLE_FORMS = [
  { id: 'signal', name: 'Señal', shape: 'signal' },
  { id: 'teclea', name: 'Teclea.io', text: 'TECLEA.IO' },
  { id: 'dns', name: 'DNS', text: 'DNS' },
  { id: 'orsay', name: 'Orsay', text: 'ORSAY' }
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

// Verified public results from vigneauuu/Practica_DNS_VPN
// Source: docs/evidencia/benchmark-pdns-2026-11-26.json (DoH HTTP/2, registros A, 43.840 consultas)
export const DNS_CATEGORIES = [
  { id: 'adultos_reg', short: 'Adulto reg.', detail: 'UE/Ofcom (n=22)' },
  { id: 'adultos_cand', short: 'Adulto UT1', detail: 'Muestra A–Z (n=129)' },
  { id: 'apuestas_subtel', short: 'Apuestas CL', detail: 'Subtel (n=42)' },
  { id: 'apuestas_cand', short: 'Apuestas SB', detail: 'Muestra A–Z (n=127)' },
  { id: 'armas_verif', short: 'Armas', detail: 'Oficiales (n=13)' },
  { id: 'educativo_verif', short: 'Educativo', detail: 'CRUCH/IPEDS (n=166)' }
];

export const DNS_PROFILES = [
  {
    id: 'dns4eu_child',
    name: 'DNS4EU Infantil',
    signal: 'Página de aviso (51.15.69.11)',
    policy: 'Bloquea adulto, apuestas y armas',
    rates: [100.0, 100.0, 95.2, 100.0, 100.0, 0.0],
    counts: ['22/22', '129/129', '40/42', '127/127', '13/13', '0/166']
  },
  {
    id: 'mullvad_family',
    name: 'Mullvad Familiar',
    signal: 'NXDOMAIN',
    policy: 'Bloquea adulto y apuestas',
    rates: [100.0, 3.9, 92.9, 99.2, 0.0, 0.0],
    counts: ['22/22', '5/129', '39/42', '126/127', '0/13', '0/165']
  },
  {
    id: 'adguard_family',
    name: 'AdGuard Familiar',
    signal: 'IP de bloqueo AdGuard',
    policy: 'Bloquea contenido adulto',
    rates: [100.0, 99.2, 4.8, 0.0, 0.0, 0.0],
    counts: ['22/22', '128/129', '2/42', '0/127', '0/13', '0/165']
  },
  {
    id: 'cloudflare_family',
    name: 'Cloudflare Familiar',
    signal: '0.0.0.0 (Families)',
    policy: 'Amenazas y contenido adulto',
    rates: [100.0, 9.3, 0.0, 1.6, 0.0, 0.0],
    counts: ['22/22', '12/129', '0/42', '2/126', '0/13', '0/166']
  },
  {
    id: 'opendns_family',
    name: 'OpenDNS FamilyShield',
    signal: 'Página de bloqueo Cisco',
    policy: 'Bloqueo de contenido adulto',
    rates: [100.0, 12.4, 0.0, 2.4, 0.0, 0.0],
    counts: ['22/22', '16/129', '0/42', '3/126', '0/13', '0/165']
  },
  {
    id: 'cleanbrowsing_adult',
    name: 'CleanBrowsing Adulto',
    signal: 'NXDOMAIN',
    policy: 'Filtro de contenido adulto',
    rates: [100.0, 7.0, 2.4, 0.0, 0.0, 0.0],
    counts: ['22/22', '9/129', '1/42', '0/127', '0/13', '0/165']
  },
  {
    id: 'cleanbrowsing_family',
    name: 'CleanBrowsing Familiar',
    signal: 'NXDOMAIN',
    policy: 'Filtro familiar y búsqueda segura',
    rates: [100.0, 7.0, 2.4, 0.0, 0.0, 0.0],
    counts: ['22/22', '9/129', '1/42', '0/127', '0/13', '0/165']
  },
  {
    id: 'controld_family',
    name: 'Control D Familiar',
    signal: 'IP especial de bloqueo',
    policy: 'Filtro familiar por defecto',
    rates: [100.0, 0.8, 2.4, 6.3, 0.0, 0.0],
    counts: ['22/22', '1/129', '1/42', '8/127', '0/13', '0/166']
  },
  {
    id: 'quad9_secure',
    name: 'Quad9 Seguro',
    signal: 'Resolución ordinaria (control)',
    policy: 'Solo amenazas, sin filtro parental',
    rates: [0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    counts: ['0/22', '0/129', '0/42', '0/128', '0/13', '0/166']
  }
];

export const ORSAY_VIEWS = {
  catalogo: {
    src: './assets/orsay-catalogo.webp',
    alt: 'Televisor Samsung mostrando la interfaz de Jellyfin adaptada a Orsay con cinco películas reales de la biblioteca: Interstellar, Evil Dead: En llamas, Rebel Ridge, El robo perfecto 2 y La noche del demonio.'
  },
  series: {
    src: './assets/orsay-series.webp',
    alt: 'Televisor Samsung mostrando la sección Series de Jellyfin en Orsay con Ozark, Rebelde y el selector directo de capítulos de la temporada 1.'
  },
  idioma: {
    src: './assets/orsay-idioma.webp',
    alt: 'Televisor Samsung mostrando el selector de idioma de audio (Español latino y Original inglés) y subtítulos SRT activos sobre Interstellar.'
  }
};

export const ARCHIVE_PROJECTS = [
  {
    year: '2026',
    title: 'SSH en Docker, Wireshark y RSA-OAEP / AES-GCM',
    context: 'CIT2113 · Lab 4',
    summary: 'Servidor SSH containerizado, captura de paquetes en Wireshark y descifrado híbrido verificado con informe en LaTeX.',
    stack: ['Docker', 'Wireshark', 'RSA-OAEP', 'AES-GCM'],
    url: 'https://github.com/vigneauuu/lab4-criptografia-ssh-aesgcm'
  },
  {
    year: '2026',
    title: 'API REST de tienda + Frontend conectado',
    context: 'Desarrollo Web · UDP',
    summary: 'Backend con Express, PostgreSQL, autenticación JWT y contrato OpenAPI acoplado a interfaz de catálogo y carrito.',
    stack: ['Node.js', 'Express', 'PostgreSQL', 'JWT'],
    url: 'https://github.com/vigneauuu/Entrega3WEB',
    secondaryLabel: 'Frontend',
    secondaryUrl: 'https://github.com/vigneauuu/Entrega4WEB'
  },
  {
    year: '2026',
    title: 'Mensajería distribuida AMQP con RabbitMQ',
    context: 'Sistemas · Docker',
    summary: 'Productor y consumidor en Python sobre RabbitMQ containerizado con observación del tráfico AMQP en red local.',
    stack: ['Python', 'RabbitMQ', 'AMQP', 'Docker'],
    url: 'https://github.com/vigneauuu/RabbitMQ'
  },
  {
    year: '2026',
    title: 'Auditoría HTTP en DVWA, Burp Suite y hashes',
    context: 'CIT2113 · Labs 2 y 3',
    summary: 'Pruebas controladas con cURL y Burp Suite sobre DVWA junto a análisis documentado de autenticación y hashes MD5.',
    stack: ['Burp Suite', 'DVWA', 'HTTP', 'LaTeX'],
    url: 'https://github.com/vigneauuu/Lab2-Criptografia',
    secondaryLabel: 'Lab 3',
    secondaryUrl: 'https://github.com/vigneauuu/lab3-criptografia-mobileread'
  }
];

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
