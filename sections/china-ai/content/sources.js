// Source registry. One entry per account or community that the section translates.
//
// Rules enforced by build.js:
//   - `status: 'active'` needs a URL, an access method and descriptive copy.
//   - `status: 'planned'` may not have any post (no data is invented ahead of verification).
//   - Every post in content/posts.js must reference an existing active source.
//
// Adding QwenWork or WorkBuddy means verifying its official account/forum, filling the
// handle and URL, and only then switching `status` to 'active'.

module.exports = [
  {
    id: 'trae-wechat',
    kind: 'wechat',
    status: 'active',
    name: 'TRAE.ai',
    nameEs: 'TRAE.ai (WeChat)',
    handle: { wechat: 'TRAE.ai', biz: 'gh_f5ae7e78ca23' },
    url: 'https://mp.weixin.qq.com/',
    lang: 'zh-CN',
    timezone: 'Asia/Shanghai',
    access: {
      method: 'browser',
      note: 'Las peticiones automatizadas reciben una verificación anti-bot («环境异常»). Cada artículo se abre en un navegador y se traduce a mano.',
    },
    description:
      'Cuenta oficial de TRAE en WeChat. Publica anuncios de producto, guías y campañas; es la vía más directa para ver lo que la compañía lanza en China.',
    coverage: 'Anuncios oficiales de producto y campañas.',
    accessNote:
      'WeChat bloquea la lectura automatizada con una verificación. La captura es manual, artículo por artículo, desde un navegador real.',
    frequency: 'Irregular; varias publicaciones por semana.',
    attribution: 'TRAE.ai (ByteDance). Traducción propia con enlace al artículo original.',
    addedAt: '2026-12-30',
  },
  {
    id: 'trae-forum',
    kind: 'forum',
    status: 'active',
    name: 'TRAE 官方中文社区',
    nameEs: 'Foro oficial de TRAE',
    handle: { discourse: 'forum.trae.cn' },
    url: 'https://forum.trae.cn/',
    lang: 'zh-CN',
    timezone: 'Asia/Shanghai',
    access: {
      method: 'public-json',
      endpoints: [
        'https://forum.trae.cn/latest.json',
        'https://forum.trae.cn/c/<slug>/<id>.json',
        'https://forum.trae.cn/t/<id>.json',
        'https://forum.trae.cn/latest.rss',
      ],
      note: 'La lectura es anónima; publicar o responder exige una cuenta de Doubao.',
    },
    description:
      'Foro oficial en chino de TRAE, sobre Discourse. Reúne anuncios, soporte, tutoriales, concursos y proyectos de la comunidad.',
    coverage:
      'Anuncios oficiales, AI充电站 y Agent模式专区; de los hilos de comunidad se publica un resumen, no la traducción completa.',
    accessNote:
      'La lectura pública funciona por JSON y RSS sin sesión. Al 30 dic 2026 el foro tenía 102.445 temas y 863.031 mensajes.',
    frequency: 'Decenas de temas por día; aquí se seleccionan unos pocos.',
    attribution: 'TRAE 官方中文社区. Traducción o resumen propio con enlace al tema original.',
    addedAt: '2026-12-30',
  },
  {
    id: 'qwen-work',
    kind: 'wechat',
    status: 'planned',
    name: 'QwenWork',
    nameEs: 'QwenWork',
    handle: {},
    url: '',
    lang: 'zh-CN',
    timezone: 'Asia/Shanghai',
    access: { method: 'tbd', note: 'Pendiente de verificar cuenta oficial, foro y URL.' },
    description: '',
    coverage: '',
    accessNote: '',
    frequency: '',
    attribution: '',
    addedAt: '2026-12-30',
    verification: ['cuenta oficial de WeChat', 'foro o canal público', 'URL canónica'],
  },
  {
    id: 'work-buddy',
    kind: 'wechat',
    status: 'planned',
    name: 'WorkBuddy',
    nameEs: 'WorkBuddy',
    handle: {},
    url: '',
    lang: 'zh-CN',
    timezone: 'Asia/Shanghai',
    access: { method: 'tbd', note: 'Pendiente de verificar cuenta oficial, foro y URL.' },
    description: '',
    coverage: '',
    accessNote: '',
    frequency: '',
    attribution: '',
    addedAt: '2026-12-30',
    verification: ['cuenta oficial de WeChat', 'foro o canal público', 'URL canónica'],
  },
];
