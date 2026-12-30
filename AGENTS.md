# Pengyi Labs — un repositorio, un sitio, una sección por carpeta

Este repositorio publica **pengyilabs.com** con **un solo proyecto Netlify** (`pengyilabs`) y
**un solo dominio**. No hay subdominios ni un segundo sitio: cada sección vive en una carpeta
dentro de `sections/`, el build raíz la compila a `dist/<sección>/` y Netlify publica `dist/`.

Netlify ejecuta `npm run build:dist` y publica `dist/` (ver `netlify.toml`). El índice del sitio
en `/` pertenece a la raíz, no a ninguna sección.

## Mapa sección → dueño

| Sección | Carpeta | URL | Dueño (CODEOWNERS) | Estado |
| --- | --- | --- | --- | --- |
| Gaming | `sections/gaming/` | `/gaming/` | `@pengyilabs/gaming-owners` | publicado (sitio original migrado) |
| PhD | `sections/phd/` | `/phd/` | `@pengyilabs/phd-owners` | publicado (portafolio bilingüe de conocimiento) |
| IA en China | `sections/china-ai/` | `/china-ai/` | `@pengyilabs/china-ai-owners` | placeholder |
| Trabajo | `sections/work/` | `/work/` | `@pengyilabs/work-owners` | placeholder |
| Compartido | `shared/` | — (no es una página) | `@pengyilabs/shared-owners` | registro del sitio y assets comunes |
| Raíz | `build.js`, `AGENTS.md`, `CODEOWNERS`, `netlify.toml`, `.github/` | `/` | `@pengyilabs/platform-owners` | plataforma |

Los equipos `@pengyilabs/<sección>-owners` son el esquema de propiedad. **Deben existir en la
organización de GitHub para que CODEOWNERS aplique**; si un equipo no existe, GitHub ignora esa
línea y el PR no exige review de ese dueño. Crear equipos o tocar settings del repositorio está
fuera de alcance sin pedido explícito.

## Build

```bash
npm run build        # todas las secciones -> dist/<sección>/ + índice, 404, robots, sitemap, _redirects
npm run build:dist   # alias exacto que usa Netlify (netlify.toml)
npm --prefix sections/gaming run build   # una sola sección, mismo resultado que el build raíz
npm run check        # build + verificaciones de aislamiento, CSS y enlaces
```

- Cada sección tiene **su propio `package.json` y su propio `build.js`**. El build raíz los ejecuta
  con `SECTION_OUT_DIR`, `SECTION_BASE_PATH` y `SECTION_MANIFEST`.
- El build de una sección usa **solo Node** (sin dependencias): Netlify instala únicamente las
  dependencias de la raíz. Las dependencias de `sections/gaming/package.json` (cheerio) son solo
  para los scripts de datos, nunca para el build.
- **Un build fallido de una sección bloquea el deploy completo.** Es intencional: no se desactivan
  secciones ni se toca Netlify para esquivarlo. Se arregla la sección.

## Reglas de aislamiento

- Una sección **no puede importar de otra sección**. Solo de `shared/` (lectura) y de sus propios
  archivos.
- `shared/` tiene **un único dueño**. Cualquier cambio ahí es un **PR aparte, revisado aparte**,
  nunca un efecto colateral de arreglar una página.
- Cada sección **prefija todo su CSS con su scope id** (tabla de abajo), así ninguna puede
  reestilizar a otra. Lo único sin prefijo permitido es el reset de documento
  (`html, body { margin: 0 }`, `box-sizing`, scrollbars), que solo afecta a los documentos HTML de
  esa sección.
- Cada sección incluye su propio `AGENTS.md` con: qué es, su carpeta, su comando de build, qué
  puede importar y qué no debe tocar nunca.

| Sección | Scope CSS |
| --- | --- |
| Gaming | `#s-gaming` |
| PhD | `#phd-root` |
| IA en China | `#china-ai-root` |
| Trabajo | `#work-root` |

`npm run check` verifica todo lo anterior: secciones registradas, archivos obligatorios, ausencia de
referencias cruzadas, prefijos de CSS, que `netlify.toml` siga igual y que los enlaces internos del
sitio compilado resuelvan.

## Ramas y pull requests

- Rama: `section/<sección>/<slug-corto>` (ej. `section/phd/publications-list`).
- **Una rama, un PR, una sección.** No se mezclan dos secciones en el mismo PR.
- **Nunca se hace push a `main`.** Todo llega por pull request; `main` solo recibe merges.
- Excepción: los cambios estructurales del sitio (como el bootstrap de esta estructura) usan una
  rama explícita `bootstrap/<slug>` y un solo PR que, por definición, toca varias secciones. La
  descripción debe justificar la excepción.
- **CODEOWNERS** mapea cada `sections/<sección>/` a su dueño. Un PR que toque dos secciones exige
  el review del segundo dueño; si toca `shared/` o la raíz, exige review de sus dueños.
- La descripción del PR debe decir: **qué sección**, **qué cambió**, **si se tocó `shared/` (y por
  qué)** y **qué debe mirar el reviewer**. Usa la plantilla de `.github/PULL_REQUEST_TEMPLATE.md`.
- Prohibido sin pedido explícito: cambios de **DNS, dominio, settings del proyecto Netlify o
  settings del repositorio**.

## Cómo añadir una sección

1. PR a `shared/`: registrar la sección en `shared/sections.json` (`id`, `path`, `basePath`,
   `cssScope`, `name`, `tagline`, `status`). Es un PR deliberado y revisado por `shared-owners`.
2. Crear `sections/<id>/` con `package.json`, `build.js`, `index.html`, `styles.css` y `AGENTS.md`.
3. Añadir `/sections/<id>/ @pengyilabs/<id>-owners` a `CODEOWNERS`.
4. `npm run check` en verde.

## Estructura

```
build.js                 build raíz: compila secciones y escribe las páginas del sitio
package.json             sin dependencias; scripts build / build:dist / check
netlify.toml             proyecto Netlify existente (no editar por conveniencia)
shared/                  registro del sitio y assets comunes (un solo dueño)
  sections.json            lista de secciones que compila y enlaza el build raíz
  assets/og.png            imagen social del sitio
sections/<sección>/      una carpeta autocontenida por sección
  package.json             nombre, scripts, deps propias
  build.js                 compila la sección a dist/<sección>/ (solo Node)
  index.html               plantilla de la sección
  styles.css               CSS con prefijo de scope
  AGENTS.md                contrato de la sección
scripts/check-isolation.js  verificaciones de `npm run check`
dist/                    salida del build (no versionada; la publica Netlify)
```
