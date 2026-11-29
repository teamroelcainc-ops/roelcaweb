import type { Language } from '../../shared/i18n/language';

// AVISOS DE PRIVACIDAD. Son dos textos distintos, no una traducción: en español el aviso de México
// (Roelcainc, S.A. de C.V.) y en inglés el de Estados Unidos (ROELCA INC). Copiados tal cual de la página
// actual, incluida la nota de «borrador»: siguen pendientes de revisión legal (ver README, Pendientes).
// Cualquier cambio de redacción lo decide el abogado, no el código.

export type PrivacySection = {
  title: string;
  paragraphs: readonly string[];
  /** Lista que va después de los párrafos (puede estar vacía). */
  items: readonly string[];
};

export type PrivacyNotice = {
  /** Aviso de que el texto es un borrador. */
  draftNotice: string;
  /** Párrafo antes de la primera sección (vacío si no hay). */
  intro: string;
  sections: readonly PrivacySection[];
};

export const PRIVACY_NOTICES: Readonly<Record<Language, PrivacyNotice>> = {
  es: {
    draftNotice: 'Borrador para revisión de un abogado. Los puntos marcados como "por definir" faltan en el aviso actual.',
    intro: '',
    sections: [
      {
        title: '1. Responsable',
        paragraphs: [
          'Roelcainc, S.A. de C.V. es el responsable del tratamiento de tus datos personales. Domicilio: Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290. Contacto de privacidad: gerencia@roelca.com.',
        ],
        items: [],
      },
      {
        title: '2. Datos que recabamos',
        paragraphs: [],
        items: [
          'Identificación y contacto: nombre, empresa, puesto, correo, teléfono.',
          'Datos fiscales: RFC o Tax ID, constancia de situación fiscal o W-9, domicilio fiscal.',
          'Documentos del representante legal: acta constitutiva o poder e identificación oficial.',
          'Referencias bancarias y comerciales para el alta y el crédito.',
          'Datos de los embarques: documentos de cruce, sellos, evidencias fotográficas.',
          'Candidatos a empleo: currículum, experiencia, licencias y documentos para trabajar.',
          'Usuario y contraseña del Portal Roelca, y datos de navegación del sitio.',
        ],
      },
      {
        title: '3. Para qué los usamos',
        paragraphs: [
          'Finalidades necesarias para el servicio: atender cotizaciones; dar de alta y validar a clientes y proveedores; programar, cruzar y dar seguimiento a los embarques; facturar y cobrar; evaluar a candidatos a empleo; y cumplir obligaciones legales, fiscales, aduanales y de seguridad de la cadena de suministro.',
          'Finalidades adicionales que requieren tu consentimiento: enviarte noticias y promociones de Roelca. Puedes negarte en cualquier momento sin que afecte tu servicio.',
        ],
        items: [],
      },
      {
        title: '4. Con quién los compartimos',
        paragraphs: [
          'Con autoridades aduanales y fiscales de México y EE.UU. cuando la ley lo exige, y con agentes aduanales, brokers y socios de transporte cuando se necesitan para prestar el servicio, bajo obligación de confidencialidad.',
        ],
        items: [],
      },
      {
        title: '5. Tus derechos',
        paragraphs: [
          'En México puedes acceder a tus datos, rectificarlos, cancelarlos u oponerte a su uso (derechos ARCO), así como revocar tu consentimiento, escribiendo a gerencia@roelca.com con tu nombre, una identificación y lo que solicitas. Plazos de respuesta y procedimiento: por definir con el abogado. En EE.UU. puedes pedir información sobre el uso de tus datos y limitar su tratamiento según la normativa aplicable.',
        ],
        items: [],
      },
      {
        title: '6. Cookies y seguridad',
        paragraphs: [
          'Usamos cookies necesarias para que funcione el portal y medidas de seguridad administrativas, técnicas y físicas para proteger tu información.',
        ],
        items: [],
      },
      {
        title: '7. Cambios',
        paragraphs: [
          'Publicaremos cualquier cambio en esta página. Ley aplicable: Ley Federal de Protección de Datos Personales en Posesión de los Particulares (DOF 20 de marzo de 2025). Última actualización: por definir.',
        ],
        items: [],
      },
    ],
  },
  en: {
    draftNotice: 'Draft for attorney review. Items marked "to be defined" still need to be completed.',
    intro:
      'This notice applies to customers, suppliers, applicants and visitors in the United States. In Mexico, personal data is handled by Roelcainc, S.A. de C.V. under its Spanish-language Aviso de Privacidad.',
    sections: [
      {
        title: '1. Who we are',
        paragraphs: [
          'ROELCA INC ("Roelca") provides transportation and logistics services in the United States. Address: to be defined, Laredo, Texas. Privacy contact: gerencia@roelca.com.',
        ],
        items: [],
      },
      {
        title: '2. Information we collect',
        paragraphs: [],
        items: [
          'Contact information: name, company, title, email and phone.',
          'Business and tax information: EIN or Tax ID, Form W-9 and business addresses.',
          'Identification of authorized representatives.',
          'Bank and trade references for onboarding and credit.',
          'Shipment information: crossing documents, seals and photo evidence.',
          'Job applicants: résumé, work history, licenses and work documents.',
          'Roelca Portal username and password, and website usage data.',
        ],
      },
      {
        title: '3. How we use it',
        paragraphs: [
          'To respond to quote requests; onboard and verify customers and carriers; schedule, cross and track shipments; invoice and collect; evaluate job applicants; and comply with legal, tax, customs (CBP) and supply chain security (CTPAT) requirements. With your permission we may send you news and offers; you can opt out at any time.',
        ],
        items: [],
      },
      {
        title: '4. How we share it',
        paragraphs: [
          'We do not sell your personal information. We share it with U.S. and Mexican customs and tax authorities when required by law, and with customs brokers, carriers and service providers who need it to perform the service, under confidentiality obligations.',
        ],
        items: [],
      },
      {
        title: '5. Your choices and rights',
        paragraphs: [
          'You may ask to access, correct or delete your personal information, or opt out of marketing emails, by writing to gerencia@roelca.com. Residents of Texas and other states may have additional rights under their state privacy laws, and we will honor requests as those laws require. Response times and identity verification: to be defined.',
        ],
        items: [],
      },
      {
        title: '6. Cookies and security',
        paragraphs: [
          'We use cookies needed for the portal to work, and reasonable administrative, technical and physical safeguards to protect your information.',
        ],
        items: [],
      },
      {
        title: '7. Children',
        paragraphs: ['Our services are intended for businesses and are not directed to children under 13.'],
        items: [],
      },
      {
        title: '8. Changes',
        paragraphs: ['We will post any changes on this page. Last updated: to be defined.'],
        items: [],
      },
    ],
  },
};
