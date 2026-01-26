"use client";

import AnimatedLogo from "../landing/AnimatedLogo";
import { useAnimatedLogo } from "@/hooks/useAnimatedLogo";

const LoadingScreen = () => {
    const { shouldRender, handleAnimationComplete } = useAnimatedLogo({
        renderDelay: 100, // Pequeño delay para asegurar que el DOM esté listo
        onAnimationComplete: () => {
            // La animación del logo se completó
            console.log("Animación del logo completada");
        }
    });

    return ( 
        <div className="fixed inset-0 w-full h-screen bg-white flex items-center justify-center z-[9999] overflow-hidden">
            <div className="w-full max-w-2xl px-12 sm:px-16 md:px-20">
                <div className="w-full overflow-visible">
                    {shouldRender ? (
                        <AnimatedLogo 
                            className="w-full h-auto"
                            onAnimationComplete={handleAnimationComplete} 
                        />
                    ) : (
                        <div className="w-full h-32 flex items-center justify-center">
                            <div className="w-8 h-8 border-4 border-[#7b61ff] border-t-transparent rounded-full animate-spin"></div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default LoadingScreen;