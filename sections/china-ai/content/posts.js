// Feed index. Body copy lives in pages/hilos/<slug>.html so every thread follows the
// same template; this file holds what every page needs before the body: slug, source,
// kind, tags, original metadata, metrics and the Spanish title/standfirst.
//
// Nothing here may be invented. `metrics` is a snapshot of the forum counters on the
// capture date, or null when the source publishes none (WeChat). `original.url` must
// point to the real source.

module.exports = [
  {
    slug: 'trae-agent-team-trabajo-local',
    source: 'trae-wechat',
    kind: 'translation',
    pinned: true,
    tags: ['agentes', 'herramientas'],
    original: {
      title: 'TRAE Agent Team 已支持本地开工！',
      url: 'https://mp.weixin.qq.com/s/bm2lFlPdo5PL7cFn_jo_RQ',
      author: 'TRAE.ai',
      lang: 'zh-CN',
      id: 'gh_f5ae7e78ca23:1798530300',
      publishedAt: '2026-12-29T15:45:00+08:00',
    },
    capturedAt: '2026-12-30T10:12:00+08:00',
    translatedAt: '2026-12-30',
    es: {
      title: 'TRAE Agent Team ya trabaja en tu computadora, sin subir el código a GitHub',
      standfirst:
        'El agente puede leer y escribir archivos locales, usar el entorno de la máquina y repartir tareas entre varias computadoras. Lo que el anuncio dice —y lo que deja sin responder— para quien desarrolla desde América Latina.',
    },
    metrics: null,
    media: null,
  },
  {
    slug: 'china-ley-ia-primera-lectura',
    source: 'trae-forum',
    kind: 'translation',
    pinned: false,
    tags: ['politica'],
    original: {
      title: '《人工智能法（草案）》提请十四届全国人大常委会初次审议',
      url: 'https://forum.trae.cn/t/topic/624837',
      author: 'JasonShane (equipo TRAE)',
      lang: 'zh-CN',
      id: 'forum:624837',
      publishedAt: '2026-12-28T20:22:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-30',
    es: {
      title: 'China presenta su primera Ley de IA: 6 capítulos y 81 artículos',
      standfirst:
        'El borrador llegó esta semana a su primera lectura en el Comité Permanente. Traza un marco con clasificación por riesgo y deja las reglas de cada sector para después. Todavía no hay texto final ni calendario.',
    },
    metrics: { replies: 0, views: 13, likes: 0, at: '2026-12-30' },
    media: null,
  },
  {
    slug: 'magi-2-video-open-source',
    source: 'trae-forum',
    kind: 'translation',
    pinned: false,
    tags: ['modelos'],
    original: {
      title: 'MAGI-2 基础模型现已开源！',
      url: 'https://forum.trae.cn/t/topic/633296',
      author: 'JasonShane (equipo TRAE)',
      lang: 'zh-CN',
      id: 'forum:633296',
      publishedAt: '2026-12-29T14:13:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-30',
    es: {
      title: 'MAGI-2: 482.000 millones de parámetros para generar vídeo con audio',
      standfirst:
        'Sand AI publicó los pesos de un generador de vídeo con audio nativo, 16 pasos de muestreo y 540p o 720p. Los detalles confirmados, y las preguntas que el anuncio no responde.',
    },
    metrics: { replies: 0, views: 20, likes: 1, at: '2026-12-30' },
    media: null,
  },
  {
    slug: 'mcp-cinco-sistemas-internos',
    source: 'trae-forum',
    kind: 'summary',
    pinned: false,
    tags: ['agentes', 'herramientas'],
    original: {
      title: '把 5 个内部系统包成 MCP 工具，Agent 才真的能干活',
      url: 'https://forum.trae.cn/t/topic/615868',
      author: '用户1040',
      lang: 'zh-CN',
      id: 'forum:615868',
      publishedAt: '2026-12-21T10:37:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-30',
    es: {
      title: 'Cinco sistemas internos convertidos en herramientas MCP que el agente sí usa',
      standfirst:
        'Tras tres rondas de cambios, un equipo concluyó que el agente falla más por el diseño de las herramientas que por el modelo. Cuatro reglas concretas y dos errores que cuestan caro.',
    },
    metrics: { replies: 0, views: 21, likes: 3, at: '2026-12-30' },
    media: null,
  },
  {
    slug: 'opc-subagentes-trabajo',
    source: 'trae-forum',
    kind: 'summary',
    pinned: false,
    tags: ['agentes', 'trabajo'],
    original: {
      title: 'OPC研究所：TRAE SubAgent协作工作流',
      url: 'https://forum.trae.cn/t/topic/609568',
      author: '君de核弹',
      lang: 'zh-CN',
      id: 'forum:609568',
      publishedAt: '2026-12-06T15:43:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-30',
    es: {
      title: 'Un equipo de subagentes para una sola persona: el experimento OPC con TRAE',
      standfirst:
        'Un usuario de la comunidad repartió su trabajo entre TRAE como jefe de proyecto y dos ejecutores, con cinco niveles de esfuerzo. Lo valioso no es la demo: es el registro de aceptación.',
    },
    metrics: { replies: 0, views: 55, likes: 5, at: '2026-12-30' },
    media: null,
  },
];
