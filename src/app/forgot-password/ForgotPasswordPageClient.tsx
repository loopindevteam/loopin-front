"use client";

import { Mail, CheckCircle, RefreshCw, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Button from "@/components/ui/buttons/Button";
import Input from "@/components/ui/inputs/Input";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { auth } from "@/auth/firebase";
import { sendPasswordResetEmail } from "firebase/auth";
import { FirebaseError } from "firebase/app";
import toast from "react-hot-toast";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AUTH_BRAND_COPY } from "@/components/auth/authBrandCopy";

const forgotPasswordSchema = z.object({
    email: z.string().email("Ingresá un email válido"),
});

type ForgotPasswordData = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPasswordPageClient() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);
    const [userEmail, setUserEmail] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isValid },
    } = useForm<ForgotPasswordData>({
        resolver: zodResolver(forgotPasswordSchema),
        mode: "onChange"
    });

    const onSubmit = async (formData: ForgotPasswordData) => {
        setIsLoading(true);
        const toastId = toast.loading("Enviando enlace de recuperación...");

        try {
            await sendPasswordResetEmail(auth, formData.email, {
                url: `${window.location.origin}/login`,
                handleCodeInApp: false
            });

            setUserEmail(formData.email);
            setShowSuccess(true);

            toast.success("Enlace de recuperación enviado", { id: toastId });

        } catch (error: unknown) {
            const code = error instanceof FirebaseError ? error.code : undefined;

            // "No existe una cuenta con este email" revela si un email está
            // registrado en Loopin (enumeración de cuentas). Mobile ya
            // resuelve esto mostrando el mismo mensaje de éxito exista o no
            // la cuenta (mapPasswordResetError) — acá se alinea a lo mismo
            // en vez de mantener un criterio de seguridad distinto por
            // plataforma.
            if (code === 'auth/user-not-found') {
                setUserEmail(formData.email);
                setShowSuccess(true);
                toast.success("Si el email existe en Loopin, vas a recibir instrucciones para recuperar la cuenta.", { id: toastId, duration: 5000 });
                return;
            }

            switch (code) {
                case 'auth/invalid-email':
                    toast.error("El formato del email no es válido", { id: toastId });
                    break;
                case 'auth/too-many-requests':
                    toast.error("Demasiadas solicitudes. Intentá más tarde", { id: toastId });
                    break;
                case 'auth/network-request-failed':
                    toast.error("Error de conexión", { id: toastId });
                    break;
                default:
                    toast.error("Error al enviar el enlace", { id: toastId });
            }
        } finally {
            setIsLoading(false);
        }
    };

    const resendResetEmail = async () => {
        if (!userEmail) return;

        const toastId = toast.loading("Reenviando enlace...");

        try {
            await sendPasswordResetEmail(auth, userEmail, {
                url: `${window.location.origin}/login`,
                handleCodeInApp: false
            });
            toast.success("Enlace de recuperación reenviado", { id: toastId });
        } catch (_error) {
            toast.error("Error al reenviar el enlace", { id: toastId });
        }
    };

    const goToLogin = () => {
        router.push("/login");
    };

    const goToHome = () => {
        router.push("/");
    };

    const backToForm = () => {
        setShowSuccess(false);
        setUserEmail("");
    };

    // Vista de éxito
    if (showSuccess) {
        return (
            <AuthLayout
                mobileTitle="Email enviado"
                desktopTitle="Email enviado"
                brandEyebrow={AUTH_BRAND_COPY.forgotPassword.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.forgotPassword.headline]}
                onBackToHome={goToHome}
            >
                <div className="text-center space-y-4">
                    <div className="w-16 h-16 bg-[var(--violet-50)] rounded-full flex items-center justify-center mx-auto">
                        <CheckCircle className="w-8 h-8 text-[var(--violet)]" />
                    </div>

                    <div>
                        <p className="text-[var(--gray-600)] mb-2">
                            Te enviamos un enlace para restablecer tu contraseña a:
                        </p>
                        <p className="font-semibold text-[var(--violet)]">
                            {userEmail}
                        </p>
                    </div>

                    <div className="bg-[var(--violet-50)] border border-[var(--violet-200)] rounded-lg p-4 text-left">
                        <p className="text-sm text-[var(--violet)] font-medium">
                            1. Revisá tu bandeja de entrada (y spam)
                            <br />
                            2. Hacé clic en el enlace de recuperación
                            <br />
                            3. Seguí las instrucciones para crear una nueva contraseña
                        </p>
                    </div>

                    <div className="flex flex-col gap-2">
                        <Button
                            onClick={resendResetEmail}
                            variant="primary"
                            fullWidth
                            size="md"
                            rounded="full"
                        >
                            <RefreshCw size={16} />
                            Reenviar enlace
                        </Button>

                        <Button
                            onClick={goToLogin}
                            variant="secondary"
                            fullWidth
                            size="md"
                            rounded="full"
                        >
                            Ir al login
                        </Button>
                    </div>

                    <div className="text-center text-sm text-[var(--gray-500)]">
                        <p>¿Problemas para recuperar tu contraseña?</p>
                        <button
                            type="button"
                            onClick={backToForm}
                            className="text-[var(--violet)] hover:text-[var(--violet-200)] font-semibold transition-colors"
                        >
                            Intentar con otro email
                        </button>
                    </div>
                </div>
            </AuthLayout>
        );
    }

    // Vista del formulario
    return (
        <AuthLayout
            mobileTitle="Recuperar contraseña"
            mobileSubtitle="Ingresá tu email y te enviaremos un enlace para restablecer tu contraseña"
            desktopTitle="Recuperar contraseña"
            desktopSubtitle="Ingresá tu email y te enviaremos un enlace para restablecer tu contraseña"
            brandEyebrow={AUTH_BRAND_COPY.forgotPassword.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.forgotPassword.headline]}
            onBackToHome={goToHome}
        >
            <div className="space-y-4">
                <div>
                    <label htmlFor="forgot-email" className="block text-sm font-semibold text-[var(--violet)] mb-2">
                        Email
                    </label>
                    <Input
                        id="forgot-email"
                        {...register("email")}
                        type="email"
                        placeholder="tu@email.com"
                        icon={<Mail size={16} />}
                    />
                    {errors.email && (
                        <p className="text-[var(--error)] text-xs mt-1">{errors.email.message}</p>
                    )}
                </div>

                <Button
                    onClick={handleSubmit(onSubmit)}
                    variant="primary"
                    fullWidth
                    size="md"
                    rounded="full"
                    disabled={!isValid || isLoading}
                >
                    {isLoading ? (
                        <div className="flex items-center gap-2">
                            <SpinnerLoader color="text-white" size="h-4 w-4" />
                            <span>Enviando...</span>
                        </div>
                    ) : (
                        <>
                            <Mail size={16} />
                            <span>Enviar enlace de recuperación</span>
                        </>
                    )}
                </Button>

                <div className="bg-[var(--violet-50)] border border-[var(--violet-200)] rounded-lg p-4">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-[var(--violet)] mt-0.5 shrink-0" />
                        <div className="text-sm text-[var(--violet)]">
                            <p className="font-medium mb-1">¿Cómo funciona?</p>
                            <ul className="text-xs space-y-1">
                                <li>• Te enviaremos un email con un enlace seguro</li>
                                <li>• El enlace expira en 1 hora por seguridad</li>
                                <li>• Podrás crear una nueva contraseña</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <p className="text-[var(--gray-600)] text-sm text-center">
                    ¿Recordaste tu contraseña?
                    <button
                        type="button"
                        className="ml-2 text-[var(--violet)] hover:text-[var(--violet-200)] font-semibold transition-colors"
                        onClick={goToLogin}
                    >
                        Iniciá sesión
                    </button>
                </p>
            </div>
        </AuthLayout>
    );
}
