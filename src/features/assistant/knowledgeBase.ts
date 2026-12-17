import type { BilingualText } from '../../shared/i18n/language';

// LO QUE SABE EL ASISTENTE. No es inteligencia artificial: busca palabras clave en la pregunta y responde
// con el texto de la primera entrada que coincide, así que EL ORDEN IMPORTA (lo específico va antes que lo
// general: «clave UN» antes que «HAZMAT», «cotizar» antes que «servicio»).
// Las palabras clave van en minúsculas y sin acentos, en español y en inglés.
// Textos de la página actual, con cuatro ajustes:
//   · «estatus de mi embarque» y «alta» mandan a WhatsApp, como en la página publicada (el Portal y el
//     alta en línea llegan con RoelcApp).
//   · tipo de cambio y clima ya no dicen «en la página real se actualiza solo» (era una nota del simulador).
//   · «cotizar / precio» va ANTES que «puente / cruce»: en la página actual la pregunta sugerida «¿Cuánto
//     cuesta un cruce?» contestaba por qué puentes se cruza.

export type KnowledgeEntry = {
  id: string;
  keywords: readonly string[];
  answer: BilingualText;
};

export const KNOWLEDGE_BASE: readonly KnowledgeEntry[] = [
  {
    id: 'shipmentStatus',
    keywords: ['donde va', 'mi embarque', 'mi caja', 'estatus', 'where is my', 'my shipment', 'my trailer', 'status', 'track'],
    answer: {
      es: 'Para conocer el estatus de tu embarque, escríbenos por WhatsApp al +52 867 196 4690 con tu número de referencia.',
      en: 'To get your shipment status, message us on WhatsApp at +52 867 196 4690 with your reference number.',
    },
  },
  {
    id: 'location',
    keywords: ['ubicaci', 'donde estan', 'donde esta', 'mapa', 'direccion', 'where are you', 'located', 'location', 'address', 'map'],
    answer: {
      es: 'Estamos en Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290. Cruzamos por Puente III (Comercio Mundial) y Puente Colombia. En la sección Contacto tienes los enlaces a Google Maps.',
      en: "We're at Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290. We cross through the World Trade Bridge (Puente III) and the Colombia Bridge. Google Maps links are in the Contact section.",
    },
  },
  {
    id: 'hours',
    keywords: ['horario', 'a que hora', 'abren', 'cierran', 'atienden', 'hours', 'what time', 'open', 'close'],
    answer: {
      es: 'Oficina: lunes a viernes de 9:00 a 19:00 y sábado de 8:00 a 14:00. Tráfico (operación): lunes a viernes de 7:00 a 23:00 y sábado de 7:00 a 18:00. Fuera de horario escríbenos por WhatsApp al +52 867 196 4690.',
      en: 'Office: Monday to Friday 9:00 am to 7:00 pm and Saturday 8:00 am to 2:00 pm. Dispatch: Monday to Friday 7:00 am to 11:00 pm and Saturday 7:00 am to 6:00 pm. After hours, message us on WhatsApp at +52 867 196 4690.',
    },
  },
  {
    id: 'jobs',
    keywords: ['empleo', 'trabajo', 'vacante', 'bolsa', 'curriculum', 'job', 'career', 'hiring', 'resume', 'work with'],
    answer: {
      es: 'Revisa nuestras vacantes en Bolsa de Trabajo, al pie de la página, y envía tu currículum desde ahí. Si no ves tu puesto, aplica a la bolsa general.',
      en: "Check our openings under Careers, at the bottom of the page, and send your résumé from there. If you don't see your position, apply to the general pool.",
    },
  },
  {
    id: 'exchangeRate',
    keywords: ['tipo de cambio', 'dolar', 'dof', 'exchange rate', 'dollar', 'peso'],
    answer: {
      es: 'El tipo de cambio DOF del día aparece en la barra de arriba y se actualiza solo cada día.',
      en: "Today's DOF exchange rate appears in the top bar and updates automatically every day.",
    },
  },
  {
    id: 'weather',
    keywords: ['clima', 'lluvia', 'temperatura', 'weather', 'rain', 'cold', 'heat'],
    answer: {
      es: 'El clima de Nuevo Laredo aparece en la barra de arriba y se actualiza solo.',
      en: 'Nuevo Laredo weather appears in the top bar and updates automatically.',
    },
  },
  {
    id: 'unNumbers',
    keywords: ['clave un', 'claves un', 'un1', 'un2', 'un3', 'un number', 'un code'],
    answer: {
      es: 'Manejamos 40 claves UN de las clases 2.1, 2.2, 3, 4.1, 4.2, 5.1, 6.1, 8 y 9. En el cotizador, al elegir HAZMAT, escribe tu clave y te dice si está en nuestra lista; si no está, un ejecutivo te confirma si la manejamos.',
      en: 'We haul 40 UN numbers in classes 2.1, 2.2, 3, 4.1, 4.2, 5.1, 6.1, 8 and 9. In the quote form, choose HAZMAT and type your UN number to see if it is on our list; if not, an agent will confirm whether we can haul it.',
    },
  },
  {
    id: 'mission',
    keywords: ['mision', 'vision', 'mission'],
    answer: {
      es: 'Nuestra misión: dar soluciones logísticas confiables, rápidas y eficientes al comercio entre México y Estados Unidos. Nuestra visión: ser la red logística líder en la frontera, el socio estratégico que une personas, empresas y fronteras.',
      en: 'Our mission: provide reliable, fast and efficient logistics solutions for trade between Mexico and the United States. Our vision: be the leading logistics network on the border, the strategic partner that connects people, businesses and borders.',
    },
  },
  {
    id: 'privacy',
    keywords: ['privacidad', 'datos personales', 'arco', 'privacy', 'personal data'],
    answer: {
      es: 'Puedes leer nuestro aviso de privacidad y los términos de uso en el pie de la página. Para ejercer tus derechos sobre tus datos escribe a privacidad@roelca.com.',
      en: 'You can read our privacy notice and terms of use in the page footer. To exercise your data rights, write to privacidad@roelca.com.',
    },
  },
  {
    id: 'aboutRoelca',
    keywords: ['quien', 'roelca', 'empresa', 'historia', 'who is', 'who are', 'about roelca', 'company'],
    answer: {
      es: 'Roelca nació en 2009 en Nuevo Laredo como empresa familiar. Hoy es una empresa de transporte y logística internacional que mueve carga entre México y Estados Unidos, con seguimiento en tiempo real y respuesta inmediata.',
      en: 'Roelca was founded in 2009 in Nuevo Laredo as a family business. Today it is an international transportation and logistics company moving freight between Mexico and the United States, with real-time tracking and immediate response.',
    },
  },
  {
    id: 'safety',
    keywords: ['3 s', 'tres s', 'segur', 'safety', 'security'],
    answer: {
      es: 'Somos empresa validada en CTPAT y trabajamos con sus criterios de seguridad: inspección de unidades, sellos verificados y evidencia en cada etapa. Mientras tu carga está con nosotros, sabemos dónde está y quién la tiene.',
      en: 'We are a CTPAT-validated company and follow its security criteria: unit inspections, verified seals and evidence at every step. While your freight is with us, we know where it is and who has it.',
    },
  },
  {
    id: 'pricing',
    keywords: ['cotiz', 'precio', 'costo', 'cuanto', 'tarifa', 'quote', 'price', 'cost', 'rate', 'how much'],
    answer: {
      es: 'El precio depende del servicio (cruce, flete directo, flete consolidado o movimiento local en Nuevo Laredo o Laredo, TX), la operación (exportación o importación), la aduana (240 Laredo u 800 Colombia), si va cargado, vacío o HAZMAT, el remolque y la mercancía. Te lo damos en la pestaña Cotizar o por WhatsApp; no doy precios aquí para no darte un dato incorrecto.',
      en: "The price depends on the service (crossing, direct freight, consolidated freight or local move in Nuevo Laredo or Laredo, TX), the operation (export or import), the customs office (240 Laredo or 800 Colombia), whether it's loaded, empty or HAZMAT, the trailer and the goods. We give it to you in the Quote tab or on WhatsApp; I don't quote prices here to avoid giving you wrong numbers.",
    },
  },
  {
    id: 'bridges',
    keywords: ['puente', 'cruce', 'cruzan', 'colombia', 'bridge', 'which bridges'],
    answer: {
      es: 'Cruzamos por Puente III y por Puente Colombia. Elegimos según el origen de tu carga y la aduana de despacho.',
      en: "We cross through the World Trade Bridge (Puente III) and the Colombia Bridge, depending on your freight's origin and the clearing customs office.",
    },
  },
  {
    id: 'immex',
    keywords: ['immex'],
    answer: {
      es: 'IMMEX es un programa de la Secretaría de Economía que permite importar temporalmente insumos sin pagar ciertos impuestos, siempre que se usen para producir mercancía de exportación.',
      en: 'IMMEX is a Mexican Ministry of Economy program that allows temporary import of inputs without paying certain taxes, as long as they are used to produce export goods.',
    },
  },
  {
    id: 'ftz',
    keywords: ['ftz', 'zona libre', 'foreign', 'free trade zone', 'foreign trade zone'],
    answer: {
      es: 'Una FTZ (Foreign Trade Zone) es una zona en EE.UU. donde la mercancía puede almacenarse o transformarse aplazando aranceles hasta que entra al mercado estadounidense.',
      en: 'An FTZ (Foreign Trade Zone) is an area in the U.S. where goods can be stored or processed with duties deferred until they enter the U.S. market.',
    },
  },
  {
    id: 'consolidated',
    keywords: ['consolidado', 'consolidated', 'ltl'],
    answer: {
      es: 'En un consolidado varias cargas comparten la misma unidad, así pagas solo por el espacio que usas.',
      en: 'In consolidated freight several loads share the same unit, so you only pay for the space you use.',
    },
  },
  {
    id: 'documents',
    keywords: ['carta porte', 'documento', 'papeles', 'pedimento', 'document', 'paperwork', 'waybill'],
    answer: {
      es: 'En México necesitas el CFDI con complemento Carta Porte; para el cruce, el pedimento de tu agente aduanal y la documentación de tu broker en EE.UU.',
      en: "In Mexico you need a CFDI invoice with the Carta Porte supplement; to cross, the pedimento from your customs broker and your U.S. broker's documents.",
    },
  },
  {
    id: 'hazmat',
    keywords: ['hazmat', 'peligros', 'dangerous', 'hazardous'],
    answer: {
      es: 'Sí manejamos carga HAZMAT. Requiere documentación y placas específicas y se cotiza aparte.',
      en: 'Yes, we haul HAZMAT. It requires specific documents and placards and is quoted separately.',
    },
  },
  {
    id: 'signUp',
    keywords: ['alta', 'registr', 'proveedor', 'sign up', 'register', 'onboard', 'become a supplier', 'carrier'],
    answer: {
      es: 'Para darte de alta como cliente o proveedor, presiona «Regístrate» arriba en la página: llenas tus datos, confirmas tu correo con un código y completas tu expediente en línea. Si prefieres, escríbenos por WhatsApp al +52 867 196 4690.',
      en: 'To sign up as a customer or supplier, click «Sign up» at the top of the page: fill in your details, confirm your email with a code and complete your file online. If you prefer, message us on WhatsApp at +52 867 196 4690.',
    },
  },
  {
    id: 'services',
    keywords: ['servicio', 'ofrecen', 'hacen', 'services', 'what do you do', 'offer'],
    answer: {
      es: 'Cruces internacionales, fletes, consolidados, FTZ y forwarding, y apoyo a empresas IMMEX.',
      en: 'International crossings, freight, consolidated loads, FTZ and forwarding, and support for IMMEX companies.',
    },
  },
  {
    id: 'greeting',
    keywords: ['hola', 'buenas', 'buen dia', 'hello', 'hey', 'good morning'],
    answer: {
      es: '¡Hola! ¿En qué te ayudo?',
      en: 'Hi! How can I help?',
    },
  },
];

/** Cuando ninguna entrada coincide. */
export const FALLBACK_ANSWER: BilingualText = {
  es: 'Buena pregunta. Para darte el dato exacto te conecto con un ejecutivo de Roelca por WhatsApp al +52 867 196 4690.',
  en: 'Good question. To give you the exact answer, let me connect you with a Roelca agent on WhatsApp at +52 867 196 4690.',
};

/** Preguntas sugeridas al abrir el asistente. */
export const SUGGESTED_QUESTIONS: readonly BilingualText[] = [
  { es: '¿Quién es Roelca?', en: 'Who is Roelca?' },
  { es: 'Pedir una constancia laboral o comercial', en: 'Request an employment or commercial letter' },
  { es: '¿Dónde están?', en: 'Where are you located?' },
  { es: '¿Dónde va mi embarque?', en: 'Where is my shipment?' },
  { es: '¿Qué es IMMEX?', en: 'What is IMMEX?' },
  { es: '¿Qué documentos necesito?', en: 'What documents do I need?' },
  { es: '¿Cómo me doy de alta?', en: 'How do I sign up?' },
  { es: '¿Cuánto cuesta un cruce?', en: 'How much is a crossing?' },
];
