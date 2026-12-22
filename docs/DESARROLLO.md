# Desarrollo local

Antes de servir el sitio ejecuta `python3 _tools/version_assets.py`. Reúne las nueve hojas de estilo en `site.css` y actualiza los hashes de caché de CSS y JavaScript en ambos idiomas.

Desde la raíz del repositorio, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790). El sitio usa HTML, CSS y módulos ES nativos.

- `_tools/contact.py` es la fuente del correo. Después de editarlo, regenera las páginas y los CV.
- `en.html` ofrece un resumen en inglés. Para regenerar ambos CV se usa `python3 _tools/cv.py` con Playwright y Chromium.
- `index.html` contiene el perfil, los proyectos, la experiencia laboral, las tecnologías y el contacto. Cada proyecto destacado tiene un enlace permanente.
- `styles.css` contiene la composición adaptable. `world.css` define el paisaje, la navegación por proyectos y los ajustes de movimiento.
- `css/stack.css` agrupa los íconos en tres categorías. Cada botón tiene un ejemplo y un enlace definidos en `js/navigation.js`.
- `css/projects.css` define las tres fichas. Los archivos `dns.css`, `teclea.css` y `orsay.css` contienen los estilos de cada demo.
- `app.js` conecta los módulos. `js/navigation.js` controla el menú, las vistas de casos de estudio y los ejemplos de uso de las herramientas.
- `data.js` contiene los resultados del estudio, el teclado y las frases de la lección y las vistas del televisor.
- `js/study-results.js` y `js/dns-explorer.js` presentan los resultados y la comparación por categoría.
- `js/city.js` controla la portada, el reloj y la música opcional con Web Audio. Los dibujos están en `assets/scene/` y sus generadores en `_tools/art/`. Los panoramas de Santiago se sirven en WebP. La ilustración del andén en Experiencia se edita directamente en `assets/scene/anden.svg`. Para regenerar los PNG de origen, ejecuta los archivos .mjs con Node.js en un directorio vacío con ImageMagick instalado.
- `js/showcase.js` gestiona la selección de proyectos y el archivo académico. `js/scene/` contiene los modelos y el visor. Los módulos de Three.js r170 se sirven localmente desde `js/vendor/` con su licencia MIT.
- `js/typing-demo.js` y `js/orsay-viewer.js` contienen las interacciones de mecanografía y televisor.
- `court.css` y `js/court-demo.js` controlan la cancha, las partidas y los marcadores. En `js/court/` están la física, los dibujos en Canvas y los efectos de audio. Para comprobar los tiros, ejecuta `node _tools/court.mjs` con Node.js 22 o posterior.
- `assets/` incluye fuentes locales, imágenes, iconos y el informe final. Las capturas del sitio están en `vistas/`.

Para probar la navegación con el servidor anterior en marcha, instala Playwright para Python y sus navegadores Chromium y WebKit. Ejecuta `python3 _tools/smoke.py` y `python3 _tools/smoke.py --motion no-preference`. El script también acepta una URL como primer argumento y la opción `--browser firefox` para probar Firefox por separado.

## Comprobaciones

Antes de enviar cambios, reviso las versiones, las rutas locales y la física de los tiros desde la raíz.

```sh
python3 _tools/version_assets.py --check
python3 _tools/check_links.py
node _tools/court.mjs
```

El workflow de GitHub Actions ejecuta estas comprobaciones y recorre la web en Chromium y WebKit con ambas preferencias de movimiento. El verificador de enlaces comprueba archivos y anclas de las dos páginas, los SVG y los recursos de `site.css`. Los enlaces externos quedan fuera de esta revisión.

## Despliegue

GitHub Pages sirve la raíz de la rama `rev/mesa-de-pruebas` con los archivos generados incluidos en el repositorio.

Después de editar CSS o JavaScript, ejecuta `python3 _tools/version_assets.py` e incluye los cambios en el mismo commit. El script calcula una huella por archivo y actualiza las URL de los módulos que lo importan hasta llegar a `index.html`. Así el navegador puede reutilizar los recursos que no cambiaron. Para comprobar las referencias sin escribir archivos, ejecuta `python3 _tools/version_assets.py --check`.
