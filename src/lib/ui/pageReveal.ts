/**
 * Entrada de página unificada (cliente / encargado / admin).
 * Fade + sube, cascada suave de arriba hacia abajo.
 */
export const PAGE_REVEAL = {
    y: 16,
    duration: 0.45,
    stagger: 0.1,
    ease: [0.22, 1, 0.36, 1] as const,
} as const;

export const PAGE_REVEAL_INITIAL = {
    opacity: 0,
    y: PAGE_REVEAL.y,
} as const;

export const PAGE_REVEAL_ANIMATE = {
    opacity: 1,
    y: 0,
} as const;

export function getPageRevealTransition(delay = 0) {
    return {
        duration: PAGE_REVEAL.duration,
        delay,
        ease: PAGE_REVEAL.ease,
    };
}
