import type { BilingualText } from '../../shared/i18n/language';

// PREGUNTAS FRECUENTES. Textos de la página actual, en sus dos idiomas. No están las dos que la página
// publicada también oculta («¿Cómo consulto mi embarque?» y «¿Cómo me doy de alta…?»): dependen del Portal
// y del alta en línea, que llegan con RoelcApp.

export type FaqItem = {
  id: string;
  question: BilingualText;
  answer: BilingualText;
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: 'services',
    question: { es: '¿Qué servicios ofrecen?', en: 'What services do you offer?' },
    answer: {
      es: 'Cruces de importación y exportación por Nuevo Laredo, fletes nacionales directos y consolidados, movimientos locales en Nuevo Laredo y Laredo, TX, FTZ y forwarding, y apoyo a empresas IMMEX.',
      en: 'Import and export crossings through Nuevo Laredo, direct and consolidated domestic freight, local moves in Nuevo Laredo and Laredo, TX, FTZ and forwarding, and support for IMMEX companies.',
    },
  },
  {
    id: 'bridges',
    question: { es: '¿Por qué puentes y aduanas cruzan?', en: 'Which bridges and customs offices do you use?' },
    answer: {
      es: 'Por Puente III (Comercio Mundial), con despacho en la aduana 240 Laredo, y por Puente Colombia, con despacho en la aduana 800 Colombia. Elegimos según el origen de tu carga y tu agente aduanal.',
      en: "The World Trade Bridge (Puente III), cleared through customs office 240 Laredo, and the Colombia Bridge, cleared through customs office 800 Colombia. We choose based on your freight's origin and your customs broker.",
    },
  },
  {
    id: 'quote',
    question: { es: '¿Cómo cotizo un servicio?', en: 'How do I get a quote?' },
    answer: {
      es: 'En la sección Cotiza armas tu servicio en un minuto: tipo de servicio, operación, carga y remolque. Te llega por correo y también puedes enviarla por WhatsApp.',
      en: 'In the Quote section you build your service in a minute: service type, operation, load and trailer. It arrives by email and you can also send it via WhatsApp.',
    },
  },
  {
    id: 'documents',
    question: { es: '¿Qué documentos necesito para cruzar?', en: 'What documents do I need to cross?' },
    answer: {
      es: 'En México, el CFDI con complemento Carta Porte y el pedimento de tu agente aduanal; del lado americano, la documentación de tu broker. Si te falta algo, te lo decimos antes de programar.',
      en: "In Mexico, the CFDI invoice with the Carta Porte supplement and the pedimento from your customs broker; on the U.S. side, your broker's documents. If anything is missing, we tell you before scheduling.",
    },
  },
  {
    id: 'hazmat',
    question: { es: '¿Manejan carga HAZMAT? ¿Qué claves UN?', en: 'Do you haul HAZMAT? Which UN numbers?' },
    answer: {
      es: 'Sí, con la documentación y placas que exige la norma, y se cotiza por separado. Manejamos 40 claves UN de las clases 2.1, 2.2, 3, 4.1, 4.2, 5.1, 6.1, 8 y 9: en el cotizador, al elegir HAZMAT, aparecen al escribir tu clave. Si tu clave no aparece, escríbenos y lo revisamos.',
      en: "Yes, with the documents and placards required by regulation, quoted separately. We haul 40 UN numbers in classes 2.1, 2.2, 3, 4.1, 4.2, 5.1, 6.1, 8 and 9: in the quote form, choose HAZMAT and they appear as you type your number. If yours isn't listed, message us and we'll check.",
    },
  },
  {
    id: 'hours',
    question: { es: '¿Cuál es su horario?', en: 'What are your hours?' },
    answer: {
      es: 'Oficina: lunes a viernes de 9:00 a 19:00 y sábado de 8:00 a 14:00. Tráfico atiende la operación de lunes a viernes de 7:00 a 23:00 y el sábado de 7:00 a 18:00. Fuera de horario o para urgencias, escríbenos por WhatsApp.',
      en: 'Office: Monday to Friday 9 am to 7 pm and Saturday 8 am to 2 pm. Dispatch handles operations Monday to Friday 7 am to 11 pm and Saturday 7 am to 6 pm. After hours or for urgent needs, message us on WhatsApp.',
    },
  },
  {
    id: 'jobs',
    question: { es: '¿Cómo aplico para trabajar en Roelca?', en: 'How do I apply to work at Roelca?' },
    answer: {
      es: 'En Bolsa de trabajo ves las vacantes y envías tu currículum. Si no ves tu puesto, aplica a la bolsa general y te contactamos.',
      en: "In Careers you see the openings and send your résumé. If you don't see your position, apply to the general pool and we'll contact you.",
    },
  },
  {
    id: 'certificates',
    question: { es: '¿Dan constancias laborales o comerciales?', en: 'Do you issue employment or commercial letters?' },
    answer: {
      es: 'Sí. Pídelas en «Constancias», al pie de la página, con los datos de la persona o empresa. Recursos Humanos o administración los revisa y, de haber existido la relación, te envía la constancia.',
      en: 'Yes. Request them under "Employment and commercial letters", at the bottom of the page, with the details of the person or company. Human Resources or administration reviews them and, if the relationship existed, sends you the letter.',
    },
  },
];
