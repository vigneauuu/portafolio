# Matías Vigneau · Software, redes y sistemas

[Abrir el portafolio](https://vigneauuu.github.io/portafolio/) · [Proyectos](https://vigneauuu.github.io/portafolio/#proyectos) · [Experiencia](https://vigneauuu.github.io/portafolio/#experiencia) · [Mi stack](https://vigneauuu.github.io/portafolio/#herramientas) · [Tiros al aro](https://vigneauuu.github.io/portafolio/#cancha) · [Contacto](https://vigneauuu.github.io/portafolio/#contacto)

[![Portada del portafolio de Matías Vigneau](vistas/portada.jpg)](https://vigneauuu.github.io/portafolio/)

[Vista completa de escritorio](vistas/escritorio.webp) · [Vista completa de celular](vistas/celular.webp)

Al entrar, la M y la V de mi firma se separan para formar mi nombre mientras se ilumina Santiago. Puedes tocar la pantalla para saltar la intro. El tren lleva a mi experiencia en Metro. Puedes cambiar entre el atardecer y la noche, activar la música, pausar las animaciones o repetir la entrada. La hora usa la zona horaria de Santiago.

[CV en español](assets/cv-matias-vigneau.pdf) · [English summary](https://vigneauuu.github.io/portafolio/en.html) · [Résumé in English](assets/matias-vigneau-resume.pdf)

## Tres proyectos para explorar

En la galería puedes girar los tres modelos. Al entrar a un proyecto encontrarás la comparación de filtros, una lección de mecanografía o el control remoto de la tele. La barra superior permite pasar de un proyecto a otro o volver a la galería.

- [Filtros DNS y VPN](https://vigneauuu.github.io/portafolio/#proyecto-dns). Cambia el perfil en el router o en el ranking global de DNS. El medidor desglosa el resultado en cinco factores. En el [mapa de calor](https://vigneauuu.github.io/portafolio/#comparar-dns), elige una celda para comparar los recuentos de una categoría.
- [Teclea.io](https://vigneauuu.github.io/portafolio/#proyecto-teclea). Toca las teclas en pantalla o selecciona la frase para escribir con tu teclado. Las manos señalan qué dedo usar. La lección mide precisión y palabras por minuto. En la galería se ven una clase y un duelo entre dos sesiones de prueba de la [aplicación original](https://github.com/vigneauuu/teclea-io), grabados en local.
- [MatiFlix](https://vigneauuu.github.io/portafolio/#proyecto-orsay). Usa el mando para recorrer una recreación del catálogo y las opciones de audio y subtítulos. Puedes ampliar cada vista y seguir el [recorrido del archivo](https://vigneauuu.github.io/portafolio/#recorrido) desde mi PC a la tele.

La galería y las fichas comparten el filtro DNS global y la pantalla de la tele que hayas seleccionado. Los objetos se pueden girar con el mouse, el dedo o las flechas del visor. El visor ajusta la resolución entre giros según el rendimiento de cada modelo. Al soltarlo, dibuja el último cuadro con más detalle y detiene el renderizado hasta la próxima interacción. Sin WebGL 2, se muestran vistas calculadas previamente a partir de los mismos modelos. Al recargar desde cualquier sección, vuelves al inicio y se repite la intro. Si abres un enlace directo a una sección o usas movimiento reducido, la intro se omite.

En [Notas UDP](https://vigneauuu.github.io/notas-udp/) puedes configurar tus ramos y ponderaciones por semestre. También incluí los laboratorios de criptografía y mensajería, siete trabajos del archivo académico y 32 herramientas con ejemplos que puedes filtrar por proyecto destacado o curso.

## [Tiros al aro](https://vigneauuu.github.io/portafolio/#cancha)

En el celular, desliza desde el balón en diagonal hacia arriba y a la derecha. El resto de la cancha permite seguir bajando por la página. Al ampliarla puedes apuntar desde cualquier punto. La inclinación marca el ángulo y la distancia del gesto da la fuerza. Mientras apuntas solo se ven los primeros puntos del recorrido. Vuelve al punto de partida para cancelar o suelta para tirar.

- **Libre** te deja practicar sin límite. Cada acierto te cambia de posición.
- **Contrarreloj** te da 45 segundos desde el primer lanzamiento. El aro sube y baja. Si el balón está en el aire cuando se acaba el tiempo, el tiro cuenta.
- **Extremo** te manda al fondo de la cancha con tres vidas y viento. El aro es más angosto y se mueve en dos direcciones. Solo cuenta si el balón entra sin tocar el aro ni el tablero.

Cada tres canastas cambia el escenario. Puedes elegirlo también bajo el juego. Hay una azotea en Santiago, una cancha junto a una laguna de noche, un estadio techado y una playa.

Con el mouse puedes hacer el mismo gesto. Con la cancha enfocada, usa las flechas horizontales para la fuerza y las verticales para el ángulo. Lanza con Enter o espacio. Cada tiro empieza de cero. Los récords se guardan por modo en el navegador.

## Desarrollo local

Antes de servir el sitio ejecuta `python3 _tools/version_assets.py`. Reúne las nueve hojas de estilo en `site.css` y actualiza los hashes de caché de CSS y JavaScript en ambos idiomas.

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790). El sitio usa HTML, CSS y módulos ES nativos.

- `en.html` ofrece un resumen en inglés. Para regenerar ambos CV se usa `python3 _tools/cv.py` con Playwright y Chromium.
- `index.html` contiene el perfil, los proyectos, la experiencia laboral, las tecnologías y el contacto. Cada proyecto destacado tiene un enlace permanente.
- `styles.css` contiene la composición adaptable. `world.css` define el paisaje, la navegación por proyectos y los ajustes de movimiento.
- `css/projects.css` define las tres fichas. Los archivos `dns.css`, `teclea.css` y `orsay.css` contienen los estilos de cada demo.
- `app.js` conecta los módulos. `js/navigation.js` controla el menú, las vistas de casos de estudio y los ejemplos de uso de las herramientas.
- `data.js` contiene los resultados del estudio, el teclado y las frases de la lección y las vistas del televisor.
- `js/study-results.js` y `js/dns-explorer.js` presentan los resultados y la comparación por categoría.
- `js/city.js` controla la portada, el reloj y la música opcional con Web Audio. Los dibujos están en `assets/scene/` y sus generadores en `_tools/art/`. Para regenerar los PNG, ejecuta los archivos .mjs con Node.js en un directorio vacío con ImageMagick instalado.
- `js/showcase.js` gestiona la selección de proyectos y el archivo académico. `js/scene/` contiene los modelos y el visor. Los módulos de Three.js r170 se sirven localmente desde `js/vendor/` con su licencia MIT.
- `js/typing-demo.js` y `js/orsay-viewer.js` contienen las interacciones de mecanografía y televisor.
- `court.css` y `js/court-demo.js` controlan la cancha, las partidas y los marcadores. En `js/court/` están la física, los dibujos en Canvas y los efectos de audio. Para comprobar los tiros, ejecuta `node _tools/court.mjs` con Node.js 22 o posterior.
- `assets/` incluye fuentes locales, imágenes, iconos y el informe final. Las capturas del sitio están en `vistas/`.

Para probar la navegación con el servidor anterior en marcha, instala Playwright para Python y sus navegadores Chromium y WebKit. Ejecuta `python3 _tools/smoke.py` y `python3 _tools/smoke.py --motion no-preference`. El script también acepta una URL como primer argumento y la opción `--browser firefox` para probar Firefox por separado.

## Práctica I

La sección [Índice Compuesto de Confiabilidad Parental](https://vigneauuu.github.io/portafolio/#proyecto-dns) reproduce resultados del [informe final del 13 de diciembre de 2026](assets/practica-i-matias-vigneau.pdf). Las cifras son históricas. El navegador no envía consultas a los servicios evaluados.

- La figura 4 (pág. 17) compara los registros A de ocho perfiles parentales, Quad9 Seguro y el DNS del proveedor residencial chileno. Los denominadores corresponden a los dominios evaluables en cada medición.
- Las tablas 12 y 15 (págs. 24 y 26) separan los 543 dominios de la evaluación DNS, los 15 dominios comunes de los túneles VPN y los cuatro controles HTTPS de los proxies SOCKS5. Solo los dos primeros grupos tienen puntajes, cada uno en su propia escala.
- La tabla 5 (pág. impresa 13, página 15 del PDF) documenta los pesos y bandas del índice. El comparador muestra el orden y las bandas de diez perfiles DNS con tres repartos de pesos. Las variantes se calculan con los componentes publicados redondeados. El medidor muestra el puntaje publicado, la banda y los valores de los cinco factores para cada perfil. El selector alterna entre la evaluación global de tres categorías y la de solo contenido adulto. El peso de cada factor se mantiene y cambia la eficacia medida. Como en la figura 12 (pág. 27), una barra muestra el puntaje elegido y un rombo marca el del otro alcance.

[Repositorio de la práctica y datos agregados](https://github.com/vigneauuu/Practica_DNS_VPN)

## Despliegue

GitHub Pages sirve la raíz de la rama `rev/mesa-de-pruebas` sin paso de compilación.

Después de editar CSS o JavaScript, ejecuta `python3 _tools/version_assets.py` e incluye los cambios en el mismo commit. El script calcula una huella por archivo y actualiza las URL de los módulos que lo importan hasta llegar a `index.html`. Así el navegador puede reutilizar los recursos que no cambiaron. Para comprobar las referencias sin escribir archivos, ejecuta `python3 _tools/version_assets.py --check`.
