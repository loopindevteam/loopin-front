'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { authPrimary } from '@/components/ui/buttons/buttonPresets';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AUTH_BRAND_COPY } from '@/components/auth/authBrandCopy';
import VerifyEmailContent from './VerifyEmailContent';
import ResetPasswordContent from './ResetPasswordContent';

export default function AuthContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const mode = searchParams.get('mode');
    const oobCode = searchParams.get('oobCode');

    if (mode === 'verifyEmail') {
        return (
            <AuthLayout
                mobileTitle="Verificación de email"
                mobileSubtitle="Estamos confirmando tu correo"
                desktopTitle="Verificación de email"
                desktopSubtitle="Estamos confirmando tu correo"
                brandEyebrow={AUTH_BRAND_COPY.verifyEmail.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.verifyEmail.headline]}
            >
                <VerifyEmailContent
                    oobCode={oobCode}
                    continueUrl={searchParams.get('continueUrl')}
                />
            </AuthLayout>
        );
    }

    if (mode === 'resetPassword') {
        return (
            <AuthLayout
                mobileTitle="Restablecer contraseña"
                mobileSubtitle="Creá una nueva contraseña para tu cuenta"
                desktopTitle="Restablecer contraseña"
                desktopSubtitle="Creá una nueva contraseña para tu cuenta"
                brandEyebrow={AUTH_BRAND_COPY.resetPassword.eyebrow}
                brandHeadline={[...AUTH_BRAND_COPY.resetPassword.headline]}
            >
                <ResetPasswordContent oobCode={oobCode} />
            </AuthLayout>
        );
    }

    return (
        <AuthLayout
            mobileTitle="Autenticación"
            mobileSubtitle="No hay ninguna acción pendiente"
            desktopTitle="Autenticación"
            desktopSubtitle="No hay ninguna acción pendiente"
            brandEyebrow={AUTH_BRAND_COPY.login.eyebrow}
            brandHeadline={[...AUTH_BRAND_COPY.login.headline]}
        >
            <div className="space-y-6 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--lp-color-warning-surface)] border border-[var(--lp-color-warning-border)]">
                    <AlertCircle className="h-7 w-7 text-[var(--lp-color-warning)]" />
                </div>
                <p className="text-sm text-[var(--gray-600)] sm:text-base">
                    No hay ninguna acción de autenticación para procesar.
                </p>
                <Button
                    onClick={() => router.push('/login')}
                    {...authPrimary}
                >
                    Ir al login
                </Button>
            </div>
        </AuthLayout>
    );
}
