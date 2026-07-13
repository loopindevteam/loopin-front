"use client";
import { User } from "firebase/auth";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { RegisterStep1FormView } from "./views/RegisterStep1FormView";
import { RegisterStep1VerificationView } from "./views/RegisterStep1VerificationView";
import { useRegisterStep1AuthGuard } from "@/hooks/register/step1/useRegisterStep1AuthGuard";
import { useRegisterStep1Form } from "@/hooks/register/step1/useRegisterStep1Form";
import { useRegisterStep1Submit } from "@/hooks/register/step1/useRegisterStep1Submit";
import { useRegisterEmailVerification } from "@/hooks/register/step1/useRegisterEmailVerification";
import { useEmailResendCooldown } from "@/hooks/register/step1/useEmailResendCooldown";
import { usePasswordVisibility } from "@/hooks/register/step1/usePasswordVisibility";
import { useRegisterNavigation } from "@/hooks/useRegisterNavigation";
import toast from "react-hot-toast";
import { useState, useEffect } from "react";
import { setClienteRegisterTrack } from "@/lib/auth/registerIntent";

export function RegisterStep1Container() {
    const { goToLogin, goToHome } = useRegisterNavigation();

    useEffect(() => {
        setClienteRegisterTrack();
    }, []);
    const authGuard = useRegisterStep1AuthGuard();

    const [registeredUser, setRegisteredUser] = useState<User | null>(null);
    const [userEmail, setUserEmail] = useState("");
    const [showVerification, setShowVerification] = useState(false);

    const form = useRegisterStep1Form();
    const passwordVisibility = usePasswordVisibility();
    const { submit, isLoading: isSubmitting } = useRegisterStep1Submit();
    const emailCooldown = useEmailResendCooldown();

    const verificationUser =
        showVerification && registeredUser
            ? registeredUser
            : authGuard.type === "ready" && authGuard.showVerification
              ? authGuard.user
              : null;

    const verificationEmail =
        showVerification && userEmail
            ? userEmail
            : authGuard.type === "ready" && authGuard.showVerification
              ? authGuard.email
              : "";

    const verification = useRegisterEmailVerification(verificationUser, verificationEmail);

    if (authGuard.type === "loading") {
        return (
            <div className="h-screen flex items-center justify-center">
                <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
            </div>
        );
    }

    const handleSubmit = async () => {
        const result = await submit(form.getValues());

        if (result.type === "success" || result.type === "blocked") {
            setRegisteredUser(result.user);
            setUserEmail(result.email);
            setShowVerification(true);
        }
    };

    const handleCheckVerification = async () => {
        await verification.checkEmailVerification();
    };

    const handleResendEmail = async () => {
        if (!emailCooldown.canResendEmail) {
            toast.error(`Esperá ${emailCooldown.timeLeft} segundos antes de reenviar el email`);
            return;
        }

        await verification.resendVerificationEmail(
            () => emailCooldown.markEmailSent(),
            (duration) => emailCooldown.forceCooldown(duration)
        );
    };

    if (verificationUser) {
        return (
            <RegisterStep1VerificationView
                email={verificationEmail}
                isCheckingVerification={verification.isCheckingVerification}
                canResendEmail={emailCooldown.canResendEmail}
                timeLeft={emailCooldown.timeLeft}
                onCheckVerification={handleCheckVerification}
                onResendEmail={handleResendEmail}
                onGoToLogin={goToLogin}
                onGoToHome={goToHome}
            />
        );
    }

    return (
        <RegisterStep1FormView
            register={form.register}
            watch={form.watch}
            errors={form.errors}
            formUi={{
                loading: isSubmitting,
                valid: form.isValid,
                passwordVisible: passwordVisibility.showPassword,
                confirmPasswordVisible: passwordVisibility.showConfirmPassword,
            }}
            onTogglePassword={passwordVisibility.togglePassword}
            onToggleConfirmPassword={passwordVisibility.toggleConfirmPassword}
            onSubmit={form.handleSubmit(handleSubmit)}
            onGoToLogin={goToLogin}
            onGoToHome={goToHome}
        />
    );
}
