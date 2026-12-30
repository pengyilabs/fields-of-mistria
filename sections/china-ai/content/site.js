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
      'Lo que las cuentas chinas de IA publican y nadie traduce. Traducciones y resúmenes en español, con el original chino a la vista.',
    description:
      'Foro en español sobre inteligencia artificial en China: traducciones y resúmenes de cuentas y comunidades chinas, con enlace a la fuente original.',
  },

  kinds: {
    translation: 'Traducción completa',
    summary: 'Resumen traducido',
    excerpt: 'Extracto',
  },

  // One label per tag used in content/posts.js. The key is the URL segment.
  tags: {
    agentes: 'Agentes',
    herramientas: 'Herramientas',
    modelos: 'Modelos',
    politica: 'Política',
    trabajo: 'Trabajo',
  },

  ui: {
    sources: 'Fuentes',
    tags: 'Temas',
    latest: 'Últimos hilos',
    readThread: 'Leer hilo',
    original: 'Ver original',
    originalShort: 'Original',
    active: 'Activa',
    planned: 'En preparación',
    noResponses: 'Sin respuestas',
    responses: 'respuestas',
    views: 'vistas',
    official: 'Artículo oficial',
    forumData: 'Datos del foro',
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
    translationNote: {
      translation:
        'Traducción de Pengyi Labs. Las citas literales están en chino y el texto original manda.',
      summary:
        'Resumen traducido por Pengyi Labs. El texto completo está en el original enlazado.',
      excerpt:
        'Extracto traducido por Pengyi Labs. El texto completo está en el original enlazado.',
    },
  },

  footer: {
    line: 'IA en China es una sección de Pengyi Labs.',
    fineprint: 'Sin cuentas, sin comentarios: solo lectura, con la fuente original siempre enlazada.',
  },

  method: {
    kicker: 'Política editorial',
    title: 'Cómo traducimos',
    lead:
      'Este foro se lee. No hay registro, ni comentarios, ni reacciones. Todo lo que aparece aquí existe antes en chino, en una cuenta o un foro que enlazamos.',
    sections: [
      {
        title: 'Qué traducimos',
        html:
          '<p>Los anuncios oficiales se traducen completos. Los hilos de comunidad se resumen: conservan las ideas, los datos y los enlaces, pero no reproducen el texto entero.</p>' +
          '<p>Cada hilo declara qué es: <strong>traducción completa</strong> o <strong>resumen traducido</strong>. No publicamos traducciones automáticas sin revisión.</p>',
      },
      {
        title: 'Cómo citamos',
        html:
          '<p>El título original en chino, el autor, la fecha de publicación en hora de Pekín y el enlace a la fuente están en cada hilo, no en un pie escondido. El lector tiene que poder comprobar lo que lee.</p>',
      },
      {
        title: 'Fechas y métricas',
        html:
          '<p>Las fechas son las de la publicación original, en UTC+8, y se muestran sin convertir al huso del lector: un anuncio del 29 en Pekín no debería aparecer como del 28 en Ciudad de México.</p>' +
          '<p>Las vistas, respuestas y reacciones son una foto del día de captura y se muestran con esa fecha. Cuando la fuente no publica contadores —WeChat, por ejemplo— no inventamos ninguno.</p>',
      },
      {
        title: 'Imágenes',
        html:
          '<p>No rehospedamos imágenes de terceros sin licencia clara. WeChat, además, bloquea el hotlink: la misma URL devuelve la imagen sin <code>Referer</code> y un marcador de 2 KB desde otro sitio.</p>' +
          '<p>Si una imagen se publica, se descarga, se le da texto alternativo en español y se acredita junto a ella.</p>',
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
