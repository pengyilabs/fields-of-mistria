# AGENTS — sección `phd`

## Qué es esta sección

Investigación. Presenta la línea doctoral, lo aprendido en el programa y el trabajo de
investigación que hay detrás, con la evidencia que lo sostiene. No es un currículum: es una
explicación pública de qué sé y cómo lo uso.

Tres páginas:

- `/phd/` — resumen: ficha doctoral, capacidades, líneas de investigación y estado actual.
- `/phd/aprendizaje/` — asignaturas, calificaciones, teoría y métodos, con su uso concreto.
- `/phd/investigacion/` — el hueco, las preguntas candidatas, el diseño y la revisión de literatura.

## Carpeta

`sections/phd/`. Todo lo de la sección vive aquí y nada de la sección vive fuera.

## Cómo se construye

- En solitario: `npm --prefix sections/phd run build`.
- Desde la raíz, `npm run build` construye todas las secciones.

El build de la sección usa solo Node:

- `index.html` es la plantilla común (cabecera, navegación, pie y tokens `__TITLE__`,
  `__DESCRIPTION__`, `__CANONICAL__`, `__OG_IMAGE__`, `__JSONLD__`, `__BASE__`).
- `pages/*.html` son los fragmentos de cuerpo, uno por página; se inyectan en `<!--#content-->`.
- `styles.css` es la única hoja de estilos de la sección.
- `build.js` escribe `dist/phd/index.html`, `dist/phd/aprendizaje/index.html`,
  `dist/phd/investigacion/index.html`, copia `styles.css` y registra las tres URLs en el
  manifest del sitemap.

## Contenido y fuentes

- El contenido se basa en el expediente doctoral propio y en la base Feishu **UESTC PhD Hub**
  (programa, asignaturas y calificaciones GMIS, teorías, métodos, algoritmos, biblioteca de
  artículos y registro de búsquedas). Las cifras publicadas —89 artículos, 57 ciclos, 52 teorías,
  59 métodos, 26 algoritmos— salen de esa base y deben contrastarse con ella antes de cambiarlas;
  no se estiman ni se redondean a la ligera.
- **No se inventan** credenciales, publicaciones, proyectos, notas ni resultados. Mientras no haya
  artículos aceptados, la sección dice que no hay publicaciones.
- **No se publican datos personales del expediente**: pasaporte, teléfono, número de estudiante,
  carnés, direcciones, contratos de alquiler, datos bancarios ni documentos de visado.
- Las preguntas de investigación se presentan como candidatas, no como hallazgos. El trabajo de
  campo y los resultados solo se anuncian cuando existen.

## Qué puede importar

Solo sus propios archivos y activos de solo lectura de `shared/`. Nunca otro `sections/*`.

## Qué no debe tocar nunca

Otras carpetas `sections/*`, el `build.js` de la raíz, el `package.json` de la raíz, `netlify.toml`,
`shared/`, `CODEOWNERS`, `.github/`, ni la configuración de DNS, dominio, proyecto de Netlify o del
repositorio.

El estado `placeholder` de esta sección en `shared/sections.json` (y la etiqueta «En construcción»
del índice) se cambia en un **PR aparte de `shared/`**, no aquí.

## Alcance de CSS

Todos los selectores de `sections/phd/styles.css` empiezan por `#phd-root`. Únicas excepciones
permitidas: `html, body { margin: 0; padding: 0; }` y `* { box-sizing: border-box; }`.

## Estado actual

Publicada y indexable: las tres páginas llevan `index, follow` y entran en el sitemap mediante el
manifest del build. El diseño mantiene el papel claro, el texto grafito y la serif académica de la
sección.

Pendiente fuera de esta carpeta: el PR de `shared/` que cambia `status` a `live` en
`shared/sections.json` para que el índice del sitio deje de mostrarla como «En construcción».

## Ramas y PRs

- Rama: `section/phd/<slug-corto>`.
- Regla: una rama, un PR, una sección.
- El PR debe indicar si se tocó `shared/` y por qué.

## Propiedad

Equipo: `@pengyilabs/phd-owners`. El equipo debe existir para que `CODEOWNERS` se aplique. El mapa
sección → propietario está en el `AGENTS.md` de la raíz.
