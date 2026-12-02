import { describe, expect, it } from 'vitest';
import { formatFriendlyDate } from './formatFriendlyDate';

describe('formatFriendlyDate', () => {
  it('formats as weekday day de month', () => {
    // Local noon to avoid timezone day shifts
    const label = formatFriendlyDate(new Date(2026, 4, 5, 12, 0, 0));
    expect(label).toBe('martes 5 de mayo');
  });

  it('returns Sin fecha for invalid values', () => {
    expect(formatFriendlyDate('bad-date')).toBe('Sin fecha');
    expect(formatFriendlyDate(null)).toBe('Sin fecha');
  });

  it('optionally includes time', () => {
    const label = formatFriendlyDate(new Date(2026, 4, 5, 15, 30, 0), { includeTime: true });
    expect(label.startsWith('martes 5 de mayo')).toBe(true);
    expect(label).toMatch(/3:30|15:30/);
  });
});
