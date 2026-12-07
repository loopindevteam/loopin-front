"use client";

import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { EncargadoRegisterStep1FormView } from './EncargadoRegisterStep1FormView';
import { RegisterStep1VerificationView } from '@/app/(login)/register/step1/views/RegisterStep1VerificationView';
import { useRegisterStep1Form } from '@/hooks/register/step1/useRegisterStep1Form';
import { useRegisterStep1Submit } from '@/hooks/register/step1/useRegisterStep1Submit';
import { usePasswordVisibility } from '@/hooks/register/step1/usePasswordVisibility';
import { useEmailResendCooldown } from '@/hooks/register/step1/useEmailResendCooldown';
import { useEncargadoRegisterEmailVerification } from '@/hooks/register/encargado/useEncargadoRegisterEmailVerification';
import { useEncargadoRegisterNavigation } from '@/hooks/register/encargado/useEncargadoRegisterNavigation';
import {
    ENCARGADO_REGISTER_LOGIN_PATH,
    setEncargadoRegisterIntent,
} from '@/lib/auth/registerIntent';
import toast from 'react-hot-toast';
import { authErrorMessage } from '@/lib/auth/authErrorMessage';

export function EncargadoRegisterStep1Container() {
    const { goToLogin, goToHome } = useEncargadoRegisterNavigation();
    const [registeredUser, setRegisteredUser] = useState<User | null>(null);
    const [userEmail, setUserEmail] = useState('');
    const [showVerification, setShowVerification] = useState(false);

    const form = useRegisterStep1Form();
    const passwordVisibility = usePasswordVisibility();
    const { submit, isLoading: isSubmitting } = useRegisterStep1Submit({
        loginPath: ENCARGADO_REGISTER_LOGIN_PATH,
    });
    const emailCooldown = useEmailResendCooldown();
    const verification = useEncargadoRegisterEmailVerification(
        showVerification ? registeredUser : null,
        userEmail
    );

    useEffect(() => {
        setEncargadoRegisterIntent();
    }, []);

    const handleSubmit = form.handleSubmit(async (data) => {
        const result = await submit(data);
        if (result.type === 'success' || result.type === 'blocked') {
            setRegisteredUser(result.user);
            setUserEmail(result.email);
            setShowVerification(true);
        } else if (result.redirectToLogin) {
            goToLogin({ registerFlow: true });
        }
    });

    if (showVerification && registeredUser) {
        return (
            <RegisterStep1VerificationView
                email={userEmail}
                isCheckingVerification={verification.isCheckingVerification}
                canResendEmail={emailCooldown.canResendEmail}
                timeLeft={emailCooldown.timeLeft}
                onCheckVerification={verification.checkEmailVerification}
                onResendEmail={async () => {
                    const result = await verification.resendVerificationEmail(
                        emailCooldown.markEmailSent,
                        emailCooldown.forceCooldown
                    );
                    if (result.shouldForceCooldown) {
                        emailCooldown.forceCooldown(5 * 60 * 1000);
                    }
                }}
                // La cuenta recién creada sigue en el registro de negocio.
                onGoToLogin={() => goToLogin({ registerFlow: true })}
                onGoToHome={goToHome}
            />
        );
    }

    return (
        <EncargadoRegisterStep1FormView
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
            onSubmit={() => {
                void handleSubmit().catch((error: unknown) => {
                    toast.error(authErrorMessage(error, 'createAccount'), { duration: 6000 });
                });
            }}
            onGoToLogin={goToLogin}
            onGoToHome={goToHome}
        />
    );
}
