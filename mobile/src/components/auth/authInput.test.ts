import { describe, expect, it } from 'vitest';
import { hasMeaningfulPassword, normalizeEmailInput } from './authInput';

describe('auth input normalization', () => {
  it('removes accidental spaces from emails', () => {
    expect(normalizeEmailInput(' user @mail.com ')).toBe('user@mail.com');
  });

  it('does not accept whitespace as a password value', () => {
    expect(hasMeaningfulPassword('   ')).toBe(false);
    expect(hasMeaningfulPassword('clave segura')).toBe(true);
  });
});
