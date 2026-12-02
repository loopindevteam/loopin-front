import { describe, expect, it } from 'vitest';
import { formatApiDateFriendly, formatOfferExpiryLabel } from './formatApiDateFriendly';

describe('formatApiDateFriendly', () => {
  it('formats ISO dates in friendly es-AR', () => {
    expect(formatApiDateFriendly('2026-12-31T00:00:00')).toBe('jueves 31 de diciembre');
  });

  it('formats offer expiry label', () => {
    expect(formatOfferExpiryLabel('2026-05-05')).toBe('Hasta el martes 5 de mayo');
    expect(formatOfferExpiryLabel(null)).toBe('Disponible ahora');
  });
});
