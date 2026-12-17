import { describe, expect, it } from 'vitest';
import { buildCertificateRequest } from './certificateRequest';

describe('solicitud a /api/constancia', () => {
  it('laboral: va a Recursos Humanos con los nombres que espera el servidor', () => {
    const request = buildCertificateRequest(
      {
        type: 'employment',
        requester: 'Ana Pérez, Banco del Norte',
        subject: 'Luis Ramos',
        declared: 'Operador, 2019 a 2023',
        contact: 'ana@banco.com',
        acceptsLegal: true,
      },
      'es',
    );
    expect(request).toEqual({
      tipo: 'laboral',
      solicitante: 'Ana Pérez, Banco del Norte',
      sobre: 'Luis Ramos',
      dato: 'Operador, 2019 a 2023',
      contacto: 'ana@banco.com',
      lang: 'es',
    });
  });

  it('comercial: la relación viaja en español aunque el visitante lea en inglés', () => {
    const request = buildCertificateRequest(
      {
        type: 'commercial',
        requester: 'John, ACME Bank',
        subject: 'ACM010101AAA',
        declared: 'Proveedor',
        contact: '8671964690',
        acceptsLegal: true,
      },
      'en',
    );
    expect(request.tipo).toBe('comercial');
    expect(request.dato).toBe('Proveedor');
    expect(request.lang).toBe('en');
  });
});
