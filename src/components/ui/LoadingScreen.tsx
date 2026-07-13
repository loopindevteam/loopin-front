"use client";

import AnimatedLogo from "../landing/AnimatedLogo";
import { useAnimatedLogo } from "@/hooks/useAnimatedLogo";
import { logger } from "@/utils/logger";

const LoadingScreen = () => {
    const { shouldRender, handleAnimationComplete } = useAnimatedLogo({
        renderDelay: 100, // Pequeño delay para asegurar que el DOM esté listo
        onAnimationComplete: () => {
            // La animación del logo se completó
            logger.debug("Animación del logo completada", undefined, { category: "ui" });
        }
    });

    return ( 
        <div className="fixed inset-0 w-full h-screen bg-white flex items-center justify-center z-[9999] overflow-hidden">
            <div className="w-full max-w-xs sm:max-w-md md:max-w-lg px-12 sm:px-16 md:px-20">
                <div className="w-full overflow-visible">
                    {shouldRender && (
                        <AnimatedLogo 
                            className="w-full h-auto"
                            onAnimationComplete={handleAnimationComplete} 
                        />
                    )}
                </div>
            </div>
        </div>
    )
}

export default LoadingScreen;