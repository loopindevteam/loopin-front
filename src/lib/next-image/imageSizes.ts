/**
 * Valores `sizes` para next/image — deben reflejar el ancho real en layout (Tailwind).
 * @see https://nextjs.org/docs/app/api-reference/components/image#sizes
 */
export const IMAGE_SIZES = {
    logo: "120px",
    logoSmall: "100px",
    productCardSquare: "120px",
    /** Grid en ProductsContainer: 2 → 3 → 4 columnas */
    productGrid: "(max-width: 640px) 50vw, (max-width: 1536px) 33vw, 25vw",
    modalProductThumb: "64px",
    brandSliderMobile: "112px",
    brandSliderDesktop: "144px",
    restaurantLogo: "(max-width: 768px) 84px, 120px",
    sidebarAvatar: "48px",
    configLogoPreview: "120px",
    ctaDesktop: "(max-width: 1023px) 0px, 50vw",
    ctaMobile: "(max-width: 1023px) 90vw, 0px",
    footerLogo: "140px",
    comparisonPanel: "(max-width: 768px) 100vw, 50vw",
} as const;

export function fixedSizePx(px: number): string {
    return `${px}px`;
}
