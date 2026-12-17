import { describe, expect, it } from 'vitest';
import { EMPTY_FEEDBACK, MAX_EVIDENCE_BYTES, feedbackSchema } from './feedbackSchema';
import type { Feedback } from './feedbackSchema';

const errorsOf = (input: Feedback): string[] => {
  const result = feedbackSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.')}:${issue.message}`);
};

const fileOf = (name: string, bytes = 10): File => new File([new Uint8Array(bytes)], name);

const accepted: Feedback = { ...EMPTY_FEEDBACK, acceptsLegal: true };

const complaint: Feedback = {
  ...accepted,
  type: 'complaint',
  message: 'La caja llegó tarde',
  name: 'Ana Pérez',
  company: 'Acme',
  phone: '867 196 4690',
  email: 'ana@acme.com',
};

describe('buzón: sugerencia y felicitación', () => {
  it('solo piden el mensaje; pueden ser anónimas', () => {
    expect(errorsOf({ ...accepted, message: 'Más avisos por WhatsApp' })).toEqual([]);
    expect(errorsOf({ ...accepted, type: 'compliment', message: 'Excelente operador' })).toEqual([]);
    expect(errorsOf(EMPTY_FEEDBACK)).toEqual(['message:messageRequired', 'acceptsLegal:legalRequired']);
  });

  it('el contacto, si se escribe, es un correo o un teléfono de 10 dígitos', () => {
    const suggestion = { ...accepted, message: 'Idea' };
    expect(errorsOf({ ...suggestion, contact: 'ana@acme.com' })).toEqual([]);
    expect(errorsOf({ ...suggestion, contact: '867 196 4690' })).toEqual([]);
    expect(errorsOf({ ...suggestion, contact: 'Ana' })).toEqual(['contact:contactInvalid']);
  });

  it('no exigen los datos de una queja', () => {
    expect(errorsOf({ ...accepted, message: 'Idea', evidence: [fileOf('a.exe')] })).toEqual([]);
  });
});

describe('buzón: queja', () => {
  it('pide nombre, empresa, teléfono y correo para darle seguimiento', () => {
    expect(errorsOf(complaint)).toEqual([]);
    expect(errorsOf({ ...accepted, type: 'complaint', message: 'Algo pasó' })).toEqual([
      'name:nameRequired',
      'company:companyRequired',
      'phone:phoneRequired',
      'email:emailRequired',
    ]);
  });

  it('revisa el formato del teléfono y del correo', () => {
    expect(errorsOf({ ...complaint, phone: '867196', email: 'ana@acme' })).toEqual(['phone:phoneInvalid', 'email:emailInvalid']);
  });

  it('los datos de la operación son opcionales', () => {
    expect(
      errorsOf({ ...complaint, reference: 'TR-102345', serviceDate: '2026-11-20', trailerNumber: '53210', serviceType: 'Cruce' }),
    ).toEqual([]);
  });

  it('evidencia: hasta 5 archivos, PDF o imagen, de hasta 6 MB cada uno', () => {
    expect(errorsOf({ ...complaint, evidence: [fileOf('foto.JPG'), fileOf('doc.pdf'), fileOf('img.heic')] })).toEqual([]);
    expect(errorsOf({ ...complaint, evidence: Array.from({ length: 6 }, (_, index) => fileOf(`f${index}.png`)) })).toEqual([
      'evidence:evidenceTooMany',
    ]);
    expect(errorsOf({ ...complaint, evidence: [fileOf('video.mp4')] })).toEqual(['evidence:evidenceType']);
    expect(errorsOf({ ...complaint, evidence: [fileOf('foto.png', MAX_EVIDENCE_BYTES + 1)] })).toEqual(['evidence:evidenceTooLarge']);
  });
});
