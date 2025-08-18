import React from "react";
import { ArrowLeft, Star, Heart, User } from "lucide-react";

interface RegisterLayoutProps {
    children: React.ReactNode;
    sidebarContent?: React.ReactNode;
    onGoToLogin?: () => void;
    onGoToHome?: () => void;
}

export function RegisterLayout({
    children,
    sidebarContent,
    onGoToLogin,
    onGoToHome
}: RegisterLayoutProps) {
    return (
        <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white relative flex items-center justify-center p-4 sm:p-6">
            <style jsx>{`
                :root {
                    --violet: #8b5cf6;
                    --violet-50: #f3f0ff;
                    --violet-200: #c4b5fd;
                    --rose: #f43f5e;
                    --white: #ffffff;
                    --black: #1f2937;
                    --gray: #9ca3af;
                }
            `}</style>

            {/* Elementos decorativos */}
            <div className="absolute top-20 left-10 w-20 h-20 bg-[var(--rose)]/20 rounded-full animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-32 h-32 bg-[var(--violet)]/20 rounded-full animate-pulse delay-1000"></div>

            <div className="flex justify-center px-4 sm:px-6 lg:px-6 w-full">
                <div className="w-full max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden grid lg:grid-cols-2 relative z-10 max-h-[90vh]">
                    {/* Panel izquierdo - Información */}
                    <div className="hidden lg:block">
                        <div className="bg-gradient-to-br from-[var(--violet)] to-[var(--rose)] p-6 text-white min-h-full flex flex-col justify-center">
                            <div className="py-4">
                                {sidebarContent || <DefaultSidebarContent />}
                            </div>
                        </div>
                    </div>

                    {/* Panel derecho - Contenido */}
                    <div className="flex items-center justify-center py-8 px-6 sm:py-10 sm:px-8 overflow-y-auto">
                        <div className="w-full max-w-md py-2">
                            {children}

                            {/* Enlaces de navegación */}
                            <div className="mt-6 text-center space-y-2">
                                <p className="text-gray-600 text-sm">
                                    ¿Ya tenés cuenta?
                                    <button
                                        onClick={onGoToLogin}
                                        className="ml-2 text-[var(--violet)] hover:text-[var(--violet-200)] font-semibold transition-colors"
                                    >
                                        Iniciá sesión
                                    </button>
                                </p>
                                <button
                                    onClick={onGoToHome}
                                    className="inline-flex items-center text-gray-500 hover:text-[var(--violet)] transition-colors text-sm"
                                >
                                    <ArrowLeft size={14} className="mr-1" />
                                    Volver al inicio
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function DefaultSidebarContent() {
    return (
        <div className="relative z-10">
            {/* Elementos decorativos de fondo */}
            <div className="absolute top-10 right-10 w-24 h-24 bg-white/10 rounded-full animate-bounce"></div>
            <div className="absolute bottom-20 left-8 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-500"></div>
            <div className="absolute top-1/2 left-4 w-8 h-8 bg-white/20 rounded-full animate-ping delay-1000"></div>

            {/* Contenido principal */}
            <div className="relative z-10">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold mb-4 leading-tight">
                        ¡Unite a Loopin!
                    </h1>
                    <p className="text-xl opacity-90 leading-relaxed">
                        Registrate y empezá a acumular puntos desde tu primera compra en restaurantes adheridos.
                    </p>
                </div>

                <div className="space-y-6">
                    <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm animate-pulse">
                            <Star className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold mb-1">Acumulá puntos</h3>
                            <p className="text-base opacity-80 leading-relaxed">
                                En cada compra que realices ganás puntos que podés canjear por increíbles beneficios
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm animate-pulse delay-300">
                            <Heart className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold mb-1">Canjeá beneficios</h3>
                            <p className="text-base opacity-80 leading-relaxed">
                                Obtené descuentos exclusivos, productos gratis y experiencias únicas
                            </p>
                        </div>
                    </div>
                </div>

                {/* Call to action visual */}
                <div className="mt-8 p-6 bg-white/10 rounded-2xl backdrop-blur-sm border border-white/20">
                    <div className="text-center">
                        <h4 className="text-lg font-semibold mb-2">¿Listo para comenzar?</h4>
                        <p className="text-sm opacity-90">
                            Tu primera recompensa te está esperando
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}