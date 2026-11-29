import { describe, expect, it } from 'vitest';
import { EMPTY_JOB_APPLICATION, MAX_RESUME_BYTES, jobApplicationSchema } from './applicationSchema';

const valid = { ...EMPTY_JOB_APPLICATION, fullName: 'Luis Ramos', phone: '867 196 4690', acceptsPrivacy: true };

const errorsOf = (input: unknown): string[] => {
  const result = jobApplicationSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
};

const fileOf = (name: string, bytes: number): File => new File([new Uint8Array(bytes)], name);

describe('solicitud de empleo', () => {
  it('basta con nombre, teléfono y aceptar el aviso; lo demás es opcional', () => {
    expect(errorsOf(valid)).toEqual([]);
    expect(errorsOf(EMPTY_JOB_APPLICATION)).toEqual(['nameRequired', 'phoneRequired', 'privacyRequired']);
  });

  it('teléfono con al menos 10 dígitos', () => {
    expect(errorsOf({ ...valid, phone: '867196' })).toEqual(['phoneInvalid']);
  });

  it('el correo es opcional, pero si se escribe debe ser válido', () => {
    expect(errorsOf({ ...valid, email: 'luis@correo.com' })).toEqual([]);
    expect(errorsOf({ ...valid, email: 'luis@correo' })).toEqual(['emailInvalid']);
  });

  it('currículum: PDF, Word o foto, de hasta 8 MB', () => {
    expect(errorsOf({ ...valid, resume: fileOf('cv.PDF', 1000) })).toEqual([]);
    expect(errorsOf({ ...valid, resume: fileOf('cv.docx', 1000) })).toEqual([]);
    expect(errorsOf({ ...valid, resume: fileOf('cv.exe', 1000) })).toEqual(['resumeType']);
    expect(errorsOf({ ...valid, resume: fileOf('cv.pdf', MAX_RESUME_BYTES + 1) })).toEqual(['resumeTooLarge']);
  });
});
