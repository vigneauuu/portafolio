# Matías Vigneau · Software, redes y sistemas

[Abrir el portafolio](https://vigneauuu.github.io/portafolio/) · [Proyectos](https://vigneauuu.github.io/portafolio/#proyectos) · [Experiencia](https://vigneauuu.github.io/portafolio/#experiencia) · [Mi stack](https://vigneauuu.github.io/portafolio/#herramientas) · [Contacto](https://vigneauuu.github.io/portafolio/#contacto)

[![Portada del portafolio de Matías Vigneau](vistas/portada.jpg)](https://vigneauuu.github.io/portafolio/)

[Vista completa de escritorio](vistas/escritorio.webp) · [Vista completa de celular](vistas/celular.webp)

La portada es una ilustración de Santiago en pixel art. El tren lleva a mi experiencia en Metro. Puedes cambiar entre el atardecer y la noche, activar la música, pausar las animaciones o repetir la entrada. La hora usa la zona horaria de Santiago.

## Tres proyectos para explorar

- [Filtros DNS y VPN](https://vigneauuu.github.io/portafolio/#proyecto-dns). El router muestra las puntuaciones de mi práctica. Cambia de perfil para comparar los resultados y abre la investigación para ver cómo calculé el índice.
- [Teclea.io](https://vigneauuu.github.io/portafolio/#proyecto-teclea). Escribe con el teclado físico o pulsa «Probar teclado». En la lección puedes seguir la guía de dedos.
- [MatiFlix](https://vigneauuu.github.io/portafolio/#proyecto-orsay). Cambia de pantalla en la TV para ver el catálogo, las series y los controles de audio y subtítulos.

Los objetos se pueden girar con el mouse, el dedo o las flechas del visor. Sin WebGL 2, se muestran vistas calculadas previamente a partir de los mismos modelos. La entrada se reproduce una vez por sesión, respeta la preferencia de movimiento reducido y se omite al llegar por un enlace directo.

El portafolio también incluye Notas UDP, la tienda, los laboratorios de criptografía y mensajería, un archivo académico que se puede consultar por año y 37 herramientas vinculadas a ejemplos de uso. Se indica el alcance de cada proyecto y mi participación en los trabajos en equipo.

## Desarrollo local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790). El sitio usa HTML, CSS y módulos ES nativos.

- `index.html` contiene el perfil, los proyectos, la experiencia laboral, las tecnologías y el contacto. Cada proyecto destacado tiene un enlace permanente.
- `styles.css` contiene la composición adaptable. `world.css` define el paisaje, la navegación por proyectos y los ajustes de movimiento.
- `app.js` conecta los módulos. `js/navigation.js` controla el menú, las vistas de casos de estudio y los ejemplos de uso de las herramientas.
- `data.js` contiene los resultados del estudio, el teclado y las frases de la lección, las vistas del televisor y los parámetros de la cancha.
- `js/study-results.js` y `js/dns-explorer.js` presentan los resultados y la comparación por categoría.
- `js/city.js` controla la portada, el reloj y la música opcional con Web Audio. Los dibujos están en `assets/scene/` y sus generadores en `_tools/art/`. Para regenerar los PNG, ejecuta los cuatro archivos con Node.js en un directorio vacío con ImageMagick instalado.
- `js/showcase.js` gestiona la selección de proyectos y el archivo académico. `js/scene/` contiene los modelos y el visor. Los módulos de Three.js r170 se sirven localmente desde `js/vendor/` con su licencia MIT.
- `js/typing-demo.js`, `js/orsay-viewer.js` y `js/court-demo.js` contienen las interacciones de mecanografía, televisor y básquet.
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
