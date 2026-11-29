import type { BilingualText } from '../../../shared/i18n/language';
import { FALLBACK_ANSWER, KNOWLEDGE_BASE } from '../knowledgeBase';

/** Ventana que el asistente abre además de responder. */
export type ReplyAction = 'openCertificate' | 'openFeedback';

export type AssistantReply = {
  text: BilingualText;
  action?: ReplyAction;
};

/** Minúsculas y sin acentos, para comparar con las palabras clave. */
const normalize = (text: string): string => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

// Mismas palabras que disparaban estas conversaciones en la página actual. Ahora el asistente abre el
// formulario correspondiente en vez de preguntar dato por dato.
const FEEDBACK_PATTERN = /buzon|feedback|queja|sugerencia|felicit|complaint|suggestion|compliment/;
const CERTIFICATE_PATTERN = /constanc|recomend|recommend|verificacion|reference letter|employment verification|commercial letter/;

const FEEDBACK_REPLY: AssistantReply = {
  text: {
    es: '¡Gracias por escribirnos! Tu opinión nos importa mucho. Te abro el Buzón para que nos cuentes.',
    en: 'Thanks for writing to us! Your opinion really matters to us. I am opening the feedback box so you can tell us.',
  },
  action: 'openFeedback',
};

const CERTIFICATE_REPLY: AssistantReply = {
  text: {
    es: 'Con gusto. Te abro la solicitud de constancias: Recursos Humanos o administración la revisa y te responde.',
    en: 'Sure. I am opening the letter request: Human Resources or administration will review it and reply.',
  },
  action: 'openCertificate',
};

/** La respuesta del asistente a una pregunta escrita en español o en inglés. */
export const findReply = (question: string): AssistantReply => {
  const normalizedQuestion = normalize(question);

  if (FEEDBACK_PATTERN.test(normalizedQuestion)) return FEEDBACK_REPLY;
  if (CERTIFICATE_PATTERN.test(normalizedQuestion)) return CERTIFICATE_REPLY;

  const entry = KNOWLEDGE_BASE.find((candidate) => candidate.keywords.some((keyword) => normalizedQuestion.includes(keyword)));

  return { text: entry?.answer ?? FALLBACK_ANSWER };
};
