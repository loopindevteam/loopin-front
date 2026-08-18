import type { CSSProperties } from "react";
import {
    isNeutralBrandColor,
    resolveBrandColor,
} from "./resolveBrandColor";

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const normalized = hex.trim().replace(/^#/, "");
    if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
    return {
        r: Number.parseInt(normalized.slice(0, 2), 16),
        g: Number.parseInt(normalized.slice(2, 4), 16),
        b: Number.parseInt(normalized.slice(4, 6), 16),
    };
}

function rgbToHex(r: number, g: number, b: number): string {
    return `#${[r, g, b]
        .map((c) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase()}`;
}

function mixToward(
    hex: string,
    target: { r: number; g: number; b: number },
    amount: number
): string {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    const t = clamp(amount, 0, 1);
    return rgbToHex(
        rgb.r + (target.r - rgb.r) * t,
        rgb.g + (target.g - rgb.g) * t,
        rgb.b + (target.b - rgb.b) * t
    );
}

/**
 * CSS vars for commerce-themed surfaces without replacing Loopin chrome.
 * Hero uses `--commerce-gradient`; accents use `--commerce-brand`.
 *
 * Con marca: brand → light tint (white mix). Never darken toward black / Loopin purple.
 * Sin color de comercio → tokens actuales (`--lp-gradient-brand`).
 */
export function buildCommerceBrandStyle(
    sucColor?: string | null
): CSSProperties {
    if (isNeutralBrandColor(sucColor)) {
        return {
            ["--commerce-brand" as string]: "var(--lp-color-action-primary)",
            ["--commerce-brand-soft" as string]:
                "var(--lp-color-action-secondary)",
            ["--commerce-gradient" as string]: "var(--lp-gradient-brand)",
        };
    }

    const brand = resolveBrandColor(sucColor);
    const mid = mixToward(brand, { r: 255, g: 255, b: 255 }, 0.22);
    const light = mixToward(brand, { r: 255, g: 255, b: 255 }, 0.45);
    const soft = mixToward(brand, { r: 255, g: 255, b: 255 }, 0.82);

    return {
        ["--commerce-brand" as string]: brand,
        ["--commerce-brand-soft" as string]: soft,
        ["--commerce-gradient" as string]: `linear-gradient(135deg, ${brand} 0%, ${mid} 35%, ${light} 100%)`,
    };
}
