import { useState, useEffect, useCallback } from "react";

interface UseAnimatedLogoOptions {
    /**
     * Delay en milisegundos antes de iniciar la animación del logo
     * @default 0
     */
    animationDelay?: number;
    /**
     * Delay en milisegundos antes de renderizar el logo (útil para LoadingScreen)
     * @default 0
     */
    renderDelay?: number;
    /**
     * Callback que se ejecuta cuando la animación del logo se completa
     */
    onAnimationComplete?: () => void;
}

interface UseAnimatedLogoReturn {
    /**
     * Indica si el logo debe animarse (útil para Navbar)
     */
    shouldAnimate: boolean;
    /**
     * Indica si el logo debe renderizarse (útil para LoadingScreen)
     */
    shouldRender: boolean;
    /**
     * Indica si la navegación debe mostrarse (se activa cuando la animación se completa)
     */
    showNav: boolean;
    /**
     * Función callback para pasar al componente AnimatedLogo
     */
    handleAnimationComplete: () => void;
}

/**
 * Hook reutilizable para manejar la lógica de animación del logo
 * 
 * @example
 * // Para Navbar (con delay)
 * const { shouldAnimate, showNav, handleAnimationComplete } = useAnimatedLogo({
 *   animationDelay: 2600
 * });
 * 
 * @example
 * // Para LoadingScreen (con render delay)
 * const { shouldRender, handleAnimationComplete } = useAnimatedLogo({
 *   renderDelay: 100,
 *   onAnimationComplete: () => console.log('Logo completado')
 * });
 */
export const useAnimatedLogo = ({
    animationDelay = 0,
    renderDelay = 0,
    onAnimationComplete
}: UseAnimatedLogoOptions = {}): UseAnimatedLogoReturn => {
    const [shouldAnimate, setShouldAnimate] = useState(false);
    const [shouldRender, setShouldRender] = useState(renderDelay === 0);
    const [showNav, setShowNav] = useState(false);

    // Maneja el delay de animación
    useEffect(() => {
        if (animationDelay > 0) {
            const timer = setTimeout(() => {
                setShouldAnimate(true);
            }, animationDelay);

            return () => clearTimeout(timer);
        } else {
            setShouldAnimate(true);
        }
    }, [animationDelay]);

    // Maneja el delay de renderizado
    useEffect(() => {
        if (renderDelay > 0) {
            const timer = setTimeout(() => {
                setShouldRender(true);
            }, renderDelay);

            return () => clearTimeout(timer);
        }
    }, [renderDelay]);

    // Callback que se ejecuta cuando la animación se completa
    const handleAnimationComplete = useCallback(() => {
        setShowNav(true);
        if (onAnimationComplete) {
            onAnimationComplete();
        }
    }, [onAnimationComplete]);

    return {
        shouldAnimate,
        shouldRender,
        showNav,
        handleAnimationComplete
    };
};

