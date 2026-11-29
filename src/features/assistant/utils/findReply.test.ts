import { describe, expect, it } from 'vitest';
import { FALLBACK_ANSWER, KNOWLEDGE_BASE, SUGGESTED_QUESTIONS } from '../knowledgeBase';
import { findReply } from './findReply';

const answerOf = (id: string) => KNOWLEDGE_BASE.find((entry) => entry.id === id)?.answer;

describe('respuestas del asistente', () => {
  it('responde lo que la gente pregunta, con o sin acentos y mayúsculas', () => {
    expect(findReply('¿Dónde están?').text).toEqual(answerOf('location'));
    expect(findReply('DONDE ESTAN').text).toEqual(answerOf('location'));
    expect(findReply('¿Qué es IMMEX?').text).toEqual(answerOf('immex'));
    expect(findReply('cual es su horario').text).toEqual(answerOf('hours'));
  });

  it('entiende las mismas preguntas en inglés', () => {
    expect(findReply('Where are you located?').text).toEqual(answerOf('location'));
    expect(findReply('What are your hours?').text).toEqual(answerOf('hours'));
    expect(findReply('How much is a crossing?').text).toEqual(answerOf('pricing'));
  });

  it('lo específico gana a lo general', () => {
    expect(findReply('¿Qué clave UN manejan de hazmat?').text).toEqual(answerOf('unNumbers'));
    expect(findReply('¿Cuánto cuesta un servicio de cruce?').text).toEqual(answerOf('pricing'));
  });

  it('el estatus del embarque y el alta mandan a WhatsApp (el Portal aún no existe)', () => {
    expect(findReply('¿Dónde va mi embarque?').text.es).toContain('WhatsApp');
    expect(findReply('¿Cómo me doy de alta?').text.es).toContain('WhatsApp');
  });

  it('buzón y constancias abren su ventana', () => {
    expect(findReply('Tengo una queja').action).toBe('openFeedback');
    expect(findReply('Buzón').action).toBe('openFeedback');
    expect(findReply('I have a suggestion').action).toBe('openFeedback');
    expect(findReply('Pedir una constancia laboral o comercial').action).toBe('openCertificate');
    expect(findReply('Request an employment or commercial letter').action).toBe('openCertificate');
  });

  it('lo que no sabe lo manda con un ejecutivo', () => {
    expect(findReply('¿Venden llantas?')).toEqual({ text: FALLBACK_ANSWER });
    expect(findReply('').text).toEqual(FALLBACK_ANSWER);
  });

  it('todas las preguntas sugeridas tienen respuesta propia, en los dos idiomas', () => {
    SUGGESTED_QUESTIONS.forEach((question) => {
      expect(findReply(question.es).text, question.es).not.toEqual(FALLBACK_ANSWER);
      expect(findReply(question.en).text, question.en).not.toEqual(FALLBACK_ANSWER);
    });
  });

  it('las palabras clave están en minúsculas y sin acentos', () => {
    KNOWLEDGE_BASE.flatMap((entry) => entry.keywords).forEach((keyword) => {
      expect(keyword).toBe(keyword.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''));
    });
  });
});
