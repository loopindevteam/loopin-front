import { describe, expect, it } from 'vitest';
import { EMPTY_HISTORY_MESSAGE, getHistoryEmptyLabel } from './historyEmptyLabel';

describe('getHistoryEmptyLabel', () => {
  it('always returns the standardized empty message', () => {
    expect(getHistoryEmptyLabel(null)).toBe(EMPTY_HISTORY_MESSAGE);
    expect(getHistoryEmptyLabel('   ')).toBe(EMPTY_HISTORY_MESSAGE);
    expect(getHistoryEmptyLabel('Sin movimientos en los últimos 90 días')).toBe(
      EMPTY_HISTORY_MESSAGE
    );
  });
});
