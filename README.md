# Portafolio de Matías Vigneau

[Abrir el portafolio](https://matias-vigneau.vercel.app/) · [Vista de escritorio](https://matias-vigneau.vercel.app/vistas/escritorio.webp) · [Vista de celular](https://matias-vigneau.vercel.app/vistas/celular.webp)

Sitio estático en español organizado como una mesa de pruebas que se recorre haciendo scroll: portada con campo interactivo de partículas en rojo y tres estaciones verificables (**Teclea.io**, **DNS protector** y **Jellyfin en Samsung Orsay**), cada una con su propio gesto interactivo en el flujo principal y detalle técnico expandible. Construido con HTML, CSS y módulos ES nativos sin frameworks ni dependencias externas.

## Vista local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790).

## Estructura

- `index.html`, `styles.css`: firma tipográfica `Matías Vigneau.`, regla lateral de estaciones, portada con campo interactivo de partículas, tres estaciones con gesto directo en el flujo y `<details>` expandibles, sección personal con cancha de básquetbol 2D y contacto.
- `app.js`: punto de entrada que conecta todos los módulos interactivos y los botones de copiado.
- `data.js`: fuente única de datos para formas de partículas, frases, mapa de dedos y teclado de Teclea.io, benchmark público de `vigneauuu/Practica_DNS_VPN` (`benchmark-pdns-2026-11-26.json`), vistas de Orsay y parámetros de física de la cancha.
- `molecules.js`: motor de partículas interactivo sobre `requestAnimationFrame` con integración por tiempo transcurrido, respuesta inmediata al puntero/toque, pausa fuera de pantalla y respeto a `prefers-reduced-motion`.
- `js/`: módulos pequeños por responsabilidad (`dom.js`, `particles-ui.js`, `typing-demo.js`, `dns-explorer.js`, `orsay-viewer.js`, `court-demo.js`, `bench-nav.js`).
- `favicon.svg`: letra tipográfica `V` limpia para la pestaña del navegador.
- `assets/`: captura real de Teclea.io, vistas del televisor Samsung Orsay y tipografías locales (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`).
- `vistas/`: capturas públicas de escritorio (`escritorio.webp`), móvil (`celular.webp`) y tarjeta social (`portada.jpg`).

## Despliegue

El proyecto incluye configuración de cabeceras y URLs limpias en `vercel.json` y se sirve directamente en Vercel sin paso de compilación.
