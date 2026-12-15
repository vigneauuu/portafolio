# Matías Vigneau · Software, redes y sistemas

[Abrir el portafolio](https://vigneauuu.github.io/portafolio/) · [Proyectos](https://vigneauuu.github.io/portafolio/#proyectos) · [Experiencia](https://vigneauuu.github.io/portafolio/#experiencia) · [Mi stack](https://vigneauuu.github.io/portafolio/#herramientas) · [Tiros al aro](https://vigneauuu.github.io/portafolio/#cancha) · [Contacto](https://vigneauuu.github.io/portafolio/#contacto)

[![Portada del portafolio de Matías Vigneau](vistas/portada.jpg)](https://vigneauuu.github.io/portafolio/)

[Vista completa de escritorio](vistas/escritorio.webp) · [Vista completa de celular](vistas/celular.webp)

La portada es una ilustración de Santiago en pixel art. El tren lleva a mi experiencia en Metro. Puedes cambiar entre el atardecer y la noche, activar la música, pausar las animaciones o repetir la entrada. La hora usa la zona horaria de Santiago.

## Tres proyectos para explorar

- [Filtros DNS y VPN](https://vigneauuu.github.io/portafolio/#proyecto-dns). El router muestra las puntuaciones de mi práctica. Cambia de perfil para comparar los resultados y abre la investigación para ver cómo calculé el índice.
- [Teclea.io](https://vigneauuu.github.io/portafolio/#proyecto-teclea). Escribe con el teclado físico o pulsa «Probar teclado». En la lección puedes seguir la guía de dedos.
- [MatiFlix](https://vigneauuu.github.io/portafolio/#proyecto-orsay). Cambia de pantalla en la TV para ver el catálogo, las series y los controles de audio y subtítulos.

Los objetos se pueden girar con el mouse, el dedo o las flechas del visor. Mientras el visor está en pantalla, se actualiza al ritmo del navegador. Sin WebGL 2, se muestran vistas calculadas previamente a partir de los mismos modelos. La entrada se reproduce una vez por sesión, respeta la preferencia de movimiento reducido y se omite al llegar por un enlace directo.

El portafolio también incluye Notas UDP, la tienda, los laboratorios de criptografía y mensajería, un archivo académico que se puede consultar por año y 37 herramientas vinculadas a ejemplos de uso. Se indica el alcance de cada proyecto y mi participación en los trabajos en equipo.

## [Tiros al aro](https://vigneauuu.github.io/portafolio/#cancha)

Juego básquet y trabajo en Metro. En la cancha del portafolio los dos se cruzan. Detrás del aro pasa el tren y, si activas la luna, se encienden las luces de Santiago.

- **Libre**. Cada canasta cambia tu posición. Anota dos puntos desde dentro del arco o tres desde fuera.
- **Contrarreloj**. El primer tiro inicia los 45 segundos. Cada acierto te mueve a otra posición. Si el balón ya está en el aire al terminar el tiempo, el tiro cuenta.
- **Extremo**. Aro móvil y tres vidas. Solo cuentan las canastas limpias, sin contacto con el aro ni el tablero.

Desliza un dedo o el ratón hacia arriba y a la derecha desde cualquier punto de la cancha. Suelta para lanzar; vuelve al inicio del gesto para cancelar. La guía corta solo aparece al apuntar, y se borra tras cada intento. Con teclado, prepara cada tiro con las flechas y lanza con Enter o espacio; Escape cancela.

Cuatro escenarios: azotea de Santiago (original), laguna nocturna con árbol, estadio techado y playa. Se alternan cada tres aciertos y también se pueden elegir manualmente. La distancia se ajusta al acertar para que repetir el mismo gesto no sea una solución fácil.

Desde la tercera canasta seguida sumas un punto extra por acierto. Los récords se guardan por modo en el navegador. Puedes ampliar la cancha y activar los efectos de sonido en su barra superior.

## Desarrollo local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790). El sitio usa HTML, CSS y módulos ES nativos.

- `index.html` contiene el perfil, los proyectos, la experiencia laboral, las tecnologías y el contacto. Cada proyecto destacado tiene un enlace permanente.
- `styles.css` contiene la composición adaptable. `world.css` define el paisaje, la navegación por proyectos y los ajustes de movimiento.
- `app.js` conecta los módulos. `js/navigation.js` controla el menú, las vistas de casos de estudio y los ejemplos de uso de las herramientas.
- `data.js` contiene los resultados del estudio, el teclado y las frases de la lección y las vistas del televisor.
- `js/study-results.js` y `js/dns-explorer.js` presentan los resultados y la comparación por categoría.
- `js/city.js` controla la portada, el reloj y la música opcional con Web Audio. Los dibujos están en `assets/scene/` y sus generadores en `_tools/art/`. Para regenerar los PNG, ejecuta los archivos .mjs con Node.js en un directorio vacío con ImageMagick instalado.
- `js/showcase.js` gestiona la selección de proyectos y el archivo académico. `js/scene/` contiene los modelos y el visor. Los módulos de Three.js r170 se sirven localmente desde `js/vendor/` con su licencia MIT.
- `js/typing-demo.js` y `js/orsay-viewer.js` contienen las interacciones de mecanografía y televisor.
- `court.css` y `js/court-demo.js` controlan la cancha, las partidas y los marcadores. En `js/court/` están la física, los dibujos en Canvas y los efectos de audio. Para comprobar los tiros, ejecuta `node _tools/court.mjs` con Node.js 22 o posterior.
- `assets/` incluye fuentes locales, imágenes, iconos y el informe final. Las capturas del sitio están en `vistas/`.

Para probar la navegación con el servidor anterior en marcha, instala Playwright para Python y sus navegadores Chromium y WebKit. Ejecuta `python3 _tools/smoke.py` y `python3 _tools/smoke.py --motion no-preference`. El script también acepta una URL como primer argumento.

## Práctica I

La sección [Índice Compuesto de Confiabilidad Parental](https://vigneauuu.github.io/portafolio/#proyecto-dns) reproduce resultados del [informe final del 13 de diciembre de 2026](assets/practica-i-matias-vigneau.pdf). Las cifras son históricas. El navegador no envía consultas a los servicios evaluados.

- La figura 4 (pág. 17) compara los registros A de ocho perfiles parentales, Quad9 Seguro y el DNS del proveedor residencial chileno. Los denominadores corresponden a los dominios evaluables en cada medición.
- Las tablas 12 y 15 (págs. 24 y 26) separan los 543 dominios de la evaluación DNS, los 15 dominios comunes de los túneles VPN y los cuatro controles HTTPS de los proxies SOCKS5. Solo los dos primeros grupos tienen puntajes, cada uno en su propia escala.
- La tabla 5 (pág. 13) documenta los pesos y bandas del índice. El medidor muestra el puntaje publicado, la banda y los valores de los cinco factores para cada perfil. El selector alterna entre la evaluación global de tres categorías y la de solo contenido adulto. El peso de cada factor se mantiene y cambia la eficacia medida.

[Repositorio de la práctica y datos agregados](https://github.com/vigneauuu/Practica_DNS_VPN)

## Despliegue

GitHub Pages sirve la raíz de la rama `rev/mesa-de-pruebas` sin paso de compilación.

Después de editar CSS o JavaScript, ejecuta `python3 _tools/version_assets.py` e incluye los cambios en el mismo commit. El script calcula una huella por archivo y actualiza las URL de los módulos que lo importan hasta llegar a `index.html`. Así el navegador puede reutilizar los recursos que no cambiaron. Para comprobar las referencias sin escribir archivos, ejecuta `python3 _tools/version_assets.py --check`.
