"use client";
import { useState, useEffect, useRef } from "react";
import { Eye, EyeOff, Mail, Lock, ArrowLeft, AlertCircle, RefreshCw } from "lucide-react";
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
    // const [isGoogleLoading, setIsGoogleLoading] = useState(false);

    // 🔥 USAR useRef PARA EVITAR RE-RENDERS
    const hasRedirectedRef = useRef(false);
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // ============================================================================
    // MANEJO DE REDIRECCIONES OPTIMIZADO
    // ============================================================================
    // En el useEffect de redirección del LoginPage.tsx

    useEffect(() => {
        // ✅ CAMBIO: Esperar a que cargue desde storage Y que termine el loading de auth
        if (!hasLoadedFromStorage || authLoading) {
            logger.log("⏳ Esperando carga completa...", { hasLoadedFromStorage, authLoading });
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

            // ✅ REDUCIR DELAY PARA REDIRECCIÓN MÁS RÁPIDA
            setTimeout(() => {
                router.push("/onboarding");
            }, 100);
            return;
        }

        // ✅ CAMBIO PRINCIPAL: Verificar autenticación completa
        if (isAuthenticated && userRole && !needsOnboarding && !emailNotVerified) {
            logger.log("✅ Usuario completamente autenticado - redirigiendo inmediatamente");
            hasRedirectedRef.current = true;

            const targetPath = userRole === 'cliente' ? '/home' : '/res/dashboard';
            logger.log(`🎯 Redirigiendo a: ${targetPath}`);

            // ✅ REDIRECCIÓN INMEDIATA
            setTimeout(() => {
                router.push(targetPath);
            }, 50); // Tiempo mínimo para evitar errores de navegación
            return;
        }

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
        const timeout = timeoutRef.current;
        return () => {
            if (timeout) {
                clearTimeout(timeout);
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
        } catch (error) {
            logger.error("❌ Error en login:", error);

            let errorMessage = "Error al iniciar sesión";

            const authError = error as { message?: string; code?: string };

            if (authError.message && authError.message.includes('EMAIL_NOT_VERIFIED')) {
                errorMessage = "Tu email no está verificado. Revisá tu bandeja de entrada y hacé clic en el enlace de verificación.";
                toast.error(errorMessage, { id: toastId, duration: 6000 });
                return;
            }

            if (authError.code) {
                switch (authError.code) {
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
                        if (authError.message && authError.message.includes('EMAIL_NOT_VERIFIED')) {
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
        } catch (error) {
            logger.error("❌ Error en Google login:", error);

            let errorMessage = "Error con Google login";

            const authError = error as { code?: string };

            if (authError.code) {
                switch (authError.code) {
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
                <div className="flex flex-col items-center gap-4">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                    <p className="text-[var(--violet)] font-semibold">Cargando...</p>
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

            {/* Contenedor principal centrado */}
            <div className="w-full max-w-sm mx-auto bg-white rounded-2xl shadow-xl z-10 relative">
                {/* Modal de email no verificado */}
                {emailNotVerified && (
                    <div className="absolute inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-auto shadow-xl">
                            <div className="flex flex-col items-center gap-4">
                                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                                    <AlertCircle className="w-8 h-8 text-red-600" />
                                </div>
                                <div className="text-center">
                                    <h3 className="text-xl font-bold text-red-600">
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
                                <div className="flex flex-col gap-2 w-full">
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

                {/* Formulario centrado */}
                <div className="p-6">
                    <div className="flex flex-col items-center gap-6">
                        {/* Header */}
                        <div className="flex flex-col items-center gap-3">
                            <div className="flex items-center justify-center">
                                <Image
                                    src="/logos/logo.svg"
                                    alt="Logo Loopin"
                                    className="h-6 w-auto"
                                    width={100}
                                    height={30}
                                />
                            </div>
                            <div className="text-center">
                                <h2 className="text-lg font-semibold text-[var(--black)]">
                                    ¡Bienvenido de vuelta!
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Te extrañamos! Por favor ingresá tus datos.
                                </p>
                            </div>
                        </div>

                        {/* Formulario */}
                        <form 
                            className="w-full flex flex-col gap-4"
                            onSubmit={(e) => {
                                e.preventDefault();
                                handleSubmit();
                            }}
                        >
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Email
                                </label>
                                <Input
                                    name="email"
                                    type="email"
                                    placeholder="Ingresá tu email"
                                    icon={<Mail size={16} />}
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="h-10 text-sm"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-[var(--black)]">
                                    Contraseña
                                </label>
                                <div className="relative">
                                    <Input
                                        name="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Ingresá tu contraseña"
                                        icon={<Lock size={16} />}
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        className="h-10 text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[var(--violet)]"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                {/* <div className="flex items-center gap-2">
                                    <input type="checkbox" className="w-3 h-3" />
                                    <span className="text-xs text-gray-500">Recordarme</span>
                                </div> */}
                                <Link
                                    className="text-[var(--violet)] hover:text-[var(--violet-200)] text-xs font-medium transition-colors"
                                    href="/forgot-password"
                                >
                                    ¿Olvidaste tu contraseña?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                variant="primary"
                                fullWidth
                                size="sm"
                                rounded="lg"
                                disabled={isLogginIn || !formData.email || !formData.password}
                                className="h-10 shadow-sm"
                            >
                                {isLogginIn ? (
                                    <div className="flex items-center justify-center gap-2">
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        <span className="text-sm">Iniciando...</span>
                                    </div>
                                ) : (
                                    <span className="text-sm">Iniciar sesión</span>
                                )}
                            </Button>
                        </form>

                        {/* Elementos fuera del formulario */}
                        <div className="w-full flex flex-col gap-4">
                            {/* Divisor */}
                            <div className="relative my-2">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-200"></div>
                                </div>
                                <div className="relative flex justify-center text-xs">
                                    <span className="px-2 bg-white text-gray-400">O continuá con</span>
                                </div>
                            </div>

                            {/* Login social */}
                            <Button
                                onClick={handleGoogleLogin}
                                variant="outline"
                                className="h-10 text-xs flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors font-medium border-gray-200 hover:text-violet-300"
                                rounded="lg"
                                disabled={isLoggingInWithGoogle}
                                fullWidth
                            >
                                {isLoggingInWithGoogle ? (
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                                        <span>Conectando...</span>
                                    </div>
                                ) : (
                                    <>
                                        <GmailIcon className="w-4 h-4" />
                                        Continuar con Google
                                    </>
                                )}
                            </Button>

                            {/* Links */}
                            <div className="flex flex-col items-center gap-3">
                                <p className="text-xs text-gray-500">
                                    ¿No tenés cuenta?
                                    <button
                                        className="ml-1 text-[var(--violet)] hover:text-[var(--violet-200)] font-medium transition-colors"
                                        onClick={() => router.push("/register")}
                                    >
                                        Registrate
                                    </button>
                                </p>
                                <button
                                    className="inline-flex items-center text-gray-500 hover:text-[var(--violet)] transition-colors text-xs gap-1"
                                    onClick={() => router.push("/")}
                                >
                                    <ArrowLeft size={14} />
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