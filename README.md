# Portafolio · Matías Vigneau

Portafolio personal construido con enfoque minimalista en fondo obsidiana, **texto molecular interactivo en HTML5 Canvas** (física de partículas + enlaces moleculares + morphing en 60fps) y **bordes iluminados por proximidad al cursor** en todas las tarjetas.

## Estructura

- `index.html`: marcado semántico y secciones (`Inicio`, `Proyectos`, `Stack`, `Trayectoria`, `Contacto`).
- `data.js`: fuente única de datos (perfil, proyectos, stack, formación y certificaciones). **Edita este archivo para agregar nuevos proyectos o certificados.**
- `molecules.js`: motor molecular interactivo en Canvas 2D con rejilla espacial $O(N)$, repulsión magnética al cursor, ondas de dispersión al clic y morphing suave entre palabras.
- `app.js`: renderizado modular, motor de iluminación de bordes por proximidad (`--mx`, `--my`), filtros de proyectos, modal de arquitectura (`<dialog>`) y scroll-spy.
- `styles.css`: diseño oscuro obsidiana con grilla reactiva al cursor, Bento Grid responsivo y soporte `prefers-reduced-motion`.

## Ejecutar localmente

```bash
python3 -m http.server 8790
```

Luego abre `http://127.0.0.1:8790`.

## Desplegar en Vercel

```bash
vercel deploy --prod --yes
```
