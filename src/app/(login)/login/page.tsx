"use client";
import { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Star, Heart, AlertCircle, RefreshCw } from "lucide-react";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import GmailIcon from "@/components/icons/Gmail";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import Image from "next/image";
import Link from "next/link";
import { logger } from "@/utils/logger";
import { signOut } from "firebase/auth";
import { auth } from "@/auth/firebase";

export default function LoginPage() {
    const router = useRouter();
    const {
        isLoading: authLoading,
        isAuthenticated,
        needsOnboarding,
        emailNotVerified,
        userRole,
        hasLoadedFromStorage,
        login,
        loginWithGoogle,
        resendVerificationEmail,
        isLogginIn,
        isLoggingInWithGoogle,
    } = useAuth();

    // Estados locales
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({ email: "", password: "" });
    const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    // 🔥 USAR useRef PARA EVITAR RE-RENDERS
    const hasRedirectedRef = useRef(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // ============================================================================
    // MANEJO DE REDIRECCIONES OPTIMIZADO
    // ============================================================================
    useEffect(() => {
        // Limpiar timeout previo
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // No proceder hasta cargar desde storage
        if (!hasLoadedFromStorage || authLoading) {
            return;
        }

        // Prevenir múltiples redirecciones usando ref
        if (hasRedirectedRef.current) {
            return;
        }

        logger.log("🔍 LoginPage - Estado actual:", {
            isAuthenticated,
            needsOnboarding,
            emailNotVerified,
            userRole,
        });

        // Si email no verificado, mostrar modal (no redirigir)
        if (emailNotVerified) {
            logger.log("🔒 Email no verificado - mostrar modal");
            return;
        }

        // Si necesita onboarding, redirigir UNA SOLA VEZ
        if (needsOnboarding) {
            logger.log("🔄 Redirigiendo a onboarding");
            hasRedirectedRef.current = true;

            timeoutRef.current = setTimeout(() => {
                router.push("/onboarding");
            }, 100); // Reducir delay
            return;
        }

        // Si está completamente autenticado, redirigir según rol UNA SOLA VEZ
        if (isAuthenticated && userRole) {
            logger.log("✅ Usuario autenticado - redirigiendo");
            hasRedirectedRef.current = true;

            const targetPath = userRole === 'cliente' ? '/home' : '/res/dashboard';
            logger.log(`🎯 Redirigiendo a: ${targetPath}`);

            timeoutRef.current = setTimeout(() => {
                router.push(targetPath);
            }, 100); // Reducir delay
            return;
        }

        // Cleanup function
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [
        hasLoadedFromStorage,
        authLoading,
        isAuthenticated,
        needsOnboarding,
        emailNotVerified,
        userRole,
        router
    ]);

    // Reset redirection flag solo cuando cambia el estado de autenticación completamente
    useEffect(() => {
        // Solo resetear si el usuario cambió (logout/login diferente)
        if (!isAuthenticated && !needsOnboarding && !emailNotVerified) {
            hasRedirectedRef.current = false;
        }
    }, [isAuthenticated, needsOnboarding, emailNotVerified]);

    // Cleanup al desmontar
    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    // ============================================================================
    // HANDLERS
    // ============================================================================
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async () => {
        // Validaciones básicas
        if (!formData.email || !formData.password) {
            toast.error("Completá todos los campos");
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            toast.error("Ingresá un email válido");
            return;
        }

        const toastId = toast.loading("Iniciando sesión...");

        try {
            await login(formData.email, formData.password);
            toast.success("Sesión iniciada correctamente", { id: toastId });
        } catch (error: any) {
            logger.error("❌ Error en login:", error);

            let errorMessage = "Error al iniciar sesión";

            if (error.message && error.message.includes('EMAIL_NOT_VERIFIED')) {
                errorMessage = "Tu email no está verificado. Revisá tu bandeja de entrada y hacé clic en el enlace de verificación.";
                toast.error(errorMessage, { id: toastId, duration: 6000 });
                return;
            }

            if (error.code) {
                switch (error.code) {
                    case 'auth/user-not-found':
                        errorMessage = "No existe una cuenta con este email";
                        break;
                    case 'auth/wrong-password':
                    case 'auth/invalid-credential':
                        errorMessage = "Contraseña incorrecta";
                        break;
                    case 'auth/invalid-email':
                        errorMessage = "Email inválido";
                        break;
                    case 'auth/user-disabled':
                        errorMessage = "Esta cuenta ha sido deshabilitada";
                        break;
                    case 'auth/too-many-requests':
                        errorMessage = "Demasiados intentos. Intentá más tarde";
                        break;
                    case 'auth/internal-error':
                        if (error.message && error.message.includes('EMAIL_NOT_VERIFIED')) {
                            errorMessage = "Tu email no está verificado. Revisá tu bandeja de entrada.";
                        } else {
                            errorMessage = "Error interno del servidor. Intentá más tarde.";
                        }
                        break;
                    default:
                        errorMessage = "Error de autenticación";
                }
            }

            toast.error(errorMessage, { id: toastId });
        }
    };

    const handleGoogleLogin = async () => {
        const toastId = toast.loading("Iniciando sesión con Google...");

        try {
            await loginWithGoogle();
            toast.success("Sesión iniciada con Google", { id: toastId });
        } catch (error: any) {
            logger.error("❌ Error en Google login:", error);

            let errorMessage = "Error con Google login";

            if (error.code) {
                switch (error.code) {
                    case 'auth/popup-closed-by-user':
                        errorMessage = "Login cancelado";
                        break;
                    case 'auth/popup-blocked':
                        errorMessage = "Popup bloqueado. Permitir popups para este sitio";
                        break;
                    case 'auth/network-request-failed':
                        errorMessage = "Error de conexión";
                        break;
                    default:
                        errorMessage = "Error con Google login";
                }
            }

            toast.error(errorMessage, { id: toastId });
        }
    };

    // ============================================================================
    // RENDERS CONDICIONALES OPTIMIZADOS
    // ============================================================================

    // Loading inicial
    if (!hasLoadedFromStorage || authLoading) {
        return (
            <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">
                <div className="text-center">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                    <p className="mt-4 text-[var(--violet)] font-semibold">Cargando...</p>
                </div>
            </div>
        );
    }

    // ============================================================================
    // RENDER PRINCIPAL
    // ============================================================================
    return (
        <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-4">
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

            <div className="w-full max-w-4xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden grid lg:grid-cols-2 z-10 relative max-h-[90vh]">
                {/* Modal de email no verificado */}
                {emailNotVerified && (
                    <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-auto shadow-xl">
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                                    <AlertCircle className="w-8 h-8 text-red-600" />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-red-600 mb-2">
                                        Email no verificado
                                    </h3>
                                    <p className="text-gray-600 text-sm">
                                        Necesitas verificar tu email antes de poder iniciar sesión.
                                    </p>
                                </div>
                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                    <p className="text-xs text-yellow-700">
                                        1. Revisá tu bandeja de entrada (y spam)<br />
                                        2. Hacé clic en el enlace de verificación<br />
                                        3. Volvé acá e iniciá sesión nuevamente
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <Button
                                        onClick={resendVerificationEmail}
                                        variant="primary"
                                        fullWidth
                                        size="sm"
                                        rounded="full"
                                        className="flex items-center justify-center"
                                    >
                                        <RefreshCw size={14} className="mr-2" />
                                        Reenviar email
                                    </Button>

                                    <Button
                                        onClick={async () => {
                                            await signOut(auth);
                                            window.location.reload();
                                        }}
                                        variant="outline"
                                        fullWidth
                                        size="sm"
                                        rounded="full"
                                    >
                                        Cerrar y limpiar
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Panel izquierdo - Información */}
                <div className="hidden lg:block">
                    <div className="bg-gradient-to-br from-[var(--violet)] to-[var(--rose)] p-8 text-white h-full flex flex-col justify-center relative overflow-hidden">
                        {/* Elementos decorativos de fondo */}
                        <div className="absolute top-10 right-10 w-24 h-24 bg-white/10 rounded-full animate-bounce"></div>
                        <div className="absolute bottom-20 left-8 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-500"></div>
                        <div className="absolute top-1/2 left-4 w-8 h-8 bg-white/20 rounded-full animate-ping delay-1000"></div>

                        {/* Contenido principal */}
                        <div className="relative z-10">
                            <div className="mb-8">
                                <h1 className="text-3xl font-bold mb-4 leading-tight">
                                    ¡Bienvenido de vuelta!
                                </h1>
                                <p className="text-xl opacity-90 leading-relaxed">
                                    Seguí acumulando puntos y disfrutando de los mejores beneficios gastronómicos.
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
                                        Tu próxima recompensa te está esperando
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel derecho - Formulario */}
                <div className="flex items-center p-5">
                    <div className="w-full max-w-md mx-auto py-10">
                        {/* Header */}
                        <div className="text-center mb-2">
                            <div className="flex items-center justify-center mb-2">
                                <Image
                                    src="/logos/logo.svg"
                                    alt="Logo Loopin"
                                    className="h-8 w-auto text-[var(--violet)]"
                                    width={120}
                                    height={40}
                                />
                            </div>
                            <h2 className="text-xl font-semibold text-[var(--violet)] mb-2">
                                Iniciá sesión
                            </h2>
                        </div>

                        {/* Formulario */}
                        <div className="space-y-2">
                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Email
                                </label>
                                <Input
                                    name="email"
                                    type="email"
                                    placeholder="tu@email.com"
                                    icon={<Mail />}
                                    value={formData.email}
                                    onChange={handleInputChange}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-[var(--violet)] mb-2">
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <Input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        icon={<Lock />}
                                        value={formData.password}
                                        onChange={handleInputChange}
                                    />
                                    <button
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[var(--violet)] hover:text-[var(--violet-200)]"
                                    >
                                        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                    </button>
                                </div>
                            </div>

                            <div className="text-right">
                                <Link
                                    className="text-[var(--violet)] hover:text-[var(--violet-200)] text-sm font-semibold transition-colors"
                                    href="/forgot-password"
                                >
                                    ¿Olvidaste tu contraseña?
                                </Link>
                            </div>

                            <Button
                                onClick={handleSubmit}
                                variant="primary"
                                fullWidth
                                size="md"
                                rounded="full"
                                disabled={isLogginIn || !formData.email || !formData.password}
                                className="shadow-lg"
                            >
                                {isLogginIn ? (
                                    <div className="flex items-center justify-center space-x-2">
                                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span>Iniciando...</span>
                                    </div>
                                ) : (
                                    "Iniciar sesión"
                                )}
                            </Button>
                        </div>

                        {/* Divisor */}
                        <div className="my-4">
                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300"></div>
                                </div>
                                <div className="relative flex justify-center text-sm">
                                    <span className="px-2 bg-white text-gray-500">O continuá con</span>
                                </div>
                            </div>
                        </div>

                        {/* Login social */}
                        <div className="grid grid-cols-1 gap-3">
                            <Button
                                onClick={handleGoogleLogin}
                                variant="outline"
                                className="p-3 text-sm flex items-center justify-center space-x-2 hover:text-white transition-colors font-medium"
                                rounded="lg"
                                disabled={isLoggingInWithGoogle}
                                fullWidth
                            >
                                {isLoggingInWithGoogle ? (
                                    <div className="flex items-center space-x-2">
                                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                                        <span>Conectando...</span>
                                    </div>
                                ) : (
                                    <>
                                        <GmailIcon className="mr-2" />
                                        Continuar con Google
                                    </>
                                )}
                            </Button>
                        </div>

                        {/* Links */}
                        <div className="mt-4 text-center space-y-3">
                            <p className="text-gray-600 text-sm">
                                ¿No tenés cuenta?
                                <button
                                    className="ml-2 text-[var(--violet)] hover:text-[var(--violet-200)] font-semibold transition-colors"
                                    onClick={() => router.push("/register")}
                                >
                                    Registrate acá
                                </button>
                            </p>
                            <button
                                className="inline-flex items-center text-gray-500 hover:text-[var(--violet)] transition-colors text-sm"
                                onClick={() => router.push("/")}
                            >
                                <ArrowLeft size={16} className="mr-1" />
                                Volver al inicio
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}