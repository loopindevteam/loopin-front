"use client";
import { useState, useEffect } from "react";
import { User } from "firebase/auth";
import toast from "react-hot-toast";
import { RegisterLayout } from "@/hooks/RegisterLayout";
import { useRegisterNavigation } from "@/hooks/useRegisterNavigation";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { RegisterStep1FormView } from "./views/RegisterStep1FormView";
import { RegisterStep1VerificationView } from "./views/RegisterStep1VerificationView";
import { useRegisterStep1AuthGuard } from "./hooks/useRegisterStep1AuthGuard";
import { useRegisterStep1Form } from "./hooks/useRegisterStep1Form";
import { useRegisterStep1Submit, SubmitResult } from "./hooks/useRegisterStep1Submit";
import { useEmailVerification } from "./hooks/useEmailVerification";
import { useEmailResendCooldown } from "./hooks/useEmailResendCooldown";
import { usePasswordVisibility } from "./hooks/usePasswordVisibility";

export function RegisterStep1Container() {
    const { goToLogin, goToHome } = useRegisterNavigation();
    
    // Auth Guard - maneja redirecciones y estado inicial
    const authGuard = useRegisterStep1AuthGuard();
    
    // Estados locales del container
    const [registeredUser, setRegisteredUser] = useState<User | null>(null);
    const [userEmail, setUserEmail] = useState("");
    const [showVerification, setShowVerification] = useState(false);

    // Hooks de formulario
    const form = useRegisterStep1Form();
    const passwordVisibility = usePasswordVisibility();
    const { submit, isLoading: isSubmitting } = useRegisterStep1Submit();

    // Hooks de verificación
    const emailCooldown = useEmailResendCooldown();
    const verification = useEmailVerification(registeredUser, userEmail);

    // Sincronizar estado del auth guard con el estado local
    useEffect(() => {
        if (authGuard.type === 'ready' && authGuard.showVerification) {
            setShowVerification(true);
            setRegisteredUser(authGuard.user);
            setUserEmail(authGuard.email);
        }
    }, [authGuard]);

    // Si está cargando el auth guard, mostrar spinner
    if (authGuard.type === 'loading') {
        return (
            <div className="h-screen flex items-center justify-center">
                <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
            </div>
        );
    }

    // Handler para submit del formulario
    const handleSubmit = async () => {
        const result = await submit(form.getValues());
        
        if (result.type === 'success' || result.type === 'blocked') {
            setRegisteredUser(result.user);
            setUserEmail(result.email);
            setShowVerification(true);
        }
        // Los errores ya se manejan dentro del hook submit
    };

    // Handler para verificación manual
    const handleCheckVerification = async () => {
        await verification.checkEmailVerification();
    };

    // Handler para reenvío de email
    const handleResendEmail = async () => {
        if (!emailCooldown.canResendEmail) {
            const timeLeft = emailCooldown.timeLeft;
            toast.error(`Esperá ${timeLeft} segundos antes de reenviar el email`);
            return;
        }

        await verification.resendVerificationEmail(
            () => emailCooldown.markEmailSent(),
            (duration) => emailCooldown.forceCooldown(duration)
        );
    };

    // Renderizar vista de verificación
    if (showVerification && registeredUser) {
        return (
            <RegisterLayout onGoToLogin={goToLogin} onGoToHome={goToHome}>
                <RegisterStep1VerificationView
                    email={userEmail}
                    isCheckingVerification={verification.isCheckingVerification}
                    canResendEmail={emailCooldown.canResendEmail}
                    timeLeft={emailCooldown.timeLeft}
                    onCheckVerification={handleCheckVerification}
                    onResendEmail={handleResendEmail}
                />
            </RegisterLayout>
        );
    }

    // Renderizar vista de formulario
    return (
        <RegisterStep1FormView
            register={form.register}
            watch={form.watch}
            errors={form.errors}
            isValid={form.isValid}
            isLoading={isSubmitting}
            showPassword={passwordVisibility.showPassword}
            showConfirmPassword={passwordVisibility.showConfirmPassword}
            onTogglePassword={passwordVisibility.togglePassword}
            onToggleConfirmPassword={passwordVisibility.toggleConfirmPassword}
            onSubmit={form.handleSubmit(handleSubmit)}
            onGoToLogin={goToLogin}
            onGoToHome={goToHome}
        />
    );
}

