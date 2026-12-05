import { describe, expect, it } from 'vitest';
import { EMPTY_JOB_APPLICATION } from '../applicationSchema';
import { buildApplicationFormData } from './applicationFormData';

const application = {
  ...EMPTY_JOB_APPLICATION,
  position: 'Operador de tractocamión (quinta rueda)',
  fullName: 'Luis Ramos',
  phone: '8671964690',
  email: 'luis@correo.com',
  city: 'Nuevo Laredo',
  about: 'Disponible de inmediato',
  driverDocuments: ['Licencia federal', 'FAST'],
  acceptsPrivacy: true,
};

describe('solicitud a /api/empleo', () => {
  it('manda los campos con los nombres que espera el servidor', () => {
    const formData = buildApplicationFormData(application, 'en');
    expect(Object.fromEntries(formData.entries())).toEqual({
      puesto: 'Operador de tractocamión (quinta rueda)',
      nombre: 'Luis Ramos',
      telefono: '+528671964690',
      correo: 'luis@correo.com',
      ciudad: 'Nuevo Laredo',
      mensaje: 'Disponible de inmediato',
      documentos: 'Licencia federal, FAST',
      lang: 'en',
    });
  });

  it('los documentos de operador no se mandan si el puesto no es de operador', () => {
    const formData = buildApplicationFormData({ ...application, position: 'Bolsa general' }, 'es');
    expect(formData.get('documentos')).toBe('');
  });

  it('adjunta el currículum solo si lo hay', () => {
    expect(buildApplicationFormData(application, 'es').has('cv')).toBe(false);

    const resume = new File(['x'], 'cv.pdf');
    const attached = buildApplicationFormData({ ...application, resume }, 'es').get('cv');
    expect(attached instanceof File && attached.name).toBe('cv.pdf');
  });
});
