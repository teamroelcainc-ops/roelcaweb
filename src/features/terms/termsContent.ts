import type { BilingualText } from '../../shared/i18n/language';

// TÉRMINOS DE USO de www.roelca.com y RoelcApp, versión 01 (enero 2027). Texto aprobado por Dirección en el
// documento «Términos de uso – roelca.com y RoelcApp». Español e inglés son traducción uno del otro; en caso
// de diferencia prevalece el español. No se edita aquí sin cambiar primero el documento.

export type TermsSection = {
  title: BilingualText;
  text: BilingualText;
};

/** Fecha de publicación. Se cambia el día que se publique cada versión nueva. */
export const TERMS_LAST_UPDATED: BilingualText = { es: '1 de enero de 2027', en: 'January 1, 2027' };

export const TERMS_SECTIONS: readonly TermsSection[] = [
  {
    title: { es: '1. Aceptación', en: '1. Acceptance' },
    text: {
      es: 'Al usar www.roelca.com o RoelcApp, el usuario acepta estos términos. Si no los acepta, no debe usarlos. Quien usa RoelcApp en nombre de una empresa declara que tiene facultades para obligarla.',
      en: 'By using www.roelca.com or RoelcApp, the user accepts these terms. Anyone who does not accept them must not use them. Anyone using RoelcApp on behalf of a company represents that he or she has authority to bind it.',
    },
  },
  {
    title: { es: '2. Quién presta el servicio', en: '2. Provider' },
    text: {
      es: 'El sitio y RoelcApp son de Roelcainc, S.A. de C.V. (RFC ROE180119IV4), con domicilio en Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290, que los opera también para Roelca Inc. (en adelante, «ROELCA»).',
      en: 'The site and RoelcApp belong to Roelcainc, S.A. de C.V. (RFC ROE180119IV4), at Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, ZIP 88290, which also operates them for Roelca Inc. («ROELCA»).',
    },
  },
  {
    title: { es: '3. El sitio', en: '3. The site' },
    text: {
      es: 'El sitio informa sobre los servicios de ROELCA y permite pedir cotizaciones, contactar y registrarse como cliente o proveedor. Las cotizaciones del sitio son estimaciones: el precio que obliga es el del tarifario firmado.',
      en: 'The site provides information about ROELCA’s services and lets users request quotes, make contact and register as a customer or carrier. Quotes on the site are estimates: the binding price is the one in the signed rate sheet.',
    },
  },
  {
    title: { es: '4. Cuentas de RoelcApp', en: '4. RoelcApp accounts' },
    text: {
      es: 'RoelcApp es para el personal de ROELCA, sus clientes y proveedores, y los socios en proceso de alta. Cada cuenta es personal: ROELCA la da de alta con el rol que corresponde, o el socio la crea desde una invitación o desde el sitio, verificando su teléfono por SMS y su correo con un código. Cada usuario ve solo la información de su rol y de su empresa.',
      en: 'RoelcApp is for ROELCA staff, its customers and carriers, and partners being onboarded. Each account is personal: ROELCA creates it with the appropriate role, or the partner creates it from an invitation or from the site, verifying the phone by text message and the email with a code. Each user sees only the information for his or her role and company.',
    },
  },
  {
    title: { es: '5. Seguridad de la cuenta', en: '5. Account security' },
    text: {
      es: 'El usuario guarda en secreto su contraseña, no comparte su cuenta y avisa de inmediato a ROELCA (gerencia@roelca.com) si sospecha un uso no autorizado. Lo que se haga con su cuenta se le atribuye a él, salvo que haya avisado antes. ROELCA da de baja las cuentas de quien deja de trabajar con ella o con el socio.',
      en: 'The user keeps the password secret, does not share the account and notifies ROELCA immediately (gerencia@roelca.com) of any suspected unauthorized use. Anything done with the account is attributed to the user, unless notice was given first. ROELCA deactivates the accounts of anyone who stops working for it or for the partner.',
    },
  },
  {
    title: { es: '6. Uso permitido', en: '6. Permitted use' },
    text: {
      es: 'El sitio y RoelcApp solo se usan para fines lícitos y relacionados con los servicios de ROELCA. Está prohibido: intentar entrar a información de otro usuario o empresa; copiar, extraer en masa o revender datos; subir virus o código malicioso; interferir con el funcionamiento; o suplantar a otra persona.',
      en: 'The site and RoelcApp may be used only for lawful purposes related to ROELCA’s services. It is prohibited to: try to access another user’s or company’s information; copy, bulk-extract or resell data; upload viruses or malicious code; interfere with operation; or impersonate another person.',
    },
  },
  {
    title: { es: '7. Información, documentos y firma electrónica', en: '7. Information, documents and electronic signature' },
    text: {
      es: 'El usuario es responsable de que la información y los documentos que suba sean verdaderos, vigentes y de su propiedad o que tenga derecho a usarlos. ROELCA puede revisarlos y rechazar un alta si no son válidos. Los documentos que el usuario firma en RoelcApp con su cuenta y los códigos de verificación tienen el mismo valor que su firma autógrafa, conforme al Código de Comercio, y ROELCA guarda la constancia de cada firma (fecha, hora, usuario y documento).',
      en: 'The user is responsible for ensuring that the information and documents uploaded are true, current and owned by the user or that the user has the right to use them. ROELCA may review them and reject an onboarding if they are not valid. Documents the user signs in RoelcApp with the account and verification codes have the same effect as a handwritten signature, under Mexico’s Commercial Code, and ROELCA keeps a record of each signature (date, time, user and document).',
    },
  },
  {
    title: { es: '8. Propiedad intelectual', en: '8. Intellectual property' },
    text: {
      es: 'La marca Roelca, el sitio, RoelcApp, su diseño, textos y código son de ROELCA. El usuario puede usarlos solo para los fines de estos términos; no los copia, modifica ni distribuye sin permiso por escrito.',
      en: 'The Roelca brand, the site, RoelcApp, and their design, text and code belong to ROELCA. The user may use them only for the purposes of these terms and may not copy, modify or distribute them without written permission.',
    },
  },
  {
    title: { es: '9. Disponibilidad', en: '9. Availability' },
    text: {
      es: 'ROELCA procura que el sitio y RoelcApp funcionen sin interrupciones, pero no lo garantiza: puede haber mantenimiento, fallas de internet o de terceros. Las operaciones y los avisos urgentes se confirman también por teléfono o correo.',
      en: 'ROELCA strives to keep the site and RoelcApp running without interruption but does not guarantee it: there may be maintenance or internet or third-party outages. Operations and urgent notices are also confirmed by phone or email.',
    },
  },
  {
    title: { es: '10. Responsabilidad', en: '10. Liability' },
    text: {
      es: 'El sitio y RoelcApp se ofrecen tal como están. ROELCA no responde por daños indirectos derivados de su uso o de su falta de disponibilidad, salvo dolo o negligencia grave. Los servicios de transporte se rigen por el contrato firmado con cada cliente o proveedor, no por estos términos.',
      en: 'The site and RoelcApp are provided as is. ROELCA is not liable for indirect damages arising from their use or unavailability, except for willful misconduct or gross negligence. Transportation services are governed by the agreement signed with each customer or carrier, not by these terms.',
    },
  },
  {
    title: { es: '11. Privacidad', en: '11. Privacy' },
    text: {
      es: 'ROELCA trata los datos personales de los usuarios conforme a su aviso de privacidad para usuarios web y RoelcApp, publicado en www.roelca.com. Las solicitudes de derechos ARCO se envían a privacidad@roelca.com.',
      en: 'ROELCA processes users’ personal data under its privacy notice for web and RoelcApp users, published at www.roelca.com. Requests to exercise data rights are sent to privacidad@roelca.com.',
    },
  },
  {
    title: { es: '12. Suspensión', en: '12. Suspension' },
    text: {
      es: 'ROELCA puede suspender o cancelar una cuenta que incumpla estos términos, que se use para fines ilícitos o que ponga en riesgo la seguridad, y puede hacerlo sin aviso previo si el riesgo es inmediato.',
      en: 'ROELCA may suspend or cancel an account that breaches these terms, is used for unlawful purposes or puts security at risk, and may do so without prior notice if the risk is immediate.',
    },
  },
  {
    title: { es: '13. Cambios', en: '13. Changes' },
    text: {
      es: 'ROELCA puede cambiar estos términos y publicará la versión nueva con su fecha. Si el cambio es importante, avisará en RoelcApp antes de que entre en vigor. Seguir usando el sitio o RoelcApp después significa aceptar los cambios.',
      en: 'ROELCA may change these terms and will publish the new version with its date. If the change is significant, ROELCA will give notice in RoelcApp before it takes effect. Continued use of the site or RoelcApp afterward means acceptance of the changes.',
    },
  },
  {
    title: { es: '14. Ley, jurisdicción y contacto', en: '14. Law, jurisdiction and contact' },
    text: {
      es: 'Estos términos se rigen por las leyes federales de México, y cualquier controversia se resuelve ante los tribunales de Nuevo Laredo, Tamaulipas. Se publican en español e inglés; prevalece la versión en español. Dudas: gerencia@roelca.com o +52 867 196 4690.',
      en: 'These terms are governed by the federal laws of Mexico, and any dispute is resolved before the courts of Nuevo Laredo, Tamaulipas. They are published in Spanish and English; the Spanish version prevails. Questions: gerencia@roelca.com or +52 867 196 4690.',
    },
  },
];
