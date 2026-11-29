# Portafolio de Matías Vigneau

[Abrir el portafolio](https://matias-vigneau.vercel.app/) · [Vista de escritorio](https://matias-vigneau.vercel.app/vistas/escritorio.webp) · [Vista de celular](https://matias-vigneau.vercel.app/vistas/celular.webp)

Sitio estático en español con proyectos de desarrollo web, redes y sistemas. Utiliza HTML, CSS y módulos de JavaScript.

## Vista local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790).

## Contenido

Las fichas, categorías y enlaces de proyectos se editan en `data.js`. Cada proyecto tiene una palabra para el estudio de partículas y su ficha. Las portadas fotográficas y las fuentes locales están en `assets/`. El perfil y el contacto se editan en `index.html`.

El lienzo de `molecules.js` dibuja el nudo y las formas de texto. Respeta la preferencia de movimiento reducido y pausa el dibujo fuera de pantalla.

## Despliegue

El proyecto incluye la configuración para Vercel en `vercel.json` y se sirve sin compilación.
