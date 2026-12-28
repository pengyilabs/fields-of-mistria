// Copy shared by every page of the section, in both languages.
// English is the working language of the site; Spanish is a full translation,
// not a summary, so a reader can stay in one language from the first click.

module.exports = {
  categories: [
    {
      id: 'china',
      en: {
        name: 'Working with China',
        question: 'How does a Chinese partner, platform or supplier actually behave in Latin America?',
      },
      es: {
        name: 'Trabajar con China',
        question: '¿Cómo se comporta de verdad un socio, plataforma o proveedor chino en América Latina?',
      },
    },
    {
      id: 'vendors',
      en: {
        name: 'Chinese or US AI vendors',
        question: 'When the choice is between a Chinese model and an American one, what decides it?',
      },
      es: {
        name: 'Proveedores de IA chinos o estadounidenses',
        question: 'Cuando la elección es entre un modelo chino y uno estadounidense, ¿qué la decide?',
      },
    },
    {
      id: 'sme',
      en: {
        name: 'AI adoption in SMEs',
        question: 'What actually stops a small company from using AI?',
      },
      es: {
        name: 'Adopción de IA en PYMES',
        question: '¿Qué impide de verdad que una empresa pequeña use IA?',
      },
    },
    {
      id: 'theory',
      en: {
        name: 'Management theory, applied',
        question: 'Which theory explains the decision you are about to make?',
      },
      es: {
        name: 'Teoría de la gestión, aplicada',
        question: '¿Qué teoría explica la decisión que estás a punto de tomar?',
      },
    },
  ],

  kinds: {
    paper: { en: 'Paper note', es: 'Nota de artículo' },
    case: { en: 'Case note', es: 'Nota de caso' },
    research: { en: 'From my research', es: 'De mi investigación' },
    field: { en: 'Field note', es: 'Nota de campo' },
  },

  ui: {
    en: {
      htmlLang: 'en',
      brand: 'Pengyi Labs · PhD',
      navLabel: 'Section navigation',
      navProfile: 'Profile',
      navNotes: 'Notes',
      switchLabel: 'Español',
      footerLine: 'Knowledge portfolio · Chengdu, China · Updated December 2026',
      fineprint:
        'Every note names its source. The writing is based on my own coursework and research log at UESTC and on published papers; personal record data (student number, ID documents, contact details) is not published. No publication or case is claimed that does not exist.',
      sourceHeading: 'Source',
      sourceLink: 'Open the source',
      backToNotes: '← All notes',
      updated: 'Updated',
      profileTitle: 'Rob Moya — AI adoption, China–Latin America, and what the evidence says',
      profileDescription:
        'Knowledge portfolio of Rob Moya: MBA, PhD student in business administration at UESTC in Chengdu, eleven years in software. Notes on AI adoption, Chinese and US vendors, and management theory.',
      notesTitle: 'Notes on China, AI vendors and SME adoption — Rob Moya',
      notesDescription:
        'Working notes organised by the questions companies ask: working with China, choosing between Chinese and US AI vendors, AI adoption in SMEs, and management theory applied.',
    },
    es: {
      htmlLang: 'es',
      brand: 'Pengyi Labs · Doctorado',
      navLabel: 'Navegación de la sección',
      navProfile: 'Perfil',
      navNotes: 'Notas',
      switchLabel: 'English',
      footerLine: 'Portafolio de conocimiento · Chengdu, China · Actualizado en diciembre de 2026',
      fineprint:
        'Cada nota indica su fuente. El contenido se basa en mi propio trabajo de curso y registro de investigación en UESTC y en artículos publicados; no se publican datos del expediente (número de estudiante, documentos de identidad, datos de contacto). No se anuncia ninguna publicación ni ningún caso que no exista.',
      sourceHeading: 'Fuente',
      sourceLink: 'Abrir la fuente',
      backToNotes: '← Todas las notas',
      updated: 'Actualizado',
      profileTitle: 'Rob Moya — adopción de IA, China–América Latina y lo que dice la evidencia',
      profileDescription:
        'Portafolio de conocimiento de Rob Moya: MBA, doctorando en administración de empresas en UESTC (Chengdu), once años en software. Notas sobre adopción de IA, proveedores chinos y estadounidenses, y teoría de la gestión.',
      notesTitle: 'Notas sobre China, proveedores de IA y adopción en PYMES — Rob Moya',
      notesDescription:
        'Notas de trabajo ordenadas por las preguntas que hacen las empresas: trabajar con China, elegir entre proveedores de IA chinos y estadounidenses, adopción de IA en PYMES y teoría de la gestión aplicada.',
    },
  },
};
