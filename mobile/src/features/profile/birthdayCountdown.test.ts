import { describe, expect, it } from 'vitest';
import { getBirthdayCountdown } from './birthdayCountdown';

describe('getBirthdayCountdown', () => {
  it('returns missing when birth date is empty', () => {
    expect(getBirthdayCountdown(null)).toEqual({ status: 'missing' });
  });

  it('returns today when birthday is the current calendar day', () => {
    const now = new Date(2026, 3, 12, 15, 30, 0);
    expect(getBirthdayCountdown('12/04/1995', now)).toEqual({
      status: 'today',
      label: '¡Hoy es tu día!',
    });
  });

  it('counts days until the next birthday later this year', () => {
    const now = new Date(2026, 0, 1, 0, 0, 0);
    const result = getBirthdayCountdown('12/04/1995', now);
    expect(result.status).toBe('countdown');
    if (result.status !== 'countdown') return;
    expect(result.days).toBe(101);
    expect(result.nextDateLabel).toBe('12 de abril');
    expect(result.headline).toBe('Faltan 101 días');
  });

  it('rolls to next year when birthday already passed', () => {
    const now = new Date(2026, 5, 1, 12, 0, 0);
    const result = getBirthdayCountdown('12/04/1995', now);
    expect(result.status).toBe('countdown');
    if (result.status !== 'countdown') return;
    expect(result.nextDateLabel).toBe('12 de abril');
    expect(result.days).toBeGreaterThan(200);
  });

  it('formats single-digit days without zero pad', () => {
    const now = new Date(2026, 6, 16, 12, 0, 0);
    const result = getBirthdayCountdown('09/08/1995', now);
    expect(result.status).toBe('countdown');
    if (result.status !== 'countdown') return;
    expect(result.nextDateLabel).toBe('9 de agosto');
    expect(result.detail).toContain('9 de agosto');
  });
});
