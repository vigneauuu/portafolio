// Datos centralizados del portafolio de Matías Vigneau.
// Para agregar nuevos proyectos o certificaciones en el futuro, solo edita este archivo.

export const PROFILE = {
  name: 'Matías Vigneau',
  handle: 'vigneauuu',
  email: 'nicolassvigneau@gmail.com',
  github: 'https://github.com/vigneauuu',
  location: 'Santiago, Chile',
  degree: 'Ingeniería Civil en Informática y Telecomunicaciones',
  university: 'Universidad Diego Portales (UDP)',
  morphWords: [
    { id: 'name', label: 'Matías Vigneau', text: 'MATÍAS VIGNEAU', sub: 'INGENIERÍA · WEB · SEGURIDAD' },
    { id: 'web', label: 'Full-Stack', text: 'FULL-STACK', sub: 'PRODUCTO · APIS · RENDIMIENTO' },
    { id: 'sec', label: 'Ciberseguridad', text: 'CIBERSEGURIDAD', sub: 'DNS · CRIPTOGRAFÍA · REDES' },
    { id: 'teclea', label: 'Teclea.io', text: 'TECLEA.IO', sub: 'APP EN PRODUCCIÓN · 1V1 LIVE' }
  ]
};

export const TELEMETRY = [
  { value: '2', label: 'Apps en producción', sub: 'Teclea.io & Notas UDP' },
  { value: '7+', label: 'Proyectos y laboratorios', sub: 'Web, DNS, Cripto y Linux' },
  { value: 'UDP', label: 'Ing. Civil Informática', sub: 'y Telecomunicaciones' },
  { value: 'Full-Stack', label: 'Enfoque híbrido', sub: 'Web · Redes · Sistemas' }
];

export const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'web', label: 'Web & Producto' },
  { id: 'security', label: 'Seguridad & Redes' },
  { id: 'systems', label: 'Sistemas & Backend' }
];

export const PROJECTS = [
  {
    id: 'teclea-io',
    title: 'Teclea.io',
    subtitle: 'Escuela interactiva de mecanografía, test libre y duelos 1v1',
    category: 'web',
    categoryLabel: 'WEB & PRODUCTO · APP EN PRODUCCIÓN',
    featured: true,
    status: 'En producción',
    year: '2026',
    summary:
      'Plataforma web completa en español con superposición vectorial anatómica de manos sobre tu teclado real (ISO/ANSI, capas Shift y AltGr), 18 clases progresivas, Test de Velocidad con gráfica SVG y modo código, más duelos 1v1 sincronizados en servidor.',
    problem:
      'La mayoría de las plataformas de mecanografía asumen teclado inglés ANSI, obligan a registrarse antes de probar o no muestran correctamente tildes y teclas muertas del español latinoamericano.',
    solution:
      'Motor ligero sin frameworks pesados (ES Modules + Web Audio API + SVG calibrado en tiempo real), modo invitado con migración automática de progreso, backend serverless en Vercel con Turso Cloud (SQLite/libSQL) y compatibilidad con Cloudflare Workers + D1.',
    highlights: [
      '18 clases en 7 unidades + manos SVG translúcidas calibradas tecla por tecla (incluyendo teclas muertas y AltGr).',
      'Test de Velocidad (15s/30s/60s/25/50 pal.) en Español, Tildes y Código JS/Python con sparkline SVG bajo CSP estricta.',
      'Salas 1v1 con código de invitación, cuenta regresiva sincronizada, validación anti-trampa en servidor y 12 textos en español.',
      'Autenticación segura con scrypt, cookies HttpOnly, protección CSRF, rate limiting persistente y tema Claro/Oscuro.'
    ],
    stack: ['JavaScript ES', 'Node.js', 'Turso / SQLite', 'Vercel Serverless', 'Cloudflare Workers', 'Web Audio API', 'SVG'],
    liveUrl: 'https://teclea-io.vercel.app',
    repoUrl: null,
    repoNote: 'Repositorio privado · Aplicación pública verificable en vivo'
  },
  {
    id: 'practica-dns',
    title: 'Caracterización de DNS Protector',
    subtitle: 'Investigación de Práctica Laboral · Seguridad de Redes',
    category: 'security',
    categoryLabel: 'SEGURIDAD & REDES · INVESTIGACIÓN',
    featured: true,
    status: 'Investigación activa',
    year: '2026',
    summary:
      'Estudio experimental y reproducible sobre cómo responden distintos servicios de DNS protector y control parental frente a categorías de dominios, con corpus auditable, consultas controladas y pipeline automatizado en Python.',
    problem:
      'Comparar proveedores de DNS de filtrado suele basarse en pruebas manuales aisladas que no distinguen entre bloqueo por NXDOMAIN, IP sinkhole, timeout o variaciones por perfil.',
    solution:
      'Diseño de un corpus documentado y trazable, ejecución controlada de consultas DNS, clasificación sistemática de respuestas y batería de pruebas automatizadas con pytest para garantizar reproducibilidad.',
    highlights: [
      'Corpus auditable de dominios y perfiles de protección sin datos sensibles.',
      'Mediciones controladas y reproducibles de resolución y mecanismos de bloqueo.',
      'Suite de verificación y análisis estructurado en Python + pytest.'
    ],
    stack: ['Python', 'DNS', 'pytest', 'Redes', 'Análisis de tráfico'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/Practica_DNS_VPN'
  },
  {
    id: 'notas-udp',
    title: 'Notas UDP',
    subtitle: 'Calculadora de ponderaciones académicas 100% client-side',
    category: 'web',
    categoryLabel: 'WEB & PRODUCTO · EN PRODUCCIÓN',
    featured: false,
    status: 'En producción',
    year: '2026',
    summary:
      'Aplicación web instantánea creada para estudiantes de la Universidad Diego Portales: calcula promedios ponderados, notas necesarias en exámenes y escenarios de aprobación directamente en el navegador.',
    problem:
      'Cada semestre los estudiantes recurren a planillas rotas o cálculos manuales para estimar qué nota necesitan para eximirse o aprobar un ramo.',
    solution:
      'Interfaz limpia de un solo archivo, cero dependencias externas, cálculo reactivo en tiempo real y despliegue inmediato en GitHub Pages.',
    highlights: [
      '100% client-side: carga instantánea y privacidad total sin servidores intermedios.',
      'Soporte directo para ponderaciones reales del periodo académico UDP 2026-2.',
      'Desplegada y accesible públicamente desde cualquier dispositivo.'
    ],
    stack: ['HTML5', 'CSS3', 'JavaScript', 'GitHub Pages'],
    liveUrl: 'https://vigneauuu.github.io/notas-udp/',
    repoUrl: 'https://github.com/vigneauuu/notas-udp'
  },
  {
    id: 'lab4-cripto',
    title: 'Criptografía & Seguridad SSH / AES-GCM',
    subtitle: 'Laboratorios CIT2113 · Docker, Wireshark, Burp Suite y RSA-OAEP',
    category: 'security',
    categoryLabel: 'SEGURIDAD & REDES · CRIPTOGRAFÍA',
    featured: false,
    status: 'Documentado',
    year: '2026',
    summary:
      'Serie de laboratorios aplicados de Criptografía y Seguridad en Redes: despliegue de servidor SSH en Docker con inspección de paquetes en Wireshark, descifrado RSA-OAEP/Scrypt/AES-GCM y análisis HTTP sobre DVWA con Burp Suite.',
    problem:
      'Comprender en la práctica cómo operan el intercambio de claves, el cifrado autenticado moderno y las vulnerabilidades en protocolos HTTP/autenticación más allá de la teoría.',
    solution:
      'Entornos locales aislados y reproducibles con Docker, captura real de tráfico en Wireshark, scripts de descifrado verificados y documentación técnica rigurosa en LaTeX.',
    highlights: [
      'Lab 4: Servidor SSH en Docker + captura Wireshark + descifrado híbrido RSA-OAEP, Scrypt y AES-GCM.',
      'Lab 3: Análisis documentado de hashes MD5 en cliente y flujo de autenticación.',
      'Lab 2: Pruebas controladas en DVWA comparando tráfico con cURL y Burp Suite.'
    ],
    stack: ['Docker', 'Wireshark', 'Burp Suite', 'SSH', 'RSA-OAEP / AES-GCM', 'LaTeX'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/lab4-criptografia-ssh-aesgcm',
    extraLinks: [
      { label: 'Lab 3 (Autenticación)', url: 'https://github.com/vigneauuu/lab3-criptografia-mobileread' },
      { label: 'Lab 2 (DVWA + Burp)', url: 'https://github.com/vigneauuu/Lab2-Criptografia' }
    ]
  },
  {
    id: 'ecommerce-api',
    title: 'E-Commerce Full-Stack + JWT API',
    subtitle: 'API REST con PostgreSQL, OpenAPI y Frontend conectado',
    category: 'systems',
    categoryLabel: 'SISTEMAS & BACKEND · FULL-STACK',
    featured: false,
    status: 'Completado',
    year: '2026',
    summary:
      'Sistema completo de tienda online separado en backend REST (Node.js, Express, PostgreSQL, autenticación JWT y especificación OpenAPI) y frontend de catálogo, carrito de compras y panel de administración.',
    problem:
      'Estructurar un flujo comercial completo con autenticación stateless, persistencia relacional y separación limpia entre API documentada e interfaz consumidora.',
    solution:
      'Arquitectura desacoplada en dos repositorios: API REST documentada con OpenAPI y autenticación basada en tokens JWT + cliente web dinámico para gestión de productos y carrito.',
    highlights: [
      'Endpoints REST para usuarios, catálogo de productos y carrito sobre PostgreSQL.',
      'Autenticación y protección de rutas mediante JSON Web Tokens (JWT).',
      'Documentación de contrato OpenAPI y frontend conectado al flujo completo.'
    ],
    stack: ['Node.js', 'Express', 'PostgreSQL', 'JWT', 'OpenAPI', 'JavaScript'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/Entrega3WEB',
    extraLinks: [{ label: 'Frontend (Entrega4WEB)', url: 'https://github.com/vigneauuu/Entrega4WEB' }]
  },
  {
    id: 'rabbitmq-amqp',
    title: 'Mensajería Distribuida AMQP',
    subtitle: 'Productor/Consumidor en Python sobre RabbitMQ & Docker',
    category: 'systems',
    categoryLabel: 'SISTEMAS & BACKEND · DISTRIBUIDOS',
    featured: false,
    status: 'Completado',
    year: '2026',
    summary:
      'Implementación y observación de un sistema de colas de mensajes AMQP con RabbitMQ desplegado en Docker y clientes productor/consumidor escritos en Python, incluyendo captura de tráfico de red.',
    problem:
      'Desacoplar productores y consumidores de tareas de forma confiable mientras se inspecciona el comportamiento real del protocolo AMQP a nivel de paquetes.',
    solution:
      'Entorno reproducible containerizado con RabbitMQ + scripts Python limpios para encolado, recepción y validación observable del protocolo.',
    highlights: [
      'Arquitectura asíncrona productor-cola-consumidor en Python.',
      'Despliegue aislado y reproducible con Docker.',
      'Inspección verificada del protocolo AMQP en red local.'
    ],
    stack: ['Python', 'RabbitMQ', 'AMQP', 'Docker'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/RabbitMQ'
  },
  {
    id: 'orsay-media-bridge',
    title: 'Media Bridge LAN (Linux + Smart TV)',
    subtitle: 'Streaming local con systemd, ffmpeg y cliente Samsung Orsay',
    category: 'systems',
    categoryLabel: 'SISTEMAS & LINUX · AUTOMATIZACIÓN',
    featured: false,
    status: 'En uso local',
    year: '2026',
    summary:
      'Infraestructura multimedia privada aislada estrictamente a red local (LAN) sobre Linux: servicio de usuario gestionado con systemd, automatización de empaquetado/subtítulos con ffmpeg y cliente widget para Smart TVs Samsung Orsay.',
    problem:
      'Reproducir contenido multimedia con subtítulos y pistas de audio seleccionables en televisores Samsung Orsay legacy sin exponer puertos a internet ni depender de servicios externos.',
    solution:
      'Servidor Jellyfin confinado a LAN bajo systemd --user, scripts Bash de diagnóstico y preparación de medios con ffmpeg, y distribución local del widget Orsay por HTTP.',
    highlights: [
      'Aislamiento estricto a red local (sin port-forwarding ni exposición externa).',
      'Gestión de ciclo de vida mediante systemd --user y scripts de diagnóstico en Bash.',
      'Pipeline reversible de subtítulos y pistas de audio con ffmpeg.'
    ],
    stack: ['Linux', 'Bash', 'systemd', 'ffmpeg', 'Redes LAN', 'HTTP'],
    liveUrl: null,
    repoUrl: null,
    repoNote: 'Infraestructura local privada (sin repositorio público por privacidad de red)'
  }
];

export const STACK_GROUPS = [
  {
    title: 'Frontend & Experiencia',
    tag: 'UI / WEB',
    description: 'Interfaces limpias, animaciones en Canvas/SVG y rendimiento real sin sobrecarga.',
    items: ['TypeScript', 'JavaScript ES', 'React', 'Next.js', 'Tailwind CSS', 'HTML5 / CSS3', 'SVG & Canvas', 'Web Audio API']
  },
  {
    title: 'Backend & Datos',
    tag: 'APIS / DB',
    description: 'Servicios REST seguros, modelado relacional, colas de mensajes y bases serverless.',
    items: ['Python', 'FastAPI', 'Node.js', 'Express', 'PostgreSQL', 'SQLite / Turso', 'MongoDB', 'Redis', 'RabbitMQ']
  },
  {
    title: 'Redes & Ciberseguridad',
    tag: 'SEC / NET',
    description: 'Análisis de protocolos, criptografía aplicada, tráfico DNS y pruebas en entornos aislados.',
    items: ['DNS (DoH/DoT)', 'Wireshark', 'Burp Suite', 'RSA-OAEP / AES-GCM', 'SSH', 'Kali Linux', 'DVWA', 'Seguridad Web (CSRF/CSP)']
  },
  {
    title: 'Sistemas & Despliegue',
    tag: 'OPS / CORE',
    description: 'Entornos reproducibles en Linux, contenedores y publicación continua en edge/serverless.',
    items: ['C / C++', 'Java', 'Linux (Arch/CachyOS)', 'Bash', 'Docker', 'systemd', 'Git & GitHub', 'Vercel', 'Cloudflare Workers']
  }
];

export const EDUCATION = [
  {
    period: 'En curso',
    role: 'Ingeniería Civil en Informática y Telecomunicaciones',
    org: 'Universidad Diego Portales (UDP) · Santiago, Chile',
    detail:
      'Formación integral en arquitectura de software, redes de computadores, criptografía y seguridad informática, estructuras de datos y sistemas distribuidos.'
  },
  {
    period: '2026',
    role: 'Práctica Laboral · Investigación en DNS Protector',
    org: 'Proyecto Practica_DNS_VPN',
    detail:
      'Diseño de metodología experimental, corpus auditable de dominios y automatización en Python + pytest para caracterizar servicios DNS con filtrado y control parental.'
  },
  {
    period: '2024 — 2026',
    role: 'Desarrollo Web, Criptografía y Sistemas (Proyectos Aplicados)',
    org: 'CIT2113 · Desarrollo Web · Programación UDP',
    detail:
      'Implementación de APIs REST con PostgreSQL y JWT, mensajería AMQP con RabbitMQ, laboratorios de seguridad con Docker/Wireshark/Burp Suite y aplicaciones web en producción.'
  }
];

// Agrega aquí tus certificados reales cuando los obtengas:
// { title: 'Nombre del certificado', issuer: 'Institución', year: '2026', url: 'https://...' }
export const CERTIFICATIONS = [];

export const FOCUS_TRACKS = [
  {
    title: 'Seguridad en Redes & Criptografía Aplicada',
    status: 'En profundización',
    detail: 'DNS protector, análisis de tráfico en Wireshark, cifrado autenticado (AES-GCM / RSA-OAEP) y endurecimiento web.'
  },
  {
    title: 'Desarrollo Web Full-Stack & Edge Serverless',
    status: 'En práctica activa',
    detail: 'Arquitecturas ligeras y rápidas en Vercel, Cloudflare Workers, bases distribuidas SQLite/Turso y PostgreSQL.'
  },
  {
    title: 'Linux, Contenedores & Automatización',
    status: 'Uso diario',
    detail: 'Entorno diario en Linux (CachyOS/Arch), scripting en Bash/Python, servicios systemd y laboratorios reproducibles en Docker.'
  }
];
