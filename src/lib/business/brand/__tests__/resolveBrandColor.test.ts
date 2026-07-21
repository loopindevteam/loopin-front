import {
    LOOPIN_BRAND_COLOR,
    isNeutralBrandColor,
    resolveBrandColor,
} from '../resolveBrandColor';

describe('resolveBrandColor', () => {
    it('falls back to Loopin for missing, invalid, white and black', () => {
        expect(resolveBrandColor(null)).toBe(LOOPIN_BRAND_COLOR);
        expect(resolveBrandColor('#FFFFF')).toBe(LOOPIN_BRAND_COLOR);
        expect(resolveBrandColor('#FFFFFF')).toBe(LOOPIN_BRAND_COLOR);
        expect(resolveBrandColor('#000000')).toBe(LOOPIN_BRAND_COLOR);
        expect(resolveBrandColor('not-a-color')).toBe(LOOPIN_BRAND_COLOR);
    });

    it('softens neon colors instead of using them raw', () => {
        const softened = resolveBrandColor('#FF0000');
        expect(softened).toMatch(/^#[0-9A-F]{6}$/);
        expect(softened).not.toBe('#FF0000');
        expect(softened).not.toBe(LOOPIN_BRAND_COLOR);
    });

    it('detects neutral brand colors', () => {
        expect(isNeutralBrandColor('#FFFFFF')).toBe(true);
        expect(isNeutralBrandColor('#000000')).toBe(true);
        expect(isNeutralBrandColor('#E11D48')).toBe(false);
    });
});
