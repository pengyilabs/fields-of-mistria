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
| `/china-ai/` | Feed del foro: filas con fuente, fecha, tipo y métricas del original | Generado desde `content/posts.js` |
| `/china-ai/hilo/<slug>/` | Un hilo traducido o resumido | `pages/hilos/<slug>.html` + metadatos del índice |
| `/china-ai/fuente/<id>/` | Perfil de una fuente activa | Generado desde `content/sources.js` |
| `/china-ai/tema/<tag>/` | Archivo por tema | Generado desde el índice |
| `/china-ai/como-traducimos/` | Política editorial | `content/site.js` |

No hay cuentas, sesión, comentarios ni reacciones: el sitio es de solo lectura y enlaza la
conversación original. Es una decisión de producto, no una función pendiente.

## Modelo de contenido

- `content/sources.js`: registro de fuentes (`trae-wechat` y `trae-forum` activas; `qwen-work` y
  `work-buddy` en `planned`). Una fuente `planned` no puede tener hilos.
- `content/posts.js`: un objeto por hilo con `slug`, `source`, `kind` (`translation` | `summary` |
  `excerpt`), `tags`, `original` (título, URL, autor, fecha con offset `+08:00`), `capturedAt`,
  `translatedAt`, título y entradilla en español, y `metrics` (foto real del foro o `null`).
- `pages/hilos/<slug>.html`: cuerpo en español. Cada fragmento necesita al menos un `<h2>` y un
  `<aside class="cia-significado">`; los resúmenes se marcan con `<!-- resumen -->`.
- `content/site.js`: navegación, etiquetas, textos de interfaz y la política de traducción.

El build **falla** si falta una fuente, se repite un slug o una URL original, la fecha no lleva
`+08:00`, la entradilla no mide entre 100 y 240 caracteres, una fuente `planned` tiene hilos o un
fragmento no cumple la plantilla. También falla si queda un token `__TOKEN__` sin reemplazar.

## Ingesta y derechos

- El build **no usa la red**. La captura es un paso aparte: JSON/RSS público del foro, navegador
  real para WeChat (bloquea peticiones automatizadas con una verificación).
- Anuncios oficiales: traducción completa. Hilos de comunidad: resumen traducido con enlace y
  crédito. No se publican traducciones automáticas sin revisión.
- Las imágenes no se rehospedan sin licencia clara ni se enlazan en caliente: WeChat devuelve un
  marcador de 2 KB cuando el `Referer` es de otro sitio.
- Las fechas son las de Pekín y no se convierten al huso del lector. Las métricas se muestran con
  su fecha de captura; si la fuente no publica contadores, se omiten.

## Estado actual

Publicado como vista previa: 5 hilos (1 de WeChat, 4 del foro), 2 fuentes activas y 5 temas.
Sigue con `noindex, follow` y fuera del sitemap (`INDEXABLE = false` en `build.js`) porque la
sección aún figura como `placeholder` en `shared/sections.json`. Pasar a indexable exige este PR
de sección **y** un PR aparte de `shared/` que cambie `status` a `live`.

## Ramas y PRs

- Rama: `section/china-ai/<slug-corto>`.
- Regla: una rama, un PR, una sección.
- El PR debe indicar si se tocó `shared/` y por qué.

## Propiedad

Equipo: `@pengyilabs/china-ai-owners`. El equipo debe existir para que `CODEOWNERS` se aplique. El mapa sección → propietario está en el `AGENTS.md` de la raíz.
