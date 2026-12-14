# Portafolio de Matías Vigneau

[Abrir el portafolio](https://vigneauuu.github.io/portafolio/) · [Vista de escritorio](https://vigneauuu.github.io/portafolio/vistas/escritorio.webp) · [Vista de celular](https://vigneauuu.github.io/portafolio/vistas/celular.webp)

Sitio estático en español organizado como una mesa de pruebas. El panel de partículas abre tres microdemos que enlazan a **Teclea.io**, **DNS protector** y **Reviví mi TV antigua**. Cada proyecto tiene una demostración y detalles técnicos. Construido con HTML, CSS y módulos ES nativos.

## Vista local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790).

## Estructura

- `index.html`, `styles.css`: firma tipográfica `Matías Vigneau.`, regla lateral de estaciones, portada con campo interactivo de partículas, tres estaciones con gesto directo en el flujo y `<details>` expandibles, sección personal con cancha de básquetbol 2D y contacto.
- `app.js`: punto de entrada que conecta todos los módulos interactivos y los botones de copiado.
- `data.js`: fuente única de datos para formas de partículas, frases, mapa de dedos y teclado de Teclea.io, resultados de [Práctica I](https://github.com/vigneauuu/Practica_DNS_VPN#resumen-del-estudio-y-resultados), vistas de Orsay y parámetros de física de la cancha.
- `molecules.js`: motor de partículas interactivo sobre `requestAnimationFrame` con integración por tiempo transcurrido, respuesta inmediata al puntero/toque, pausa fuera de pantalla y respeto a `prefers-reduced-motion`.
- `js/`: módulos pequeños por responsabilidad (`dom.js`, `particles-ui.js`, `typing-demo.js`, `dns-explorer.js`, `orsay-viewer.js`, `court-demo.js`, `bench-nav.js`).
- `favicon.svg`: letra tipográfica `V` limpia para la pestaña del navegador.
- `assets/`: captura de Teclea.io, vistas del widget MatiFlix con datos de ejemplo y tipografías locales (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`).
- `vistas/`: capturas públicas de escritorio (`escritorio.webp`), móvil (`celular.webp`) y tarjeta social (`portada.jpg`).

## Práctica I

El comparador muestra ocho perfiles parentales y Quad9 Seguro como control. Los recuentos de registros A provienen del [benchmark DoH](https://github.com/vigneauuu/Practica_DNS_VPN/blob/main/docs/evidencia/benchmark-pdns-2026-11-26.json). Cada fracción divide los bloqueos señalizados por los casos comparables con bloqueo o resolución observada. Los puntajes globales y para contenido adulto provienen del [índice de confiabilidad](https://github.com/vigneauuu/Practica_DNS_VPN/blob/main/docs/evidencia/metricas-confiabilidad-2026-12-09.json). Las mediciones son históricas y se muestran sin realizar consultas DNS desde el navegador.

## Despliegue

GitHub Pages sirve la raíz de la rama `rev/mesa-de-pruebas` sin paso de compilación.
