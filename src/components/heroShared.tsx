"use client";

import {
    PAGE_REVEAL,
    PAGE_REVEAL_ANIMATE,
    PAGE_REVEAL_INITIAL,
    getPageRevealTransition,
} from "@/lib/ui/pageReveal";

/** @deprecated Prefer PAGE_REVEAL / PageReveal — se mantiene por Hero. */
export const ANIMATION_CONFIG = {
    initial: PAGE_REVEAL_INITIAL,
    animate: PAGE_REVEAL_ANIMATE,
    transition: getPageRevealTransition(0),
    stagger: PAGE_REVEAL.stagger,
};

export const createStaggeredVariant = (delay: number) => ({
    initial: PAGE_REVEAL_INITIAL,
    animate: PAGE_REVEAL_ANIMATE,
    transition: getPageRevealTransition(delay * PAGE_REVEAL.stagger),
});

export const SkeletonBox = ({ className = "", rounded = "rounded-lg" }) => (
    <div className={`bg-white/20 animate-pulse ${rounded} ${className}`} />
);

export const INITIAL_LOADED_SECTIONS = {
    userData: false,
    brands: false,
    select: false,
    restaurantHeader: false,
    desktopCards: false,
};

export type LoadedSections = typeof INITIAL_LOADED_SECTIONS;

export function loadedSectionsReducer(
    state: LoadedSections,
    patch: Partial<LoadedSections>
): LoadedSections {
    let changed = false;
    for (const key of Object.keys(patch) as (keyof LoadedSections)[]) {
        if (state[key] !== patch[key]) {
            changed = true;
            break;
        }
    }
    if (!changed) return state;
    return { ...state, ...patch };
}
