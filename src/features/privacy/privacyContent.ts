import type { BilingualText, Language } from '../../shared/i18n/language';

// AVISOS DE PRIVACIDAD (versión 2027). Texto aprobado por Dirección en el «Aviso de privacidad integral
// Roelcainc»: aquí van las dos versiones que aplican a quien usa el sitio. Cada versión trae español e
// inglés, que son traducción una de otra; en caso de diferencia prevalece el español.
//   - web:        usuarios del sitio y de RoelcApp (cotizaciones, consultas, buzón, constancias).
//   - candidatos: bolsa de trabajo (candidatos y empleados).
// Las otras dos versiones del aviso no van en el sitio: la de socios comerciales se entrega en el alta de
// RoelcApp y la de videovigilancia está en los letreros de las instalaciones.
// Cualquier cambio de redacción lo decide Dirección; no se edita aquí sin cambiar primero el documento.

export const PRIVACY_NOTICE_IDS = ['web', 'candidatos'] as const;
export type PrivacyNoticeId = (typeof PRIVACY_NOTICE_IDS)[number];

export type PrivacySection = {
  title: string;
  text: string;
};

export type PrivacyNotice = {
  /** Nombre corto para el selector. */
  label: string;
  sections: readonly PrivacySection[];
};

/** Fecha de publicación del aviso. Se cambia el día que se publique cada versión nueva. */
export const PRIVACY_LAST_UPDATED: BilingualText = { es: '1 de enero de 2027', en: 'January 1, 2027' };

const RESPONSABLE: BilingualText = {
  es: 'Roelcainc SA de CV, conocida como Roelca, con domicilio en Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, C.P. 88290, México, es la responsable del tratamiento de sus datos personales. Contacto: privacidad@roelca.com, +52 867 196 4690. Persona encargada de los datos personales: Nelda Inocencio Vensor, apoderada legal.',
  en: 'Roelcainc SA de CV, known as Roelca, located at Mar de las Antillas #947, Col. La Paz, Nuevo Laredo, Tamaulipas, ZIP 88290, Mexico, is the controller of your personal data. Contact: privacidad@roelca.com, +52 867 196 4690. Person in charge of personal data: Nelda Inocencio Vensor, legal representative.',
};

export const PRIVACY_NOTICES: Readonly<Record<PrivacyNoticeId, Record<Language, PrivacyNotice>>> = {
  web: {
    es: {
      label: 'Usuarios del sitio y RoelcApp',
      sections: [
        { title: 'Responsable', text: RESPONSABLE.es },
        {
          title: 'A quién aplica',
          text: 'Personas que visitan www.roelca.com, piden una cotización, envían una consulta o usan RoelcApp como cliente, proveedor o empleado.',
        },
        {
          title: 'Datos que tratamos',
          text: 'Nombre, empresa, teléfono verificado por SMS, correo, mensajes, datos del servicio solicitado, documentos que usted cargue, usuario, registros de acceso, dirección IP y datos de navegación.',
        },
        {
          title: 'Finalidades',
          text: 'Responder cotizaciones y consultas; verificar su teléfono por SMS y, al formalizar la relación, su correo; crear y administrar su cuenta; dar seguimiento a sus servicios; y mantener la seguridad de los sistemas. Podemos contactarlo por WhatsApp, llamada o correo para atender su solicitud. Finalidad secundaria, a la que puede negarse: enviarle información comercial.',
        },
        {
          title: 'Documentos y decisiones automatizadas',
          text: 'Los documentos que carga en el registro (constancia fiscal, W-9, acta, poder, identificación) se leen de forma automatizada para llenar el formulario. Una persona de Roelca siempre revisa y valida identidad, firma y aprobación; ninguna decisión sobre usted se toma solo de forma automatizada.',
        },
        {
          title: 'Inteligencia artificial',
          text: 'RoelcApp usa herramientas de inteligencia artificial para que el personal autorizado consulte información interna. Estos proveedores procesan la información por cuenta de Roelca y no la usan para fines propios.',
        },
        {
          title: 'Cookies',
          text: 'El sitio usa cookies y tecnologías similares para recordar su idioma, mantener su sesión y medir el uso del sitio. Puede deshabilitarlas en su navegador; algunas funciones podrían dejar de funcionar.',
        },
        {
          title: 'Quién más trata sus datos',
          text: 'Proveedores que trabajan por cuenta de Roelca bajo contrato y confidencialidad: alojamiento y base de datos en la nube, envío de correos y SMS, mensajería e inteligencia artificial. Algunos están en el extranjero, principalmente en EE. UU., y Roelca les exige el mismo nivel de protección. Roelca no vende sus datos.',
        },
        {
          title: 'Conservación',
          text: 'Datos de prospectos que no se convierten en clientes: 1 año. Cuentas activas: mientras dure la relación, y después según el aviso de socios comerciales. Registros de acceso: 1 año.',
        },
        {
          title: 'Sus derechos',
          text: 'Puede acceder, rectificar, cancelar u oponerse al tratamiento de sus datos (derechos ARCO), oponerse a decisiones tomadas solo de forma automatizada, revocar su consentimiento y limitar el uso de sus datos, escribiendo a privacidad@roelca.com con su nombre, un medio de respuesta, copia de su identificación y lo que solicita. Respondemos en máximo 20 días hábiles y, si procede, lo aplicamos en los 15 siguientes; cada plazo puede ampliarse una vez. Puede acudir ante la Secretaría Anticorrupción y Buen Gobierno.',
        },
        {
          title: 'Menores y cambios',
          text: 'El sitio y RoelcApp no están dirigidos a menores de edad. Los cambios a este aviso se publican en www.roelca.com/privacidad. En caso de diferencia, prevalece el español.',
        },
      ],
    },
    en: {
      label: 'Website and RoelcApp users',
      sections: [
        { title: 'Controller', text: RESPONSABLE.en },
        {
          title: 'Who it applies to',
          text: 'People who visit www.roelca.com, request a quote, send an inquiry or use RoelcApp as a customer, supplier or employee.',
        },
        {
          title: 'Data we process',
          text: 'Name, company, SMS-verified phone, email, messages, details of the requested service, documents you upload, username, access logs, IP address and browsing data.',
        },
        {
          title: 'Purposes',
          text: 'Respond to quotes and inquiries; verify your phone by SMS and, when the relationship is formalized, your email; create and manage your account; track your services; and keep systems secure. We may contact you by WhatsApp, phone or email to handle your request. Secondary purpose, which you may opt out of: send you marketing information.',
        },
        {
          title: 'Documents and automated decisions',
          text: 'Documents you upload at registration (tax certificate, W-9, articles of incorporation, power of attorney, ID) are read automatically to fill in the form. A Roelca employee always reviews and validates identity, signature and approval; no decision about you is made solely by automated means.',
        },
        {
          title: 'Artificial intelligence',
          text: "RoelcApp uses artificial intelligence tools so authorized staff can query internal information. These providers process information on Roelca's behalf and do not use it for their own purposes.",
        },
        {
          title: 'Cookies',
          text: 'The website uses cookies and similar technologies to remember your language, keep your session and measure site use. You can disable them in your browser; some features may stop working.',
        },
        {
          title: 'Who else processes your data',
          text: "Providers working on Roelca's behalf under contract and confidentiality: cloud hosting and database, email and SMS delivery, messaging and artificial intelligence. Some are located abroad, mainly in the U.S., and Roelca requires them to apply the same level of protection. Roelca does not sell your data.",
        },
        {
          title: 'Retention',
          text: 'Data of prospects who do not become customers: 1 year. Active accounts: while the relationship lasts, and afterwards under the business partner notice. Access logs: 1 year.',
        },
        {
          title: 'Your rights',
          text: 'You may access, correct, delete or object to the processing of your data (ARCO rights), object to decisions made solely by automated means, withdraw consent and limit the use of your data by writing to privacidad@roelca.com with your name, a way to reply, a copy of your ID and what you request. We reply within 20 business days and, if granted, carry it out within the next 15; each period may be extended once. You may contact the Ministry of Anti-Corruption and Good Governance.',
        },
        {
          title: 'Minors and changes',
          text: 'The website and RoelcApp are not directed at minors. Changes to this notice are posted at www.roelca.com/privacidad. In case of discrepancy, the Spanish text prevails.',
        },
      ],
    },
  },
  candidatos: {
    es: {
      label: 'Candidatos y empleados',
      sections: [
        { title: 'Responsable', text: RESPONSABLE.es },
        { title: 'A quién aplica', text: 'Candidatos, empleados administrativos y operadores de Roelca.' },
        {
          title: 'Datos que tratamos',
          text: 'Identificación y contacto, CURP, RFC, NSS, domicilio y croquis, estado civil, escolaridad, referencias laborales y personales, historial laboral, estudio socioeconómico con fotos del domicilio, fotografía, datos bancarios para nómina, registros de asistencia y datos del contrato. Operadores, además: licencia federal, visa, FAST, historial de manejo y expediente de calificación DOT.',
        },
        {
          title: 'Datos sensibles',
          text: 'Resultados de exámenes médicos y antidoping, y la imagen y voz captadas por las cámaras de cabina. Roelca los trata solo con su consentimiento expreso y por escrito.',
        },
        {
          title: 'Finalidades',
          text: 'Reclutar y evaluar candidatos; contratar, pagar nómina, capacitar y administrar al personal; registrar electrónicamente la jornada; cumplir obligaciones laborales, fiscales, de seguridad social y DOT; asignar equipos y unidades; y proteger a las personas, la carga, las unidades y las instalaciones con los controles descritos abajo.',
        },
        {
          title: 'Cámaras en instalaciones',
          text: 'Graban imagen y audio en las áreas señalizadas con el letrero «Se graba imagen y audio», con fines de seguridad y calidad del servicio, como parte de los controles CTPAT, y se guardan en el DVR de Roelca. No hay cámaras ni micrófonos en baños ni vestidores. En las áreas señalizadas no existe expectativa de privacidad: las conversaciones o llamadas personales que ahí se sostengan son responsabilidad de quien las sostiene. Para asuntos personales, el empleado puede salir de las instalaciones o ir a un área sin letrero, en sus descansos o avisando a su jefe inmediato. Roelca no usa ni divulga el contenido personal grabado de forma incidental; el audio solo se revisa para investigar un incidente de seguridad o una queja sobre el servicio.',
        },
        {
          title: 'Unidades',
          text: 'Todas las unidades envían su ubicación, velocidad y estado de manejo por rastreo satelital. Las unidades equipadas con cámaras tienen una hacia el camino y otra hacia la cabina, que captan imagen y voz del operador y acompañantes; los videos se guardan principalmente cuando el sistema detecta un evento (frenado brusco, distracción, colisión o botón de pánico) o cuando Roelca los solicita para investigar un incidente. Como cualquier operador puede ser asignado a una unidad equipada, todos los operadores firman este consentimiento.',
        },
        {
          title: 'Celulares de la empresa',
          text: 'El equipo es propiedad de Roelca y registra su ubicación mientras está encendido. Roelca solo la consulta durante la jornada, mientras haya un servicio asignado o ante una emergencia (robo, pánico o accidente). Al terminar su turno, el empleado puede dejar el equipo en la oficina o apagarlo, y registra un teléfono de contacto para emergencias, sin que eso lo obligue a atender asuntos de trabajo fuera de su jornada.',
        },
        {
          title: 'Acceso a grabaciones y ubicaciones',
          text: 'Solo Dirección, Gerencia de Oficina y el coordinador de tráfico en turno; se entregan a terceros únicamente para atender incidentes, aseguradoras o autoridades.',
        },
        {
          title: 'Quién más trata sus datos',
          text: 'Proveedores que trabajan por cuenta de Roelca bajo contrato y confidencialidad: servicios de nube y correo, sistemas de nómina y contabilidad, despacho contable, laboratorios médicos y antidoping, estudios socioeconómicos, rastreo satelital y cámaras. Roelca comparte datos, sin requerir su consentimiento por ser exigido por la ley o necesario para la relación laboral, con SAT, IMSS, Infonavit, autoridades laborales, DOT/FMCSA, autoridades aduaneras de México y EE. UU. (para cruces), aseguradoras y Roelca Inc.',
        },
        {
          title: 'Conservación',
          text: 'Expediente de personal: 1 año después de la baja; datos de nómina e impuestos: 5 años. Candidatos no contratados: 6 meses. Grabaciones de instalaciones: 30 días. Ubicación del teléfono de la empresa: 6 meses. Videos de eventos en unidades y bitácoras de monitoreo: 1 año. Lo relacionado con un incidente se conserva hasta que concluya.',
        },
        {
          title: 'Sus derechos',
          text: 'Puede acceder, rectificar, cancelar u oponerse al tratamiento de sus datos (derechos ARCO), oponerse a decisiones tomadas solo de forma automatizada, revocar su consentimiento y limitar el uso de sus datos. Envíe su solicitud a privacidad@roelca.com o a Gerencia de Oficina con su nombre, un medio de respuesta, copia de su identificación y lo que solicita. Respondemos en máximo 20 días hábiles y, si procede, lo aplicamos en los 15 siguientes; cada plazo puede ampliarse una vez. Algunos datos no pueden cancelarse mientras exista obligación legal de conservarlos o siga vigente la relación laboral. Puede acudir ante la Secretaría Anticorrupción y Buen Gobierno.',
        },
        {
          title: 'Cambios',
          text: 'Los cambios se avisan por correo o por escrito a los empleados activos y se publican en www.roelca.com/privacidad. En caso de diferencia, prevalece el español. Si lo contratamos, firmará este aviso con su consentimiento expreso para los datos sensibles.',
        },
      ],
    },
    en: {
      label: 'Applicants and employees',
      sections: [
        { title: 'Controller', text: RESPONSABLE.en },
        { title: 'Who it applies to', text: 'Roelca job applicants, office employees and drivers.' },
        {
          title: 'Data we process',
          text: 'Identification and contact data, CURP, RFC, social security number, home address and map, marital status, education, work and personal references, employment history, socioeconomic study with photos of the home, photograph, payroll bank details, attendance records and contract data. Drivers also: federal license, visa, FAST card, driving record and DOT driver qualification file.',
        },
        {
          title: 'Sensitive data',
          text: 'Medical and drug and alcohol test results, and the image and voice captured by in-cab cameras. Roelca processes them only with your express written consent.',
        },
        {
          title: 'Purposes',
          text: 'Recruit and assess applicants; hire, pay, train and manage personnel; electronically record working hours; meet labor, tax, social security and DOT obligations; assign equipment and units; and protect people, cargo, units and facilities with the controls described below.',
        },
        {
          title: 'Facility cameras',
          text: "Record video and audio in areas marked with a «Video and audio recording» sign, for security and service quality, as part of CTPAT controls, and are stored on Roelca's DVR. There are no cameras or microphones in restrooms or locker rooms. There is no expectation of privacy in marked areas: personal conversations or calls held there are the responsibility of whoever holds them. For personal matters, employees may step outside the premises or go to an unmarked area, during breaks or after notifying their supervisor. Roelca does not use or disclose personal content recorded incidentally; audio is reviewed only to investigate a security incident or a service complaint.",
        },
        {
          title: 'Units',
          text: 'All units send their location, speed and driving status by satellite tracking. Camera-equipped units have one road-facing and one cab-facing camera that capture the image and voice of the driver and passengers; video is saved mainly when the system detects an event (hard braking, distraction, collision or panic button) or when Roelca requests it to investigate an incident. Because any driver may be assigned to an equipped unit, all drivers sign this consent.',
        },
        {
          title: 'Company phones',
          text: 'The device belongs to Roelca and records its location while it is on. Roelca checks it only during working hours, while a service is assigned, or in an emergency (theft, panic or accident). At the end of a shift, employees may leave the device at the office or turn it off, and register a contact phone for emergencies, without being obliged to handle work matters outside working hours.',
        },
        {
          title: 'Access to recordings and location',
          text: 'Only Management, Office Management and the on-duty dispatcher; shared with third parties only to handle incidents, insurers or authorities.',
        },
        {
          title: 'Who else processes your data',
          text: "Providers working on Roelca's behalf under contract and confidentiality: cloud and email services, payroll and accounting systems, outside accountants, medical and drug testing labs, background screening, satellite tracking and cameras. Roelca shares data, without requiring your consent because it is required by law or necessary for the employment relationship, with SAT, IMSS, Infonavit, labor authorities, DOT/FMCSA, Mexican and U.S. customs authorities (for crossings), insurers and Roelca Inc.",
        },
        {
          title: 'Retention',
          text: 'Personnel file: 1 year after separation; payroll and tax data: 5 years. Applicants not hired: 6 months. Facility recordings: 30 days. Company phone location: 6 months. Unit event videos and monitoring logs: 1 year. Anything related to an incident is kept until it is closed.',
        },
        {
          title: 'Your rights',
          text: 'You may access, correct, delete or object to the processing of your data (ARCO rights), object to decisions made solely by automated means, withdraw consent and limit the use of your data. Send your request to privacidad@roelca.com or Office Management with your name, a way to reply, a copy of your ID and what you request. We reply within 20 business days and, if granted, carry it out within the next 15; each period may be extended once. Some data cannot be deleted while there is a legal obligation to keep it or while the employment relationship continues. You may contact the Ministry of Anti-Corruption and Good Governance.',
        },
        {
          title: 'Changes',
          text: 'Changes are notified by email or in writing to active employees and posted at www.roelca.com/privacidad. In case of discrepancy, the Spanish text prevails. If you are hired, you will sign this notice with your express consent for sensitive data.',
        },
      ],
    },
  },
};
