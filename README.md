# Portafolio de Matías Vigneau

[Abrir el portafolio](https://matias-vigneau.vercel.app/)

Sitio estático en español diseñado con un sistema visual unificado (obsidiana + acento carmesí), divulgación progresiva (portadas limpias + estudios interactivos bajo demanda) y archivo de ingeniería. Reúne cuatro proyectos principales verificables (**Teclea.io**, **DNS protector**, **Jellyfin en Samsung Orsay** y **Notas UDP**) más cuatro repositorios técnicos adicionales. Construido con HTML, CSS y módulos ES nativos sin frameworks ni dependencias externas.

## Vista local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790).

## Estructura

- `index.html`, `styles.css`: sistema unificado oscuro con bordes iluminados por proximidad del cursor, portada con campo de partículas interactivo, galería 2×2 de proyectos principales, modal interactivo (`<dialog>`) para los estudios completos, archivo técnico, sección personal con cancha de básquetbol 2D y contacto.
- `app.js`: punto de entrada que renderiza el archivo técnico y conecta todos los módulos interactivos y botones de copiado.
- `data.js`: fuente única de datos para formas de partículas, frases y teclado de Teclea.io, benchmark público de `vigneauuu/Practica_DNS_VPN` (`benchmark-pdns-2026-11-26.json`), vistas de Orsay, archivo de repositorios y física de la cancha.
- `molecules.js`: motor de partículas interactivo sobre `requestAnimationFrame` con integración por tiempo transcurrido, respuesta al puntero/toque, pausa fuera de pantalla y respeto a `prefers-reduced-motion`.
- `js/`: módulos pequeños por responsabilidad (`dom.js`, `particles-ui.js`, `typing-demo.js`, `dns-explorer.js`, `orsay-viewer.js`, `court-demo.js`, `case-modal.js`, `spotlight.js`).
- `favicon.svg`: letra tipográfica `V` limpia para la pestaña del navegador.
- `assets/`: captura real de Teclea.io, composiciones del televisor Samsung Orsay con carátulas reales de la biblioteca y tipografías locales (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`).
- `vistas/`: tarjeta social (`portada.jpg`) y capturas públicas de referencia.

## Despliegue

El proyecto incluye configuración de cabeceras (CSP estricta) y URLs limpias en `vercel.json` y se sirve directamente en Vercel sin paso de compilación.
