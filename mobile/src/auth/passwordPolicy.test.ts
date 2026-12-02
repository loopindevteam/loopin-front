import { describe, expect, it } from 'vitest';
import {
  evaluatePasswordRules,
  getFirstPasswordError,
  getPasswordStrength,
  isPasswordValid,
  passwordsMatch,
} from '@loopin/auth-core';

describe('shared password policy', () => {
  it('validates the full policy', () => {
    expect(isPasswordValid('Loopin!1')).toBe(true);
    expect(isPasswordValid('loopin!1')).toBe(false);
    expect(isPasswordValid('Loopin1')).toBe(false);
  });

  it('returns the first failing rule message', () => {
    expect(getFirstPasswordError('abc')).toContain('8 caracteres');
  });

  it('evaluates strength progressively', () => {
    expect(getPasswordStrength('')).toBe('empty');
    expect(getPasswordStrength('Loopin!1')).toBe('strong');
  });

  it('matches confirm password only when equal and non-empty', () => {
    expect(passwordsMatch('Loopin!1', 'Loopin!1')).toBe(true);
    expect(passwordsMatch('Loopin!1', 'Loopin!2')).toBe(false);
  });

  it('tracks each rule independently', () => {
    const rules = evaluatePasswordRules('Loopin!1');
    expect(rules.every((rule) => rule.passed)).toBe(true);
  });
});
