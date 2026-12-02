import { describe, expect, it } from 'vitest';
import { formatStreetAddress } from './formatStreetAddress';

describe('formatStreetAddress', () => {
  it('keeps street and number only', () => {
    expect(formatStreetAddress('Av. Colón 1234, Córdoba, X5000ABC')).toBe('Av. Colón 1234');
  });

  it('strips parenthetical postal codes', () => {
    expect(formatStreetAddress('San Martín 500 (5000)')).toBe('San Martín 500');
  });

  it('returns null for empty', () => {
    expect(formatStreetAddress(null)).toBeNull();
    expect(formatStreetAddress('   ')).toBeNull();
  });
});
