# Matías Vigneau · Software, redes y sistemas

Estudio Ingeniería Civil en Informática y Telecomunicaciones en la UDP. Aquí muestro mi investigación de redes, lo que programo y cómo le di otra vida a mi tele.

[Abrir mi portafolio](https://vigneauuu.github.io/portafolio/) · [CV en español](assets/cv-matias-vigneau.pdf) · [English summary](https://vigneauuu.github.io/portafolio/en.html) · [Résumé in English](assets/matias-vigneau-resume.pdf)

Trabajo con HTML, CSS y JavaScript sin framework. Uso Three.js para la galería, Canvas para la cancha y Playwright para probar el sitio.

<p>
  <a href="vistas/inicio.webp"><img src="vistas/inicio.webp" width="74%" alt="Portada de escritorio con el Metro frente al atardecer en Santiago"></a>
  <a href="vistas/teclea.webp"><img src="vistas/teclea.webp" width="21%" alt="En el celular, la tecla E destaca el dedo medio izquierdo"></a>
</p>

Al entrar, la M y la V de mi firma se separan para formar mi nombre mientras se ilumina Santiago. Puedes tocar la pantalla para saltar la intro. El tren lleva a mi experiencia en Metro. Toca el sol o la luna para ver el eclipse que cambia la hora del paisaje. También puedes activar la música, pausar las animaciones o repetir la entrada. La hora usa la zona horaria de Santiago.

## Tres proyectos para explorar

Al elegir un proyecto, un barrido de luz recorre el modelo 3D. Puedes girarlo con el dedo o con el mouse. Al entrar a un proyecto encontrarás la comparación de filtros, una lección de mecanografía o el control remoto de la tele. La barra superior permite pasar de un proyecto a otro o volver a la galería.

- [Filtros DNS y VPN](https://vigneauuu.github.io/portafolio/#proyecto-dns). Cambia el perfil en el router o en el ranking global de DNS. Toca «Global» o «Solo contenido adulto» en la leyenda para ver cómo cambia el orden de los perfiles. El medidor muestra el puntaje y los cinco factores del índice. En el [mapa de calor](https://vigneauuu.github.io/portafolio/#comparar-dns), elige una celda para comparar los recuentos de una categoría.
- [Teclea.io](https://vigneauuu.github.io/portafolio/#proyecto-teclea). En el celular, toca una letra para ver qué dedo usar y mira la clase en video. Con teclado físico, escribe la frase y revisa tu precisión y palabras por minuto. Si conectaste un teclado al celular, [abre la práctica](https://vigneauuu.github.io/portafolio/?teclado=1#proyecto-teclea). En la galería se ven una clase y un duelo entre dos sesiones de prueba de la [aplicación original](https://github.com/vigneauuu/teclea-io), grabados en local.
- [MatiFlix](https://vigneauuu.github.io/portafolio/#proyecto-orsay). Usa el mando para recorrer una recreación del catálogo y las opciones de audio y subtítulos. Puedes ampliar cada vista y seguir el [recorrido del archivo](https://vigneauuu.github.io/portafolio/#recorrido) desde mi PC a la tele.

La galería y las fichas comparten el filtro DNS global y la pantalla de la tele que hayas seleccionado. Los objetos se pueden girar con el mouse, el dedo o las flechas del visor. El visor ajusta la resolución entre giros según el rendimiento de cada modelo. Al soltarlo, dibuja el último cuadro con más detalle y detiene el renderizado hasta la próxima interacción. Sin WebGL 2, se muestran vistas calculadas previamente a partir de los mismos modelos. Al recargar desde cualquier sección, vuelves al inicio y se repite la intro. Si abres un enlace directo a una sección o usas movimiento reducido, la intro se omite.

En [Notas UDP](https://vigneauuu.github.io/notas-udp/) puedes configurar tus ramos y ponderaciones por semestre. También incluí los laboratorios de criptografía y mensajería, siete trabajos del archivo académico y 36 herramientas con ejemplos que puedes filtrar por proyecto destacado o curso.

En [Mi stack](https://vigneauuu.github.io/portafolio/#herramientas), elige una herramienta para ver cómo la usé. Las que aparecen en el mismo proyecto quedan marcadas en cobre. Al tocar el dibujo puedes separar las piezas con el deslizador y volver a armar el objeto.

## [Tiros al aro](https://vigneauuu.github.io/portafolio/#cancha)

En el celular, desliza desde el balón o la franja inferior en diagonal hacia arriba y a la derecha. El resto de la cancha permite seguir bajando por la página. Al ampliarla puedes apuntar desde cualquier punto. La inclinación marca el ángulo y la distancia del gesto da la fuerza. Mientras apuntas solo se ven los primeros puntos del recorrido. Vuelve al punto de partida para cancelar o suelta para tirar.

- **Libre** te deja practicar sin límite. Cada acierto te cambia de posición.
- **Contrarreloj** te da 45 segundos desde el primer lanzamiento. El aro sube y baja. Si el balón está en el aire cuando se acaba el tiempo, el tiro cuenta.
- **Extremo** te manda al fondo de la cancha con tres vidas y viento. El aro es más angosto y se mueve en dos direcciones. Solo cuenta si el balón entra sin tocar el aro ni el tablero.

Cada tres canastas cambia el escenario. Puedes elegirlo también bajo el juego. Hay una azotea en Santiago, una cancha junto a una laguna de noche, un estadio techado y una playa.

Con el mouse puedes hacer el mismo gesto. Con la cancha enfocada, usa las flechas horizontales para la fuerza y las verticales para el ángulo. Lanza con Enter o espacio. Cada tiro empieza de cero. Los récords se guardan por modo en el navegador.

## Práctica I

La sección [Índice Compuesto de Confiabilidad Parental](https://vigneauuu.github.io/portafolio/#proyecto-dns) reproduce resultados del [informe final del 13 de diciembre de 2026](assets/practica-i-matias-vigneau.pdf). Las cifras son históricas. El navegador no envía consultas a los servicios evaluados.

- La figura 4 (pág. 17) compara los registros A de ocho perfiles parentales, Quad9 Seguro y el DNS del proveedor residencial chileno. Los denominadores corresponden a los dominios evaluables en cada medición.
- Las tablas 12 y 15 (págs. 24 y 26) separan los 543 dominios de la evaluación DNS, los 15 dominios comunes de los túneles VPN y los cuatro controles HTTPS de los proxies SOCKS5. Solo los dos primeros grupos tienen puntajes, cada uno en su propia escala.
- La tabla 5 (pág. impresa 13, página 15 del PDF) documenta los pesos y bandas del índice. El comparador muestra el orden y las bandas de diez perfiles DNS con tres repartos de pesos. Las variantes se calculan con los componentes publicados redondeados. El medidor muestra el puntaje publicado, la banda y los valores de los cinco factores para cada perfil. El selector alterna entre la evaluación global de tres categorías y la de solo contenido adulto. El peso de cada factor se mantiene y cambia la eficacia medida. Como en la figura 12 (pág. 27), una barra muestra el puntaje elegido y un rombo marca el del otro alcance.

[Repositorio de la práctica y datos agregados](https://github.com/vigneauuu/Practica_DNS_VPN)

[Desarrollo local, archivos y pruebas](docs/DESARROLLO.md)
