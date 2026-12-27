# shared/ — lo único compartido entre secciones

## Qué es
La carpeta compartida del sitio: el registro de secciones que compila el build raíz y los assets
comunes. **No es una sección y no se publica en ninguna URL propia.**

Contenido actual:
- `sections.json` — registro del sitio: nombre, idioma y URL de respaldo, y la lista de secciones
  (`id`, `path`, `basePath`, `cssScope`, `name`, `tagline`, `status`, `legacy`). El build raíz
  compila y enlaza exactamente lo que dice este archivo; el índice de `/` se genera a partir de él.
- `assets/og.png` — imagen social del sitio. El build raíz la publica en `/og.png` y la copia
  dentro de cada sección que la declara.

## Dueño
`@pengyilabs/shared-owners`. Un solo dueño, deliberado: es el punto donde se coordinan las
secciones.

## Reglas
- Cualquier cambio aquí es un **PR aparte** (`shared/<slug-corto>`), nunca un efecto colateral de
  arreglar una página de una sección.
- Un PR que toque `shared/` debe decirlo en la descripción y explicar por qué; afecta a todas las
  secciones, así que el review es de `shared-owners` y conviene avisar a los dueños de sección.
- No se mete lógica, estilos ni contenido de una sección concreta: eso vive en `sections/<id>/`.
- Los cambios en `sections.json` deben mantener la coherencia con `CODEOWNERS` y con el `AGENTS.md`
  raíz (una sección nueva se registra en los tres sitios).
- No se usa para saltarse el aislamiento: las secciones solo leen de aquí, nunca escriben.

## Qué no debe tocar nunca
`docs`/assets de una sección, `build.js` raíz (salvo PR explícito de plataforma), `netlify.toml`,
DNS, dominio o settings de Netlify/GitHub.
