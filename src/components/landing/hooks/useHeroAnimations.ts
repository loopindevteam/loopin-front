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

/**
 * Hook para manejar las animaciones del Hero
 * 
 * Centraliza la lógica de timing y variantes de animación
 * 
 * @example
 * const { shouldAnimate, containerVariants, itemVariants, listVariants } = useHeroAnimations({
 *   animationDelay: 3500
 * });
 */
export const useHeroAnimations = ({
  animationDelay = 3500
}: UseHeroAnimationsOptions = {}): UseHeroAnimationsReturn => {
  const [shouldAnimate, setShouldAnimate] = useState(false);

  // El Hero aparece después del Navbar
  // Navbar aparece a 2.4s (duración 0.6s) = termina ~3.0s
  // Logo anima desde 2.6s y termina ~5s
  // Hero empieza a los 3.2s para tener jerarquía visual armonizada: Navbar → Hero
  useEffect(() => {
    // En producción, reducir el delay para que sea más rápido
    const delay = typeof window !== 'undefined' && window.location.hostname !== 'localhost' 
      ? Math.min(animationDelay, 1500) // Máximo 1.5s en producción
      : animationDelay;
    
    const timer = setTimeout(() => {
      setShouldAnimate(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [animationDelay]);

  // --- Animation Variants ---
  // Contenedor sin stagger, cada elemento tiene su propio delay
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.3 },
    },
  };

  // Variante para el badge (primero en aparecer)
  const badgeVariants: Variants = {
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
        ease: [0.16, 1, 0.3, 1], // easeOutExpo
        delay: 0 // Primero
      },
    },
  };

  // Variante especial para el h1 (segundo, más destacado)
  const h1Variants: Variants = {
    hidden: { 
      opacity: 1, // Completamente visible desde el inicio
      y: 0, // Sin movimiento para evitar problemas de renderizado en mobile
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
        ease: [0.16, 1, 0.3, 1], // easeOutExpo
        delay: 0.1
      },
    },
  };

  // Variante para el párrafo (tercero)
  const paragraphVariants: Variants = {
    hidden: { 
      opacity: 1, // Completamente visible desde el inicio
      y: 0 // Sin movimiento para evitar problemas de renderizado en mobile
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

  // Variante para el botón (último)
  const buttonVariants: Variants = {
    hidden: { 
      opacity: 1, // Completamente visible desde el inicio
      y: 0, // Sin movimiento para evitar problemas de renderizado en mobile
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

  // Mantener itemVariants para compatibilidad (no se usa en el nuevo orden)
  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: "easeOut" },
    },
  };

  // Phone content sequence
  // Simulates scrolling: Feed -> Buy -> Points Update -> Redeem -> Balance Drop -> Loop
  const listVariants: Variants = {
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

  return {
    shouldAnimate,
    containerVariants,
    itemVariants,
    badgeVariants,
    h1Variants,
    paragraphVariants,
    buttonVariants,
    listVariants,
  };
};

