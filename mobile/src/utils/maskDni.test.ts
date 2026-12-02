import { describe, expect, it } from 'vitest';
import { maskDni } from './maskDni';

describe('maskDni', () => {
  it('always masks with at least 4 stars and last 3 digits', () => {
    expect(maskDni('34345678')).toBe('*****678');
    expect(maskDni(343)).toBe('****343');
    expect(maskDni('12')).toBe('****12');
    expect(maskDni(null)).toBe('');
  });
});
