# AGENTS — sección `china-ai`

## Qué es esta sección

Inteligencia artificial en China, escrita en español.

## Carpeta

`sections/china-ai/`. Todo lo de la sección vive aquí y nada de la sección vive fuera.

## Cómo se construye

- En solitario: `npm --prefix sections/china-ai run build`.
- Desde la raíz, `npm run build` construye todas las secciones.

## Qué puede importar

Solo sus propios archivos y activos de solo lectura de `shared/`. Nunca otro `sections/*`.

## Qué no debe tocar nunca

Otras carpetas `sections/*`, el `build.js` de la raíz, el `package.json` de la raíz, `netlify.toml`, `shared/`, `CODEOWNERS`, `.github/`, ni la configuración de DNS, dominio, proyecto de Netlify o del repositorio.

## Alcance de CSS

Todos los selectores de `sections/china-ai/styles.css` empiezan por `#china-ai-root`. Únicas excepciones permitidas: `html, body { margin: 0; padding: 0; }` y `* { box-sizing: border-box; }`.

## Páginas

| Ruta | Contenido | Origen |
| --- | --- | --- |
| `/china-ai/` | Feed del foro: filas con fuente, fecha y extracto de la traducción | Generado desde `content/posts.js` |
| `/china-ai/hilo/<slug>/` | Un post original traducido completo | `pages/hilos/<slug>.html` + metadatos del índice |
| `/china-ai/fuente/<id>/` | Perfil de una fuente activa | Generado desde `content/sources.js` |
| `/china-ai/tema/<tag>/` | Archivo por tema | Generado desde el índice |
| `/china-ai/como-traducimos/` | Política editorial | `content/site.js` |

No hay cuentas, sesión, comentarios ni reacciones: el sitio es de solo lectura y enlaza la
conversación original. Es una decisión de producto, no una función pendiente.

## Modelo de contenido

- `content/sources.js`: registro de fuentes (`trae-wechat`, `trae-forum` y `work-buddy` activas;
  `qwen-work` en `planned`). Una fuente `planned` no puede tener hilos.
- `content/posts.js`: un objeto por hilo con `slug`, `source`, `tags`, `es.title` (traducción fiel
  del título original, sin reescribir), `original` (título, URL, autor, fecha con offset `+08:00`),
  `capturedAt` y `translatedAt`. No hay `kind`, `standfirst` ni `metrics`: todos los hilos son
  traducciones completas y el extracto del feed se extrae del propio cuerpo en el build.
- `pages/hilos/<slug>.html`: traducción completa del post original, con sus encabezados, listas,
  enlaces y orden. Prohibido añadir análisis, resúmenes, `aside.cia-significado` o comentario
  editorial. Solo se permite el enlace al original que renderiza el build al final.
- `content/translator.js`: una única nota de traductor para toda la sección. El build la inserta en
  cada hilo; cambiar ese archivo cambia todas las páginas.
- `content/site.js`: navegación, etiquetas, textos de interfaz y la política de traducción.

El build **falla** si falta una fuente, se repite un slug o una URL original, la fecha no lleva
`+08:00`, el título supera 160 caracteres, una fuente `planned` tiene hilos, un fragmento contiene
`cia-significado` o `<!-- resumen -->`, o falta la nota del traductor. También falla si queda un
token `__TOKEN__` sin reemplazar.

## Ingesta y derechos

- El build **no usa la red**. La captura es un paso aparte: JSON/RSS público del foro, navegador
  real para WeChat (bloquea peticiones automatizadas con una verificación).
- Todos los hilos son la traducción completa del post original, nunca de las respuestas. No hay
  resúmenes ni adaptaciones; no se publican traducciones automáticas sin revisión.
- Las imágenes, carteles y capturas no se reproducen ni se enlazan en caliente: WeChat devuelve un
  marcador de 2 KB cuando el `Referer` es de otro sitio. Esa parte solo se consulta en el original.
- Las fechas son las de Pekín y no se convierten al huso del lector.

## Estado actual

Publicado: 6 hilos (2 de WeChat, 4 del foro), 3 fuentes activas y 6 temas. La sección figura como
`live` en `shared/sections.json`, `INDEXABLE = true` en `build.js` y sus 17 URLs entran al sitemap:
feed, 6 hilos, 3 fuentes, 6 temas y la política editorial.

## Ramas y PRs

- Rama: `section/china-ai/<slug-corto>`.
- Regla: una rama, un PR, una sección.
- El PR debe indicar si se tocó `shared/` y por qué.

## Propiedad

Equipo: `@pengyilabs/china-ai-owners`. El equipo debe existir para que `CODEOWNERS` se aplique. El mapa sección → propietario está en el `AGENTS.md` de la raíz.
