import { useState, useEffect } from "react";
import { Variants } from "framer-motion";

interface UseHeroAnimationsOptions {
  /**
   * Delay en milisegundos antes de iniciar las animaciones del Hero
   * @default 3500
   */
  animationDelay?: number;
}

interface UseHeroAnimationsReturn {
  /**
   * Indica si las animaciones deben iniciarse
   */
  shouldAnimate: boolean;
  /**
   * Variantes de animación para el contenedor principal
   */
  containerVariants: Variants;
  /**
   * Variantes de animación para los items individuales (legacy)
   */
  itemVariants: Variants;
  /**
   * Variantes de animación para el badge
   */
  badgeVariants: Variants;
  /**
   * Variantes de animación para el h1 principal (más destacada)
   */
  h1Variants: Variants;
  /**
   * Variantes de animación para el párrafo
   */
  paragraphVariants: Variants;
  /**
   * Variantes de animación para el botón
   */
  buttonVariants: Variants;
  /**
   * Variantes de animación para la lista del feed del teléfono
   */
  listVariants: Variants;
}

const HERO_CONTAINER_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.3 },
  },
};

const HERO_BADGE_VARIANTS: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.9
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      delay: 0
    },
  },
};

const HERO_H1_VARIANTS: Variants = {
  hidden: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)"
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: {
      duration: 0.8,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.1
    },
  },
};

const HERO_PARAGRAPH_VARIANTS: Variants = {
  hidden: {
    opacity: 1,
    y: 0
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.2
    },
  },
};

const HERO_BUTTON_VARIANTS: Variants = {
  hidden: {
    opacity: 1,
    y: 0,
    scale: 1
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.16, 1, 0.3, 1],
      delay: 0.3
    },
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
    }
  }
};

/**
 * Hook para manejar las animaciones del Hero
 *
 * Centraliza la lógica de timing y variantes de animación
 */
export const useHeroAnimations = ({
  animationDelay = 3500
}: UseHeroAnimationsOptions = {}): UseHeroAnimationsReturn => {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  useEffect(() => {
    const delay = typeof window !== 'undefined' && window.location.hostname !== 'localhost'
      ? Math.min(animationDelay, 1500)
      : animationDelay;

    const timer = setTimeout(() => {
      setShouldAnimate(true);
    }, delay);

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
