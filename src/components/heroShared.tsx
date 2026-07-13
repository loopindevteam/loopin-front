"use client";

export const ANIMATION_CONFIG = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    stagger: 0.15
};

export const createStaggeredVariant = (delay: number) => ({
    initial: ANIMATION_CONFIG.initial,
    animate: ANIMATION_CONFIG.animate,
    transition: {
        ...ANIMATION_CONFIG.transition,
        delay: delay * ANIMATION_CONFIG.stagger
    }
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
    return { ...state, ...patch };
}
