import { buildCommerceBrandStyle } from '../buildCommerceBrandStyle';
import { isNeutralBrandColor } from '../resolveBrandColor';

describe('buildCommerceBrandStyle', () => {
    it('uses Loopin token gradient when commerce color is missing or neutral', () => {
        expect(isNeutralBrandColor(null)).toBe(true);
        const style = buildCommerceBrandStyle(null);
        expect(style['--commerce-gradient' as keyof typeof style]).toBe(
            'var(--lp-gradient-brand)'
        );
        expect(style['--commerce-brand' as keyof typeof style]).toBe(
            'var(--lp-color-action-primary)'
        );
    });

    it('builds a custom gradient when a valid commerce color is present', () => {
        const style = buildCommerceBrandStyle('#E11D48');
        const gradient = String(
            style['--commerce-gradient' as keyof typeof style]
        );
        expect(gradient).toMatch(/^linear-gradient\(/);
        expect(gradient).not.toBe('var(--lp-gradient-brand)');
    });
});
