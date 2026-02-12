import { useState, useEffect } from "react";

const RESEND_COOLDOWN = 60000; // 60 segundos

export function useEmailResendCooldown() {
    const [lastEmailSent, setLastEmailSent] = useState<number>(0);
    const [canResendEmail, setCanResendEmail] = useState(true);

    useEffect(() => {
        if (lastEmailSent > 0) {
            const timer = setTimeout(() => {
                setCanResendEmail(true);
            }, RESEND_COOLDOWN);

            return () => clearTimeout(timer);
        }
    }, [lastEmailSent]);

    const timeLeft = canResendEmail 
        ? 0 
        : Math.ceil((RESEND_COOLDOWN - (Date.now() - lastEmailSent)) / 1000);

    const markEmailSent = () => {
        setLastEmailSent(Date.now());
        setCanResendEmail(false);
    };

    const forceCooldown = (duration: number = 5 * 60 * 1000) => {
        setLastEmailSent(Date.now());
        setCanResendEmail(false);
        setTimeout(() => setCanResendEmail(true), duration);
    };

    return {
        canResendEmail,
        timeLeft,
        markEmailSent,
        forceCooldown,
    };
}

