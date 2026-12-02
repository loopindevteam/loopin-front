import { describe, expect, it } from 'vitest';
import { normalizeSearchText } from './normalizeSearchText';

describe('normalizeSearchText', () => {
  it('strips accents and lowercases', () => {
    expect(normalizeSearchText('Córdoba')).toBe('cordoba');
    expect(normalizeSearchText('  CAFÉ  ')).toBe('cafe');
  });

  it('matches queries without accents against accented labels', () => {
    const label = normalizeSearchText('San José');
    const query = normalizeSearchText('san jose');
    expect(label.includes(query)).toBe(true);
  });
});
