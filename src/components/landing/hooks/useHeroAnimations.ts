import { useState, useEffect } from "react";
import { Variants } from "framer-motion";

interface UseHeroAnimationsOptions {
    /**
     * Delay en milisegundos antes de iniciar las animaciones del Hero
     * @default 0
     */
    animationDelay?: number;
}

interface UseHeroAnimationsReturn {
    shouldAnimate: boolean;
    containerVariants: Variants;
    itemVariants: Variants;
    badgeVariants: Variants;
    h1Variants: Variants;
    paragraphVariants: Variants;
    buttonVariants: Variants;
    listVariants: Variants;
}

const HERO_CONTAINER_VARIANTS: Variants = {
    hidden: { opacity: 1 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.22, delayChildren: 0.1 },
    },
};

const HERO_BADGE_VARIANTS: Variants = {
    hidden: { opacity: 0, y: 20, scale: 0.9 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.75, ease: [0.16, 1, 0.3, 1] },
    },
};

const HERO_H1_VARIANTS: Variants = {
    hidden: { opacity: 1, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] },
    },
};

const HERO_PARAGRAPH_VARIANTS: Variants = {
    hidden: { opacity: 1, y: 12 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
};

const HERO_BUTTON_VARIANTS: Variants = {
    hidden: { opacity: 1, y: 10, scale: 1 },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
    },
};

const HERO_ITEM_VARIANTS: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: "easeOut" },
    },
};

const HERO_LIST_VARIANTS: Variants = {
    animate: {
        y: [0, -80, -80, -200, -200, 0],
        transition: {
            duration: 12,
            ease: "easeInOut",
            times: [0, 0.2, 0.4, 0.6, 0.8, 1],
            repeat: Infinity,
        },
    },
};

/**
 * Hook para manejar las animaciones del Hero.
 * Secuencia: h1 ? p?rrafo ? CTA ? (phone en PhoneMockup con delay).
 */
export const useHeroAnimations = ({
    animationDelay = 0,
}: UseHeroAnimationsOptions = {}): UseHeroAnimationsReturn => {
    const [shouldAnimate, setShouldAnimate] = useState(false);

    useEffect(() => {
        if (
            typeof window !== "undefined" &&
            (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                window.matchMedia("(max-width: 767px)").matches)
        ) {
            setShouldAnimate(true);
            return;
        }

        const timer = setTimeout(() => {
            setShouldAnimate(true);
        }, animationDelay);

        return () => clearTimeout(timer);
    }, [animationDelay]);

    return {
        shouldAnimate,
        containerVariants: HERO_CONTAINER_VARIANTS,
        itemVariants: HERO_ITEM_VARIANTS,
        badgeVariants: HERO_BADGE_VARIANTS,
        h1Variants: HERO_H1_VARIANTS,
        paragraphVariants: HERO_PARAGRAPH_VARIANTS,
        buttonVariants: HERO_BUTTON_VARIANTS,
        listVariants: HERO_LIST_VARIANTS,
    };
};
