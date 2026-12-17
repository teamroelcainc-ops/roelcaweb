import { describe, expect, it } from 'vitest';
import { EMPTY_CERTIFICATE_REQUEST, certificateSchema } from './certificateSchema';
import type { CertificateRequestForm } from './certificateSchema';

const errorsOf = (input: CertificateRequestForm): string[] => {
  const result = certificateSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => `${issue.path.join('.')}:${issue.message}`);
};

const valid: CertificateRequestForm = {
  type: 'employment',
  requester: 'Ana Pérez, Banco del Norte',
  subject: 'Luis Ramos García',
  declared: 'Operador, 2019 a 2023',
  contact: 'ana@banco.com',
  acceptsLegal: true,
};

describe('solicitud de constancia', () => {
  it('pide los cuatro datos', () => {
    expect(errorsOf(valid)).toEqual([]);
    expect(errorsOf(EMPTY_CERTIFICATE_REQUEST)).toEqual([
      'requester:requesterRequired',
      'subject:subjectRequired',
      'declared:declaredRequired',
      'contact:contactRequired',
      'acceptsLegal:legalRequired',
    ]);
  });

  it('la respuesta se manda a un correo o a un WhatsApp de 10 dígitos', () => {
    expect(errorsOf({ ...valid, contact: '867 196 4690' })).toEqual([]);
    expect(errorsOf({ ...valid, contact: 'por teléfono' })).toEqual(['contact:contactInvalid']);
  });

  it('acepta la constancia comercial', () => {
    expect(errorsOf({ ...valid, type: 'commercial', subject: 'ACM010101AAA', declared: 'Cliente' })).toEqual([]);
  });
});
