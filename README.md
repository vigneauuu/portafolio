# Portafolio de Matías Vigneau

[Abrir el portafolio](https://vigneauuu.github.io/portafolio/) · [Vista de escritorio](https://vigneauuu.github.io/portafolio/vistas/escritorio.webp) · [Vista de celular](https://vigneauuu.github.io/portafolio/vistas/celular.webp)

Sitio estático en español organizado como una mesa de pruebas. El panel de partículas abre tres microdemos que enlazan a **Teclea.io**, **Índice Compuesto de Confiabilidad Parental** y **Reviví mi TV antigua**. Cada proyecto tiene una demostración y detalles técnicos. Construido con HTML, CSS y módulos ES nativos.

## Vista local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790).

## Estructura

- `index.html`, `styles.css`: firma tipográfica `Matías Vigneau.`, regla lateral de estaciones, portada con campo interactivo de partículas, tres estaciones con gesto directo en el flujo y `<details>` expandibles, sección personal con cancha de básquetbol 2D y contacto.
- `app.js`: punto de entrada que conecta todos los módulos interactivos y los botones de copiado.
- `data.js`: fuente única de datos para formas de partículas, frases, mapa de dedos y teclado de Teclea.io, resultados de [Práctica I](https://github.com/vigneauuu/Practica_DNS_VPN#resumen-del-estudio-y-resultados), vistas de Orsay y parámetros de física de la cancha.
- `molecules.js`: motor de partículas interactivo sobre `requestAnimationFrame` con integración por tiempo transcurrido, respuesta inmediata al puntero/toque, pausa fuera de pantalla y respeto a `prefers-reduced-motion`.
- `js/`: módulos pequeños por responsabilidad (`dom.js`, `particles-ui.js`, `typing-demo.js`, `study-results.js`, `dns-explorer.js`, `orsay-viewer.js`, `court-demo.js`, `bench-nav.js`).
- `favicon.svg`: letra tipográfica `V` limpia para la pestaña del navegador.
- `assets/`: captura de Teclea.io, vistas del widget MatiFlix con datos de ejemplo y tipografías locales (`Space Grotesk`, `IBM Plex Sans`, `IBM Plex Mono`).
- `vistas/`: capturas públicas de escritorio (`escritorio.webp`), móvil (`celular.webp`) y tarjeta social (`portada.jpg`).

## Práctica I

La sección [Índice Compuesto de Confiabilidad Parental](https://vigneauuu.github.io/portafolio/#proyecto-dns) reproduce resultados del [informe final del 13 de diciembre de 2026](assets/practica-i-matias-vigneau.pdf). Las cifras son históricas. El navegador no envía consultas a los servicios evaluados.

- La figura 4 (pág. 17) compara los registros A de ocho perfiles parentales, Quad9 Seguro y el DNS del proveedor residencial chileno. Los denominadores corresponden a los dominios evaluables en cada medición.
- Las tablas 12 y 15 (págs. 24 y 26) separan los 543 dominios de la evaluación DNS, los 15 dominios comunes de los túneles VPN y los cuatro controles HTTPS de los proxies SOCKS5. Solo los dos primeros grupos tienen puntajes, cada uno en su propia escala.
- La tabla 5 (pág. 13) documenta los pesos y bandas del índice. El medidor muestra el puntaje publicado, la banda y los valores de los cinco factores para cada perfil. El selector alterna entre la evaluación global de tres categorías y la de solo contenido adulto. El peso de cada factor se mantiene y cambia la eficacia medida.

[Repositorio de la práctica y datos agregados](https://github.com/vigneauuu/Practica_DNS_VPN)

## Despliegue

GitHub Pages sirve la raíz de la rama `rev/mesa-de-pruebas` sin paso de compilación.

Después de editar CSS o JavaScript, ejecuta `python3 _tools/version_assets.py` e incluye los cambios en el mismo commit. El script calcula una huella por archivo y actualiza las URL de los módulos que lo importan hasta llegar a `index.html`. Así el navegador puede reutilizar los recursos que no cambiaron. Para comprobar las referencias sin escribir archivos, ejecuta `python3 _tools/version_assets.py --check`.
