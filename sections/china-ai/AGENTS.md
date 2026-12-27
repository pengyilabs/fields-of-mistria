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

## Estado actual

Placeholder. Lleva `noindex, follow`, no tiene contenido real y todavía no aparece en el sitemap.

## Ramas y PRs

- Rama: `section/china-ai/<slug-corto>`.
- Regla: una rama, un PR, una sección.
- El PR debe indicar si se tocó `shared/` y por qué.

## Propiedad

Equipo: `@pengyilabs/china-ai-owners`. El equipo debe existir para que `CODEOWNERS` se aplique. El mapa sección → propietario está en el `AGENTS.md` de la raíz.
