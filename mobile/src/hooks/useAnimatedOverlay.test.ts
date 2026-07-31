import { describe, expect, it } from 'vitest';
import { RESULT_PRESETS, buildPointsAddedResult } from '@/components/modals/resultPresets';

describe('RESULT_PRESETS', () => {
  it('exposes reusable success and error presets for coupons and redemptions', () => {
    expect(RESULT_PRESETS.couponGenerated.variant).toBe('success');
    expect(RESULT_PRESETS.couponGenerated.title).toMatch(/Enhorabuena/i);
    expect(RESULT_PRESETS.couponGenerated.primaryLabel).toBe('Ver cupones');
    expect(RESULT_PRESETS.pointsAdded.variant).toBe('success');
    expect(RESULT_PRESETS.pointsAdded.primaryLabel).toBe('Canjear');
    expect(RESULT_PRESETS.redemptionConfirmed.variant).toBe('success');
    expect(RESULT_PRESETS.redemptionError.variant).toBe('error');
  });
});

describe('buildPointsAddedResult', () => {
  it('builds a reusable enhorabuena payload with metric and canje CTAs', () => {
    expect(buildPointsAddedResult({ assignedPoints: 500, branchName: 'Joaquin' })).toEqual({
      variant: 'success',
      title: '¡Enhorabuena!',
      message: 'Has sumado 500 pts en Joaquin.',
      primaryLabel: 'Canjear',
      secondaryLabel: 'Listo',
      metric: { value: 500, suffix: ' pts' },
    });
  });

  it('falls back when branch name is empty', () => {
    expect(buildPointsAddedResult({ assignedPoints: 10, branchName: '  ' }).message).toBe(
      'Has sumado 10 pts en tu comercio.'
    );
  });
});
