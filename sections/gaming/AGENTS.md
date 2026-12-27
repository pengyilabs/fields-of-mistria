# Sección Gaming

## Qué es
Herramientas del sitio original de Pengyi Labs: buscador de recetas e ingredientes y guía de
regalos de **Fields of Mistria**, más la calculadora de fabricación de **Palworld**. Es la
**sección de referencia**: el resto de secciones se crearon copiando su forma de trabajo.

Se publica en `/gaming/` (antes ocupaba la raíz del sitio; las URLs antiguas `/games/*` siguen
funcionando con redirects 301 generados por el build raíz).

## Carpeta
`sections/gaming/` — todo lo de la sección vive aquí: datos (`data.json`, `gifts-data.json`,
`palworld-*.json`, `translations.json`, `site.json`), imágenes (`images/`), cliente (`app.js`),
estilos (`styles.css`), plantilla (`index.html`), build (`build.js`) y los scripts de datos
(`src/`, con cheerio como dependencia propia).

## Build
```bash
npm --prefix sections/gaming run build   # solo esta sección -> dist/gaming/
npm run build                            # desde la raíz: todas las secciones
```
El build usa únicamente Node. Los scripts de `src/` (`npm run scrape`, `images`, `gifts`,
`palworld`, …) refrescan datos e imágenes desde la wiki del juego: necesitan red y
`npm install` dentro de esta carpeta. **No forman parte del build de despliegue.**

## Qué puede importar
- Sus propios archivos de `sections/gaming/`.
- `shared/` en **solo lectura** (`shared/assets/og.png` es la imagen social).

## Qué no debe tocar nunca
- Otra carpeta de `sections/*` (ni imports, ni assets, ni CSS, ni enlaces cruzados).
- `shared/` — cualquier cambio ahí es un PR aparte de `shared-owners`.
- `build.js` raíz, `package.json` raíz, `netlify.toml`, `scripts/`, `CODEOWNERS`, `.github/`.
- DNS, dominio, settings del proyecto Netlify y settings del repositorio.

## CSS y URLs
- Todo selector de `styles.css` va prefijado con `#s-gaming` (el wrapper del `index.html`). Lo
  único sin prefijo es el reset de documento (`html, body`, `box-sizing`, scrollbars).
- `app.js` deduce su prefijo público del `<script src>` y lo aplica a rutas, `fetch` y canonical
  (`sectionPath`). No introduzcas rutas absolutas nuevas sin pasarlas por `sectionPath`.
- Los datos con rutas de imagen se publican ya prefijadas con `/gaming/` (`assetUrl` en `build.js`).

## Flujo de trabajo
- Rama `section/gaming/<slug-corto>`, un PR, una sección. Nunca push a `main`.
- Dueño: `@pengyilabs/gaming-owners` (ver el mapa en el `AGENTS.md` raíz).
- La descripción del PR indica qué cambió, si se tocó `shared/` (y por qué) y qué revisar.
- El build de esta sección bloquea el deploy completo si falla: arréglalo, no lo desactives.
- Cualquier cambio visual debe compararse con la versión publicada: es la sección de referencia.
