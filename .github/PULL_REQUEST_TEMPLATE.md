## Qué sección

<!-- sections/gaming | sections/phd | sections/china-ai | sections/work | shared/ | raíz
     Un PR toca una sola sección. Si toca dos, explica por qué (bootstrap estructural) y pide
     review al segundo dueño. -->

## Qué cambió

<!-- Resumen de los cambios y el porqué. Enlaces a las rutas o líneas relevantes. -->

## ¿Se tocó `shared/`?

- [ ] No
- [ ] Sí — por qué (esto exige review de `@pengyilabs/shared-owners`):

## Qué debe mirar el reviewer

<!-- Los 2-3 puntos concretos donde conviene fijarse; qué es fácil de romper. -->

## Checklist

- [ ] `npm run check` en verde (build + aislamiento + enlaces)
- [ ] La sección compila sola: `npm --prefix sections/<sección> run build`
- [ ] Sin imports ni enlaces cruzados a otra sección; solo `shared/` en lectura
- [ ] CSS nuevo prefijado con el scope de la sección (`#s-gaming`, `#phd-root`, …)
- [ ] Sin cambios en `netlify.toml`, DNS, dominio, settings de Netlify ni del repositorio
- [ ] Rama `section/<sección>/<slug>` y ningún push directo a `main`
