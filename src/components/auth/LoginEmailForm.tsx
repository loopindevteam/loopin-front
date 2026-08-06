"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { m } from "framer-motion";
import Button from "@/components/ui/buttons/Button";
import { authOutline } from "@/components/ui/buttons/buttonPresets";
import { EmailCredentialFields } from "@/components/auth/EmailCredentialFields";

const ACCORDION_EASE = [0.4, 0, 0.2, 1] as const;
const ACCORDION_DURATION = 0.35;

interface LoginEmailFormProps {
    email: string;
    onEmailChange: (value: string) => void;
    password: string;
    onPasswordChange: (value: string) => void;
    showPassword: boolean;
    onTogglePassword: () => void;
    onSubmit: () => void;
    submitLabel?: string;
    submitting: boolean;
    canSubmit: boolean;
    onForgotPassword?: () => void;
}

export function LoginEmailForm({
    email,
    onEmailChange,
    password,
    onPasswordChange,
    showPassword,
    onTogglePassword,
    onSubmit,
    submitLabel = "Iniciar sesión",
    submitting,
    canSubmit,
    onForgotPassword,
}: LoginEmailFormProps) {
    const [expanded, setExpanded] = useState(false);

    return (
        <m.div layout className="w-full">
            <m.div
                initial={false}
                animate={{
                    height: expanded ? 0 : "auto",
                    opacity: expanded ? 0 : 1,
                }}
                transition={{
                    height: { duration: ACCORDION_DURATION, ease: ACCORDION_EASE },
                    opacity: { duration: ACCORDION_DURATION * 0.6, ease: "easeOut" },
                }}
                className="overflow-hidden p-0.5 -m-0.5"
                style={{ transformOrigin: "top" }}
            >
                <Button
                    {...authOutline}
                    onClick={() => setExpanded(true)}
                    className={`${authOutline.className} !bg-transparent !border-[var(--violet)] !text-[var(--violet)] hover:!bg-[var(--violet)] hover:!text-white transition-colors gap-2`}
                    tabIndex={expanded ? -1 : 0}
                    aria-hidden={expanded}
                >
                    <Mail size={18} />
                    Continuar con Email
                </Button>
            </m.div>

            <m.div
                initial={false}
                animate={{ height: expanded ? "auto" : 0 }}
                transition={{ duration: ACCORDION_DURATION, ease: ACCORDION_EASE }}
                className="overflow-hidden p-0.5 -m-0.5"
                style={{ transformOrigin: "top" }}
            >
                <m.div
                    initial={false}
                    animate={{ opacity: expanded ? 1 : 0 }}
                    transition={{
                        duration: ACCORDION_DURATION * 0.6,
                        delay: expanded ? ACCORDION_DURATION * 0.15 : 0,
                        ease: "easeOut",
                    }}
                >
                    <EmailCredentialFields
                        email={email}
                        onEmailChange={onEmailChange}
                        password={password}
                        onPasswordChange={onPasswordChange}
                        visibility={{ password: showPassword }}
                        onTogglePassword={onTogglePassword}
                        showForgotPassword={Boolean(onForgotPassword)}
                        onForgotPassword={onForgotPassword}
                        submitLabel={submitLabel}
                        submitting={submitting}
                        canSubmit={canSubmit}
                        onSubmit={onSubmit}
                    />
                </m.div>
            </m.div>
        </m.div>
    );
}
