import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Dispara más tarde: el bloque ya está entrando al centro del viewport
 * (antes: 80%/68% — animaba “abajo del fold” y no se veía).
 */
export function scrollRevealStart(): string {
    return window.matchMedia("(min-width: 768px)").matches
        ? "top 55%"
        : "top 50%";
}

export function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Mobile: el contenido entra visible. No se oculta esperando a ScrollTrigger. */
export function isCompactLanding(): boolean {
    return window.matchMedia("(max-width: 767px)").matches;
}

/**
 * True cuando el nodo todavía está debajo de la línea de disparo y se puede
 * ocultar. Si ya cruzó esa línea, hay que dejarlo visible: el trigger puede
 * no volver a correr.
 */
export function shouldDeferReveal(
    trigger: Element | null,
    start?: string
): boolean {
    if (!trigger || prefersReducedMotion() || isCompactLanding()) return false;
    const ratio = revealLineRatio(start ?? scrollRevealStart());
    return trigger.getBoundingClientRect().top > window.innerHeight * ratio;
}

function revealLineRatio(start: string): number {
    const match = /top\s+(\d+(?:\.\d+)?)%/.exec(start);
    if (!match) return 0.55;
    return Number(match[1]) / 100;
}

export const SCROLL_REVEAL_EASE = "power2.out";

/** Duraciones / stagger más lentos para que el reveal se perciba. */
export const SCROLL_REVEAL = {
    duration: 0.9,
    durationShort: 0.75,
    durationLong: 1.1,
    stagger: 0.2,
    staggerTight: 0.16,
} as const;

/** Default ScrollTrigger for one-shot entrance timelines. */
export function onceInViewTrigger(
    trigger: Element | string | null,
    start?: string
): ScrollTrigger.Vars {
    return {
        trigger: trigger ?? undefined,
        start: start ?? scrollRevealStart(),
        once: true,
        toggleActions: "play none none none",
    };
}
