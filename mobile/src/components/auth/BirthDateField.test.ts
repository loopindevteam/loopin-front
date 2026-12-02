import { describe, expect, it } from 'vitest';
import { formatBirthDateForDisplay, parseBirthDateInput } from './birthDate';

describe('BirthDateField', () => {
  it('masks partial numeric input as DD/MM/AAAA', () => {
    expect(parseBirthDateInput('2509')).toBe('25/09');
    expect(parseBirthDateInput('25091998')).toBe('1998-09-25');
  });

  it('renders the backend ISO date in local order', () => {
    expect(formatBirthDateForDisplay('1998-09-25')).toBe('25/09/1998');
  });
});
