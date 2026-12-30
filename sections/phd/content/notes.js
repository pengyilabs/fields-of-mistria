// One entry per note. Body copy lives in pages/<lang>/notes/<slug>.html so that
// each post follows the same template; this file holds what every page needs
// before the body: slug, category, kind, date, both titles, both standfirsts and
// the source block.
//
// Sources must be real: a paper in the research library, a documented case, or my
// own research. Nothing here may be invented or rounded into a stronger claim.

module.exports = [
  {
    slug: 'alibaba-mexico',
    category: 'china',
    kind: 'case',
    date: '2026-12-17',
    en: {
      title: 'Alibaba entered Mexico through training and consultancy, not through its platform',
      standfirst:
        'A case study of Alibaba’s Mexican subsidiary shows what a Chinese platform does when it is the newcomer in a market owned by someone else — and why the first phase of the relationship is services.',
    },
    es: {
      title: 'Alibaba entró a México con formación y consultoría, no con su plataforma',
      standfirst:
        'Un estudio de caso de la filial mexicana de Alibaba muestra qué hace una plataforma china cuando llega tarde a un mercado que ya tiene dueño, y por qué la primera fase de la relación son servicios.',
    },
    source: {
      label:
        'Larios-Hernández, G. J. (2024). Alibaba in Mexico: Adapting the digital villages model to Latin America. The Information Society, 40(2), 120–135.',
      url: 'https://doi.org/10.1080/01972243.2024.2315878',
    },
  },
  {
    slug: 'supplier-dependence',
    category: 'china',
    kind: 'paper',
    date: '2026-12-10',
    en: {
      title: 'Supplier dependence and customer dependence are not the same risk',
      standfirst:
        'Data on 18,414 Chinese SME-years suggests that concentrating on the customer side can raise profit and growth, while dependence on the supply side eats margin. Direction matters more than size.',
    },
    es: {
      title: 'Depender de un proveedor y depender de un cliente no es el mismo riesgo',
      standfirst:
        'Datos de 18.414 empresas-año chinas sugieren que concentrarse en el lado del cliente puede subir beneficio y crecimiento, mientras que depender del lado del proveedor erosiona el margen. La dirección importa más que el tamaño.',
    },
    source: {
      label:
        'Zhang, H., Hu, M., & Jiang, S. (2025). Profit or Growth? The Impacts of Supplier Dependence and Customer Dependence on SMEs’ Performance. Sustainability, 17(3), 1302.',
      url: 'https://doi.org/10.3390/su17031302',
    },
  },
  {
    slug: 'chatbot-country-of-origin',
    category: 'vendors',
    kind: 'paper',
    date: '2026-12-15',
    en: {
      title: 'A chatbot’s country of origin is part of the product',
      standfirst:
        'A four-country survey of 7,027 adults finds that acceptance of DeepSeek and ChatGPT tracks usefulness first — but political perceptions of the vendor’s home country move the number by tens of points.',
    },
    es: {
      title: 'El país de origen de un chatbot es parte del producto',
      standfirst:
        'Una encuesta en cuatro países con 7.027 adultos encuentra que la aceptación de DeepSeek y ChatGPT depende primero de la utilidad, pero la percepción política del país del proveedor mueve la cifra decenas de puntos.',
    },
    source: {
      label:
        'Zhou, H., & Kostka, G. (2026). When politics shapes technology adoption: a cross-national study of chatbot acceptance. Information, Communication & Society.',
      url: 'https://doi.org/10.1080/1369118X.2026.2713665',
    },
  },
  {
    slug: 'price-does-not-buy-trust',
    category: 'vendors',
    kind: 'paper',
    date: '2026-12-21',
    en: {
      title: 'Discounting a Chinese AI tool does not answer the trust question',
      standfirst:
        'In a small survey, willingness to use DeepSeek was less than half that for ChatGPT. Cutting the price moved it slightly; improving accuracy moved it more. Neither closed the gap.',
    },
    es: {
      title: 'Rebajar el precio de una herramienta china no responde a la pregunta sobre la confianza',
      standfirst:
        'En una encuesta pequeña, la disposición a usar DeepSeek fue menos de la mitad que con ChatGPT. Bajar el precio la movió poco; mejorar la precisión la movió más. Ninguna de las dos cerró la brecha.',
    },
    source: {
      label:
        'Schreiber, A., & Schreiber, I. (2026). From Concern to Trust: How Privacy Shapes Public Adoption of Western Versus Non-Western Online GenAI Services. Journal of Advanced Management Science, 14(1), 24–39.',
      url: 'https://doi.org/10.18178/joams.14.1.24-39',
    },
  },
  {
    slug: 'the-empty-cell',
    category: 'vendors',
    kind: 'research',
    date: '2026-12-28',
    en: {
      title: 'The cell nobody has filled: Chinese versus US AI vendors in Latin America',
      standfirst:
        'I have catalogued 89 papers in 57 weekly search cycles. Not one measures a Latin American firm choosing between a Chinese and an American model. The absence is itself the finding — and a warning for anyone procuring AI this year.',
    },
    es: {
      title: 'La casilla que nadie ha llenado: proveedores de IA chinos y estadounidenses en América Latina',
      standfirst:
        'He catalogado 89 artículos en 57 ciclos semanales de búsqueda. Ninguno mide a una empresa latinoamericana eligiendo entre un modelo chino y uno estadounidense. La ausencia es el hallazgo, y una advertencia para quien compre IA este año.',
    },
    source: {
      label:
        'Own literature matrix, UESTC PhD Hub: 89 papers, 57 weekly search cycles, 68 theory × region cells (28 December 2026). Nearest published evidence: Zhou & Kostka (2026), Information, Communication & Society.',
      url: 'https://doi.org/10.1080/1369118X.2026.2713665',
      note:
        'No firm-level study of a Latin American company choosing between Chinese and US models appears anywhere in the library. The nearest work is platform entry, policy analysis or consumer acceptance.',
    },
  },
  {
    slug: 'ecuador-sme-ai',
    category: 'sme',
    kind: 'paper',
    date: '2026-12-12',
    en: {
      title: 'Ecuador’s SMEs score 0.04 on AI adoption — and almost all of it is marketing',
      standfirst:
        '385 firms, four sectors, one number close to zero. Adoption is concentrated in content and social media, and blocked less by money than by missing data and missing people.',
    },
    es: {
      title: 'Las PYMES de Ecuador puntúan 0,04 en adopción de IA, y casi todo es marketing',
      standfirst:
        '385 empresas, cuatro sectores, un número cercano a cero. La adopción se concentra en contenido y redes sociales, y la frenan menos el dinero que la falta de datos y de personas.',
    },
    source: {
      label:
        'Pérez-Campdesuñer, R., Sánchez-Rodríguez, A., García-Vidal, G., Martínez-Vivar, R., & De Miguel-Guzmán, M. (2025). Artificial Intelligence in Ecuadorian SMEs: Drivers and Obstacles to Adoption. Information, 16(6), 443.',
      url: 'https://doi.org/10.3390/info16060443',
      note:
        'Companion paper on the same 385 firms: Sánchez-Rodríguez et al. (2025), Administrative Sciences, 15(12), 468, doi:10.3390/admsci15120468.',
    },
  },
  {
    slug: 'one-person-many-agents',
    category: 'theory',
    kind: 'field',
    date: '2026-12-06',
    en: {
      title: 'One person, many agents: what organisation theory says about a firm of one',
      standfirst:
        'I spent eleven years building software with teams. In May 2026 I registered a one-person company in Suzhou and now do most of that work with AI agents. The theories still apply; the object of dependence changed.',
    },
    es: {
      title: 'Una persona, muchos agentes: qué dice la teoría de la organización sobre una empresa de uno',
      standfirst:
        'Pasé once años construyendo software con equipos. En mayo de 2026 registré una empresa unipersonal en Suzhou y hoy hago casi todo ese trabajo con agentes de IA. Las teorías siguen valiendo; cambió el objeto de la dependencia.',
    },
    source: {
      label:
        'Own reflection paper for Management Theory, UESTC (December 2026). Anchor theory: Coase (1937), The Nature of the Firm, Economica 4(16).',
      url: 'https://doi.org/10.1111/j.1468-0335.1937.tb00002.x',
    },
  },
  {
    slug: 'roadmap-escalation',
    category: 'theory',
    kind: 'field',
    date: '2026-12-22',
    en: {
      title: 'Why your roadmap keeps the feature nobody uses',
      standfirst:
        'Escalation of commitment is not stubbornness. It is what happens when the person who funds a project also decides whether to stop it — and the theory says how to design that out.',
    },
    es: {
      title: 'Por qué tu hoja de ruta mantiene la función que nadie usa',
      standfirst:
        'La escalada de compromiso no es terquedad. Es lo que ocurre cuando quien financia un proyecto también decide si se detiene, y la teoría dice cómo diseñar eso fuera del proceso.',
    },
    source: {
      label:
        'Staw, B. M. (1981). The Escalation of Commitment to a Course of Action. Academy of Management Review, 6(4), 577–587.',
      url: 'https://doi.org/10.5465/AMR.1981.4285694',
      note: 'Read alongside Simon (1955) on satisficing and Ocasio (1997) on the attention-based view of the firm.',
    },
  },
];
