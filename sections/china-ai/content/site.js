// Copy shared by every page of the section: navigation, labels, kind names and
// the translation policy. Spanish is the only language of the section; the
// original Chinese is quoted, never translated as an interface language.

module.exports = {
  sectionLabel: 'Pengyi Labs',
  brand: 'IA en China',

  nav: [
    { key: 'feed', label: 'Foro', href: '/' },
    { key: 'method', label: 'Cómo traducimos', href: '/como-traducimos/' },
  ],

  feed: {
    kicker: 'Pengyi Labs / Foro',
    title: 'IA en China',
    tagline:
      'Traducciones completas de lo que las cuentas y comunidades chinas de IA publican. Cada hilo enlaza el original en chino.',
    description:
      'Foro en español sobre inteligencia artificial en China: traducciones completas de cuentas y comunidades chinas, con enlace al original.',
  },

  // One label per tag used in content/posts.js. The key is the URL segment.
  tags: {
    agentes: 'Agentes',
    herramientas: 'Herramientas',
    modelos: 'Modelos',
    politica: 'Política',
    trabajo: 'Trabajo',
    educacion: 'Educación',
  },

  ui: {
    sources: 'Fuentes',
    tags: 'Temas',
    latest: 'Últimos hilos',
    readThread: 'Leer traducción',
    original: 'Ver original',
    originalShort: 'Original',
    active: 'Activa',
    planned: 'En preparación',
    profile: 'Perfil de la fuente',
    source: 'Fuente',
    sourceTitle: 'Título original',
    position: 'Hilo',
    updated: 'al',
    moreFrom: 'Más de',
    newest: 'Más reciente',
    older: 'Más antiguo',
    backToFeed: 'Volver al foro',
    allTags: 'Todos los temas',
  },

  footer: {
    line: 'IA en China es una sección de Pengyi Labs.',
    fineprint: 'Sin cuentas, sin comentarios: solo lectura, con la fuente original siempre enlazada.',
  },

  method: {
    kicker: 'Política editorial',
    title: 'Cómo traducimos',
    lead:
      'Todo lo que aparece aquí es una traducción completa del post original en chino. No hay resúmenes, adaptaciones ni comentarios añadidos.',
    sections: [
      {
        title: 'Traducción completa',
        html:
          '<p>Cada hilo traduce el post original completo, no las respuestas ni una selección. Se conservan los encabezados, las listas, los enlaces y el orden del texto.</p>' +
          '<p>No hay resúmenes, adaptaciones, opinión editorial ni secciones de análisis. Si el original no lo dice, la traducción no lo dice.</p>',
      },
      {
        title: 'Títulos y extractos',
        html:
          '<p>El título es una traducción fiel del título original; no se reescribe para buscar más clics. El extracto del feed es la primera frase de la propia traducción, no un texto aparte.</p>',
      },
      {
        title: 'Atribución',
        html:
          '<p>Cada hilo termina con un enlace al original en chino, que abre en una pestaña nueva con <code>rel="noopener noreferrer"</code>.</p>' +
          '<p>La nota del traductor es única para toda la sección: se define una vez y el build la renderiza en cada hilo. Cambiarla cambia todas las páginas.</p>',
      },
      {
        title: 'Fechas',
        html:
          '<p>Las fechas son las de la publicación original, en UTC+8, y se muestran sin convertir al huso del lector: un anuncio del 29 en Pekín no aparece como del 28 en Ciudad de México.</p>',
      },
      {
        title: 'Imágenes y contenido no textual',
        html:
          '<p>Las imágenes, carteles, capturas y tarjetas de preguntas frecuentes no se reproducen: WeChat bloquea el hotlink y no rehospedamos material de terceros sin licencia clara.</p>' +
          '<p>Esa información visual solo puede consultarse en el original enlazado. Es la parte que la traducción de texto no puede cubrir.</p>',
      },
      {
        title: 'Sin cuentas ni comentarios',
        html:
          '<p>No hay registro, sesión, comentarios ni reacciones. La conversación ocurre en la fuente original; aquí solo se enlaza. Es una decisión de producto, no una carencia.</p>',
      },
      {
        title: 'Correcciones',
        html:
          '<p>Si una traducción falla o una fecha no cuadra, abre un issue en el <a href="https://github.com/pengyilabs/pengyilabshub" rel="noopener noreferrer">repositorio</a>. Corregimos en la misma rama de la sección y dejamos el enlace original intacto.</p>',
      },
    ],
  },
};
