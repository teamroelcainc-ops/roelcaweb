import { describe, expect, it } from 'vitest';
import { HAZMAT_CLASSES, HAZMAT_UN_NUMBERS, findHazmatUnNumber } from './hazmatUnNumbers';

describe('claves UN que maneja Roelca', () => {
  it('encuentra la clave aunque se escriba con espacios o sin «UN»', () => {
    expect(findHazmatUnNumber(' un 1993 ')?.hazardClass).toBe('3');
    expect(findHazmatUnNumber('3481')?.code).toBe('UN3481');
  });

  it('no encuentra claves que no están en la lista ni textos incompletos', () => {
    expect(findHazmatUnNumber('UN1203')).toBeUndefined();
    expect(findHazmatUnNumber('UN19')).toBeUndefined();
  });

  it('no repite claves', () => {
    const codes = HAZMAT_UN_NUMBERS.map((entry) => entry.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(codes).toHaveLength(40);
  });

  it('las clases salen en orden', () => {
    expect(HAZMAT_CLASSES).toEqual(['2.1', '2.2', '3', '4.1', '4.2', '5.1', '6.1', '8', '9']);
  });
});
