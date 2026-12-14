# Matías Vigneau · Software, redes y sistemas

[Abrir el portafolio](https://vigneauuu.github.io/portafolio/) · [Proyectos](https://vigneauuu.github.io/portafolio/#proyectos) · [Experiencia](https://vigneauuu.github.io/portafolio/#experiencia) · [Mi stack](https://vigneauuu.github.io/portafolio/#herramientas) · [Contacto](https://vigneauuu.github.io/portafolio/#contacto)

[![Portada del portafolio de Matías Vigneau](vistas/portada.jpg)](https://vigneauuu.github.io/portafolio/)

Las capturas de `vistas/` corresponden a una versión anterior; para el diseño vigente, abre el portafolio.

El sitio reúne siete proyectos. Los tres principales se presentan con ilustraciones interactivas y enlaces directos a sus casos de estudio, informes o aplicaciones. Los cuatro restantes aparecen en una selección de trabajos adicionales. No hay una segunda vista ni un selector de filtros.

- [Filtros DNS y VPN](https://vigneauuu.github.io/portafolio/#proyecto-dns) permite comparar perfiles y explorar el índice de confiabilidad parental de mi Práctica I.
- [Teclea.io](https://vigneauuu.github.io/portafolio/#proyecto-teclea) incluye una lección de mecanografía con una guía de dedos.
- [MatiFlix](https://vigneauuu.github.io/portafolio/#proyecto-orsay) muestra cómo conecté una TV Samsung Orsay a Jellyfin por la red local.

El selector de herramientas incluye 37 entradas relacionadas con proyectos y experiencias académicas. Cada entrada enlaza a un caso concreto; no implica dominio equivalente de todas las tecnologías.

Los proyectos tienen fechas discretas según el período documentado; el archivo académico recupera experiencias de 2024–2026 sin afirmar que todas tienen código publicado.

## Desarrollo local

Desde esta carpeta, ejecuta `python3 -m http.server 8790 --bind 127.0.0.1` y abre [la vista local](http://127.0.0.1:8790). El sitio usa HTML, CSS y módulos ES nativos.

- `index.html` contiene el perfil, los proyectos, la experiencia laboral, las tecnologías y el contacto. Cada proyecto destacado tiene un enlace permanente.
- `styles.css` contiene la composición adaptable; `world.css` define la presentación de proyectos con ilustraciones y respeta la preferencia de movimiento reducido.
- `app.js` conecta los módulos. `js/navigation.js` controla el menú, las vistas de casos de estudio y los ejemplos de uso de las herramientas.
- `data.js` contiene los resultados del estudio, el teclado y las frases de la lección, las vistas del televisor y los parámetros de la cancha.
- `js/study-results.js` y `js/dns-explorer.js` presentan los resultados y la comparación por categoría.
- `js/constellation.js`, `js/typing-demo.js`, `js/orsay-viewer.js` y `js/court-demo.js` contienen la figura de partículas y las interacciones de cada sección.
- `assets/` incluye fuentes locales, imágenes, iconos y el informe final. Las capturas del sitio están en `vistas/`.

## Práctica I

La sección [Índice Compuesto de Confiabilidad Parental](https://vigneauuu.github.io/portafolio/#proyecto-dns) reproduce resultados del [informe final del 13 de diciembre de 2026](assets/practica-i-matias-vigneau.pdf). Las cifras son históricas. El navegador no envía consultas a los servicios evaluados.

- La figura 4 (pág. 17) compara los registros A de ocho perfiles parentales, Quad9 Seguro y el DNS del proveedor residencial chileno. Los denominadores corresponden a los dominios evaluables en cada medición.
- Las tablas 12 y 15 (págs. 24 y 26) separan los 543 dominios de la evaluación DNS, los 15 dominios comunes de los túneles VPN y los cuatro controles HTTPS de los proxies SOCKS5. Solo los dos primeros grupos tienen puntajes, cada uno en su propia escala.
- La tabla 5 (pág. 13) documenta los pesos y bandas del índice. El medidor muestra el puntaje publicado, la banda y los valores de los cinco factores para cada perfil. El selector alterna entre la evaluación global de tres categorías y la de solo contenido adulto. El peso de cada factor se mantiene y cambia la eficacia medida.

[Repositorio de la práctica y datos agregados](https://github.com/vigneauuu/Practica_DNS_VPN)

## Despliegue

GitHub Pages sirve la raíz de la rama `rev/mesa-de-pruebas` sin paso de compilación.

Después de editar CSS o JavaScript, ejecuta `python3 _tools/version_assets.py` e incluye los cambios en el mismo commit. El script calcula una huella por archivo y actualiza las URL de los módulos que lo importan hasta llegar a `index.html`. Así el navegador puede reutilizar los recursos que no cambiaron. Para comprobar las referencias sin escribir archivos, ejecuta `python3 _tools/version_assets.py --check`.
