# Portafolio de Matías Vigneau

[Abrir el portafolio](https://matias-vigneau.vercel.app/) · [Vista de escritorio](https://matias-vigneau.vercel.app/vistas/escritorio.webp) · [Vista de celular](https://matias-vigneau.vercel.app/vistas/celular.webp)

Sitio estático en español centrado en tres proyectos propios verificables: **Teclea.io**, el estudio de **DNS protector** de mi práctica laboral y **Jellyfin en Samsung Orsay**. Construido con HTML, CSS y módulos de JavaScript sin dependencias externas.

## Vista local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790).

## Estructura

- `index.html`, `styles.css`, `app.js`: cabecera tipográfica `Vigneau`, portada, tres proyectos con demostraciones ligeras, sección personal con ilustración editorial de media cancha de básquetbol y contacto.
- `data.js`: formas del campo de partículas, frases de muestra de Teclea.io, datos públicos verificados de `vigneauuu/Practica_DNS_VPN` (`benchmark-pdns-2026-11-26.json`) y vistas del cliente Orsay.
- `molecules.js`: motor de partículas interactivo sobre `requestAnimationFrame` con integración por tiempo transcurrido, respuesta inmediata al puntero y toque, pausa fuera de pantalla y respeto a `prefers-reduced-motion`.
- `favicon.svg`: letra tipográfica `V` limpia para la pestaña del navegador.
- `assets/`: captura real de Teclea.io, composiciones referenciales del televisor Samsung Orsay y tipografías locales (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`).
- `vistas/`: capturas públicas de escritorio (`escritorio.webp`), móvil (`celular.webp`) y tarjeta social (`portada.jpg`).

## Despliegue

El proyecto incluye configuración de cabeceras y URLs limpias en `vercel.json` y se sirve directamente en Vercel sin paso de compilación.
