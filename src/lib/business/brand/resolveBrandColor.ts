/** Loopin violet — used when brand color is missing, invalid, white, or black. */
export const LOOPIN_BRAND_COLOR = '#7B61FF';

/**
 * Resolves a commerce brand color for display (credentials, commerce page accents).
 * - Missing / invalid / near-white / near-black → Loopin brand
 * - Other colors → softened (lower saturation, normalized lightness) so neon tones stay usable
 */
export function resolveBrandColor(
    input?: string | null,
    fallback: string = LOOPIN_BRAND_COLOR
): string {
    const rgb = parseHexToRgb(input);
    if (!rgb) return normalizeHex(fallback) ?? LOOPIN_BRAND_COLOR;

    const { r, g, b } = rgb;
    const { h, s, l } = rgbToHsl(r, g, b);
    const luminance = relativeLuminance(r, g, b);

    if (l >= 0.9 || l <= 0.08 || luminance >= 0.88 || luminance <= 0.05) {
        return normalizeHex(fallback) ?? LOOPIN_BRAND_COLOR;
    }

    const softS = Math.min(s, 0.58);
    const softL = clamp(l * 0.72 + 0.12, 0.36, 0.5);
    return hslToHex(h, softS, softL);
}

/** True when the stored value should be treated as "no custom brand color". */
export function isNeutralBrandColor(input?: string | null): boolean {
    const rgb = parseHexToRgb(input);
    if (!rgb) return true;
    const { r, g, b } = rgb;
    const { l } = rgbToHsl(r, g, b);
    const luminance = relativeLuminance(r, g, b);
    return l >= 0.9 || l <= 0.08 || luminance >= 0.88 || luminance <= 0.05;
}

export function parseBrandHex(input?: string | null): string | null {
    const rgb = parseHexToRgb(input);
    if (!rgb) return null;
    return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function parseHexToRgb(value?: string | null): { r: number; g: number; b: number } | null {
    if (!value) return null;
    let hex = value.trim();
    if (!hex) return null;
    if (!hex.startsWith('#')) hex = `#${hex}`;

    if (/^#[0-9a-f]{3}$/i.test(hex)) {
        const r = hex[1]!;
        const g = hex[2]!;
        const b = hex[3]!;
        hex = `#${r}${r}${g}${g}${b}${b}`;
    }

    if (!/^#[0-9a-f]{6}$/i.test(hex)) return null;

    return {
        r: Number.parseInt(hex.slice(1, 3), 16),
        g: Number.parseInt(hex.slice(3, 5), 16),
        b: Number.parseInt(hex.slice(5, 7), 16),
    };
}

function normalizeHex(value: string): string | null {
    const rgb = parseHexToRgb(value);
    if (!rgb) return null;
    return rgbToHex(rgb.r, rgb.g, rgb.b);
}

function relativeLuminance(r: number, g: number, b: number): number {
    const [rs, gs, bs] = [r, g, b].map((channel) => {
        const c = channel / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    if (max === min) return { h: 0, s: 0, l };

    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h = 0;
    switch (max) {
        case rn:
            h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
            break;
        case gn:
            h = ((bn - rn) / d + 2) / 6;
            break;
        default:
            h = ((rn - gn) / d + 4) / 6;
            break;
    }
    return { h, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
    const hue2rgb = (p: number, q: number, t: number) => {
        let tt = t;
        if (tt < 0) tt += 1;
        if (tt > 1) tt -= 1;
        if (tt < 1 / 6) return p + (q - p) * 6 * tt;
        if (tt < 1 / 2) return q;
        if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
        return p;
    };

    let r: number;
    let g: number;
    let b: number;
    if (s === 0) {
        r = g = b = l;
    } else {
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }

    return rgbToHex(Math.round(r * 255), Math.round(g * 255), Math.round(b * 255));
}

function rgbToHex(r: number, g: number, b: number): string {
    return `#${[r, g, b]
        .map((c) => clamp(c, 0, 255).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()}`;
}

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}
