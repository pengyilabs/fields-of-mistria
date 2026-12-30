// Feed index. Every entry is a full translation of the original Chinese post (never a
// summary and never the replies). The body lives in pages/hilos/<slug>.html; the feed
// excerpt is extracted from that body at build time, so it cannot drift from the text.
//
// `es.title` is a faithful translation of `original.title`, not a rewrite. No invented
// data: `original` points to the real post and its real publish time in Beijing.
// Metrics are not stored because they are not part of the post.

module.exports = [
  {
    slug: 'trae-agent-team-trabajo-local',
    source: 'trae-wechat',
    pinned: true,
    tags: ['agentes', 'herramientas'],
    es: {
      title: '¡TRAE Agent Team ya permite trabajar en local!',
    },
    original: {
      title: 'TRAE Agent Team 已支持本地开工！',
      url: 'https://mp.weixin.qq.com/s/bm2lFlPdo5PL7cFn_jo_RQ',
      author: 'TRAE.ai',
      lang: 'zh-CN',
      id: 'gh_f5ae7e78ca23:1798530300',
      publishedAt: '2026-12-29T15:45:00+08:00',
    },
    capturedAt: '2026-12-30T10:12:00+08:00',
    translatedAt: '2026-12-31',
  },
  {
    slug: 'china-ley-ia-primera-lectura',
    source: 'trae-forum',
    tags: ['politica'],
    es: {
      title:
        'El proyecto de Ley de Inteligencia Artificial se somete a la primera revisión del Comité Permanente de la XIV Asamblea Popular Nacional',
    },
    original: {
      title: '《人工智能法（草案）》提请十四届全国人大常委会初次审议',
      url: 'https://forum.trae.cn/t/topic/624837',
      author: 'JasonShane (equipo TRAE)',
      lang: 'zh-CN',
      id: 'forum:624837',
      publishedAt: '2026-12-28T20:22:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-31',
  },
  {
    slug: 'magi-2-video-open-source',
    source: 'trae-forum',
    tags: ['modelos'],
    es: {
      title: '¡El modelo base MAGI-2 ya es de código abierto!',
    },
    original: {
      title: 'MAGI-2 基础模型现已开源！',
      url: 'https://forum.trae.cn/t/topic/633296',
      author: 'JasonShane (equipo TRAE)',
      lang: 'zh-CN',
      id: 'forum:633296',
      publishedAt: '2026-12-29T14:13:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-31',
  },
  {
    slug: 'mcp-cinco-sistemas-internos',
    source: 'trae-forum',
    tags: ['agentes', 'herramientas'],
    es: {
      title: 'Envuelve 5 sistemas internos como herramientas MCP para que el Agent realmente pueda trabajar',
    },
    original: {
      title: '把 5 个内部系统包成 MCP 工具，Agent 才真的能干活',
      url: 'https://forum.trae.cn/t/topic/615868',
      author: '用户1040',
      lang: 'zh-CN',
      id: 'forum:615868',
      publishedAt: '2026-12-21T10:37:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-31',
  },
  {
    slug: 'opc-subagentes-trabajo',
    source: 'trae-forum',
    tags: ['agentes', 'trabajo'],
    es: {
      title: 'Instituto OPC: flujo de trabajo colaborativo de TRAE SubAgent',
    },
    original: {
      title: 'OPC研究所：TRAE SubAgent协作工作流',
      url: 'https://forum.trae.cn/t/topic/609568',
      author: '君de核弹',
      lang: 'zh-CN',
      id: 'forum:609568',
      publishedAt: '2026-12-06T15:43:00+08:00',
    },
    capturedAt: '2026-12-30T11:30:00+08:00',
    translatedAt: '2026-12-31',
  },
  {
    slug: 'workbuddy-edicion-educativa',
    source: 'work-buddy',
    tags: ['educacion', 'trabajo'],
    es: {
      title:
        'Ya está disponible la edición de interés público educativo de WorkBuddy: los docentes pueden recibir 2000 puntos al mes',
    },
    original: {
      title: 'WorkBuddy教育公益版上线，老师每月可领2000积分',
      url: 'https://mp.weixin.qq.com/s/EDOPeycZ5e6SWcl06ETCPA',
      author: '腾讯WorkBuddy',
      lang: 'zh-CN',
      id: 'MzYzODgxODMzNQ==:1792385026',
      publishedAt: '2026-10-19T12:43:46+08:00',
    },
    capturedAt: '2026-12-31T09:30:00+08:00',
    translatedAt: '2026-12-31',
  },
];
