export const CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'web', label: 'Web' },
  { id: 'security', label: 'Redes y seguridad' },
  { id: 'systems', label: 'Sistemas' }
];

export const PROJECTS = [
  {
    id: 'teclea-io',
    title: 'Teclea.io',
    word: 'TECLEA.IO',
    category: 'web',
    categoryLabel: 'Mecanografía',
    year: '2026',
    summary: 'Una escuela de mecanografía en español con clases y duelos entre dos personas.',
    detail: 'En cada una de las 18 clases, unas manos sobre el teclado muestran con qué dedo tocar cada tecla. También puedes invitar a alguien a una sala para escribir el mismo texto a la vez.',
    stack: ['JavaScript', 'SVG', 'Node.js', 'SQLite', 'Vercel'],
    liveUrl: 'https://teclea-io.vercel.app',
    repoUrl: null,
    repoNote: 'Repositorio privado.'
  },
  {
    id: 'practica-dns',
    title: 'DNS protector',
    word: 'DNS',
    category: 'security',
    categoryLabel: 'Investigación en redes',
    year: '2026',
    summary: 'Un estudio de cómo distintos servicios DNS bloquean el acceso a un mismo dominio.',
    detail: 'Durante mi práctica laboral comparé las respuestas de varios proveedores usando la misma lista de dominios. Automaticé las consultas para distinguir cuándo un servicio redirige, informa que el dominio no existe o deja la consulta sin respuesta.',
    stack: ['Python', 'DNS', 'pytest'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/Practica_DNS_VPN'
  },
  {
    id: 'notas-udp',
    title: 'Notas UDP',
    word: 'NOTAS UDP',
    category: 'web',
    categoryLabel: 'Herramienta académica',
    year: '2026',
    summary: 'Una calculadora para saber qué nota necesitas en el examen para aprobar un ramo.',
    detail: 'Usa las ponderaciones y reglas de eximición de los ramos incluidos para el segundo semestre de 2026. Puedes probar distintas notas para las evaluaciones pendientes y guardar los resultados en tu navegador.',
    stack: ['HTML', 'CSS', 'JavaScript', 'GitHub Pages'],
    liveUrl: 'https://vigneauuu.github.io/notas-udp/',
    repoUrl: 'https://github.com/vigneauuu/notas-udp'
  },
  {
    id: 'lab4-cripto',
    title: 'Laboratorios de criptografía',
    word: 'CRIPTO',
    category: 'security',
    categoryLabel: 'Criptografía',
    year: '2026',
    summary: 'Tres laboratorios de la UDP sobre autenticación, tráfico de red y cifrado.',
    detail: 'En el cuarto laboratorio observé el intercambio de claves de una sesión SSH con Wireshark y descifré un mensaje protegido con RSA-OAEP y AES-GCM. Los informes anteriores documentan el tráfico HTTP y la autenticación en un entorno de prueba.',
    stack: ['Docker', 'Wireshark', 'SSH', 'RSA-OAEP', 'AES-GCM'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/lab4-criptografia-ssh-aesgcm',
    extraLinks: [
      { label: 'Laboratorio de autenticación', url: 'https://github.com/vigneauuu/lab3-criptografia-mobileread' },
      { label: 'Laboratorio de tráfico HTTP', url: 'https://github.com/vigneauuu/Lab2-Criptografia' }
    ]
  },
  {
    id: 'ecommerce-api',
    title: 'Tienda en línea',
    word: 'TIENDA',
    category: 'systems',
    categoryLabel: 'Desarrollo web',
    year: '2026',
    summary: 'Una tienda con catálogo, carrito de compras y panel de administración.',
    detail: 'El sitio consulta una API que gestiona usuarios, productos y carritos en PostgreSQL. El contrato de la API está documentado con OpenAPI y el cliente web tiene su propio repositorio.',
    stack: ['Node.js', 'Express', 'PostgreSQL', 'JWT', 'OpenAPI'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/Entrega3WEB',
    extraLinks: [{ label: 'Código del cliente web', url: 'https://github.com/vigneauuu/Entrega4WEB' }]
  },
  {
    id: 'rabbitmq-amqp',
    title: 'Mensajería con RabbitMQ',
    word: 'RABBITMQ',
    category: 'systems',
    categoryLabel: 'Sistemas distribuidos',
    year: '2026',
    summary: 'Dos programas en Python se envían mensajes a través de una cola.',
    detail: 'Un programa publica mensajes y el otro los recoge desde RabbitMQ. Con una captura del tráfico local seguí el recorrido de los mensajes a través del protocolo AMQP.',
    stack: ['Python', 'RabbitMQ', 'AMQP', 'Docker'],
    liveUrl: null,
    repoUrl: 'https://github.com/vigneauuu/RabbitMQ'
  },
  {
    id: 'orsay-media-bridge',
    title: 'Jellyfin para Orsay',
    word: 'ORSAY',
    category: 'systems',
    categoryLabel: 'Linux y multimedia',
    year: '2026',
    summary: 'Un servidor doméstico que lleva películas y subtítulos a un televisor Samsung Orsay.',
    detail: 'Jellyfin entrega el video al televisor por la red local. Preparé las pistas de audio y subtítulos con FFmpeg y configuré el servidor como servicio de usuario en Linux.',
    stack: ['Jellyfin', 'Linux', 'Bash', 'systemd', 'FFmpeg'],
    liveUrl: null,
    repoUrl: null,
    repoNote: 'Proyecto de uso doméstico con documentación privada.'
  }
];
