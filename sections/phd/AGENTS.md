# AGENTS — sección `phd`

## Qué es esta sección

Un **portafolio de conocimiento** en inglés y español, pensado para quien contrata en empresas
internacionales con vínculos con China. No es un currículum ni una página de doctorado: publica lo
que el autor sabe y lo demuestra con escritos —notas sobre artículos leídos, casos documentados,
extractos de su propia investigación y reflexiones de su carrera en software— para que quien lo
busque vea evidencia de experiencia.

## Páginas

| Ruta (EN) | Ruta (ES) | Contenido | Fragmento |
| --- | --- | --- | --- |
| `/phd/` | `/phd/es/` | Posicionamiento: qué sabe, a qué roles apunta, escritos seleccionados | `pages/en/index.html`, `pages/es/index.html` |
| `/phd/notes/` | `/phd/es/notas/` | Índice de notas por las preguntas que hacen las empresas | `pages/en/notes.html`, `pages/es/notas.html` |
| `/phd/notes/<slug>/` | `/phd/es/notas/<slug>/` | Una nota | `pages/en/notes/<slug>.html`, `pages/es/notas/<slug>.html` |

El inglés es el idioma principal (rutas sin prefijo, `hreflang="en"`, `x-default`); el español es
traducción completa en `/phd/es/`, enlazada con el selector de idioma del nav y con `hreflang`.

## Cómo se construye

- En solitario: `npm --prefix sections/phd run build`. Desde la raíz: `npm run build`.
- Solo Node, sin dependencias. `build.js` renderiza todas las páginas desde `index.html` (plantilla)
  y un fragmento de cuerpo por página, copia `styles.css` y escribe el manifest del sitemap.
- `content/notes.js` es el índice de notas: slug, categoría, tipo, fecha, título y entradilla en
  cada idioma, y el bloque de fuente. `content/site.js` tiene categorías y textos de interfaz.
- El build **falla** si una nota no tiene su bloque `class="phd-meaning"` («What this means for a
  company» / «Qué significa para una empresa») o si le falta una sección `<h2>`.
- Una nota nueva = una entrada en `content/notes.js` + dos fragmentos (EN y ES) con el mismo slug.

## Plantilla de una nota

Toda nota sigue la misma estructura, y es lo que la hace verificable:

1. Entradilla de una frase: el hallazgo, no el tema.
2. Secciones `<h2>`: qué se estudió, qué se encontró, cómo lo leo.
3. Límites del estudio, explícitos cuando los hay (muestra pequeña, un solo país, correlación).
4. `<aside class="phd-meaning">` con 3 viñetas: **qué significa para una empresa**.
5. Bloque de fuente, inyectado desde `content/notes.js`: cita completa y enlace al artículo, caso o
   investigación. Si no hay enlace público, se dice, no se inventa.

## De dónde sale el contenido

- La base Feishu **UESTC PhD Hub** (`YSnfbt8ZNat08Xs7hEOcf24CnVb`): programa, asignaturas y notas
  GMIS, biblioteca de artículos (89), registro de búsquedas (57), teoría (52), métodos (59),
  algoritmos (26) y documentos propios, incluida la reflexión de Teoría de la Gestión.
- La trayectoria declarada por el autor: MBA, doctorado en administración de empresas en UESTC,
  once años en software como desarrollador, gerente de producto en SaaS y fundador de un estudio.
- **No se inventan** publicaciones, casos, clientes, métricas ni resultados. Mientras no haya
  artículos aceptados, el sitio dice que no hay publicaciones.
- **No se publican datos del expediente**: número de estudiante, pasaporte, teléfono, carnés,
  contratos, datos bancarios ni documentos de visado.
- Las cifras publicadas (89 artículos, 57 ciclos, 68 celdas, 52/59/26 en teoría/métodos/algoritmos)
  se contrastan con la base antes de cambiarlas; no se redondean al alza.

## Qué puede importar

Solo sus propios archivos y activos de solo lectura de `shared/`. Nunca otro `sections/*`.

## Qué no debe tocar nunca

Otras carpetas `sections/*`, el `build.js` de la raíz, el `package.json` de la raíz, `netlify.toml`,
`shared/`, `CODEOWNERS`, `.github/`, ni la configuración de DNS, dominio, proyecto de Netlify o del
repositorio.

El registro de la sección (`status`, `tagline`) vive en `shared/sections.json` y se cambia en un
**PR aparte de `shared/`**, no aquí.

## Alcance de CSS

Todos los selectores de `sections/phd/styles.css` empiezan por `#phd-root`. Únicas excepciones
permitidas: `html, body { margin: 0; padding: 0; }` y `* { box-sizing: border-box; }`.

## Ramas y PRs

- Rama: `section/phd/<slug-corto>`.
- Regla: una rama, un PR, una sección. Nunca push a `main`.
- El PR debe indicar si se tocó `shared/` y por qué.

## Propiedad

Equipo: `@pengyilabs/phd-owners`. El mapa sección → propietario está en el `AGENTS.md` de la raíz.
