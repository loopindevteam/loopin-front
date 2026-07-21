import { describe, expect, it } from 'vitest';
import { RESULT_PRESETS } from '@/components/modals/resultPresets';

describe('RESULT_PRESETS', () => {
  it('exposes reusable success and error presets for coupons and redemptions', () => {
    expect(RESULT_PRESETS.couponGenerated.variant).toBe('success');
    expect(RESULT_PRESETS.couponGenerated.title).toMatch(/Enhorabuena/i);
    expect(RESULT_PRESETS.couponGenerated.primaryLabel).toBe('Ver cupones');
    expect(RESULT_PRESETS.redemptionConfirmed.variant).toBe('success');
    expect(RESULT_PRESETS.redemptionError.variant).toBe('error');
  });
});
