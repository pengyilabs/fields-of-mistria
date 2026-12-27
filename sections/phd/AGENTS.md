# AGENTS — sección `phd`

## Qué es esta sección

Investigación: publicaciones, proyectos y notas de investigación.

## Carpeta

`sections/phd/`. Todo lo de la sección vive aquí y nada de la sección vive fuera.

## Cómo se construye

- En solitario: `npm --prefix sections/phd run build`.
- Desde la raíz, `npm run build` construye todas las secciones.

## Qué puede importar

Solo sus propios archivos y activos de solo lectura de `shared/`. Nunca otro `sections/*`.

## Qué no debe tocar nunca

Otras carpetas `sections/*`, el `build.js` de la raíz, el `package.json` de la raíz, `netlify.toml`, `shared/`, `CODEOWNERS`, `.github/`, ni la configuración de DNS, dominio, proyecto de Netlify o del repositorio.

## Alcance de CSS

Todos los selectores de `sections/phd/styles.css` empiezan por `#phd-root`. Únicas excepciones permitidas: `html, body { margin: 0; padding: 0; }` y `* { box-sizing: border-box; }`.

## Estado actual

Placeholder. Lleva `noindex, follow`, no tiene contenido real y todavía no aparece en el sitemap.

## Ramas y PRs

- Rama: `section/phd/<slug-corto>`.
- Regla: una rama, un PR, una sección.
- El PR debe indicar si se tocó `shared/` y por qué.

## Propiedad

Equipo: `@pengyilabs/phd-owners`. El equipo debe existir para que `CODEOWNERS` se aplique. El mapa sección → propietario está en el `AGENTS.md` de la raíz.
