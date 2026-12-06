'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { CreditCard } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import FormInput from '@/components/ui/inputs/FormInput';
import ModalShell from '@/components/modals/ModalShell';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { formatPlanPrice } from '@/lib/business/plan';
import { SUBSCRIPTION_CHECKOUT } from '@/lib/business/plan/subscriptionCopy';
import type { BillingPlan } from '@/types/domain/billing';
import { serverFieldMessage } from '@/lib/forms/applyServerErrors';
import { CHECKOUT_SERVER_FIELDS } from '@/hooks/business/usePlanSubscribeCheckout';

interface SubscribeCheckoutModalProps {
    plan: BillingPlan | null;
    defaultEmail?: string;
    isSubmitting?: boolean;
    onClose: () => void;
    onConfirm: (payerEmail: string) => Promise<void>;
}

export default function SubscribeCheckoutModal({
    plan,
    defaultEmail = '',
    isSubmitting = false,
    onClose,
    onConfirm,
}: SubscribeCheckoutModalProps) {
    const isOpen = plan != null;
    const { isMounted, isClosing, handleClose } = useAnimatedModal(
        isOpen,
        onClose
    );
    const [email, setEmail] = useState(defaultEmail);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setEmail(defaultEmail);
            setError(null);
        }
    }, [isOpen, defaultEmail, plan?.pla_codigo]);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        const trimmed = email.trim();
        if (!trimmed) {
            setError('Ingresá el email del pagador.');
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setError('Ingresá un email válido.');
            return;
        }

        setError(null);
        try {
            await onConfirm(trimmed);
        } catch (submitError) {
            // Si el back rechazó el email, va debajo del campo; si no, el hook
            // ya mostró el toast.
            const emailError = serverFieldMessage(submitError, CHECKOUT_SERVER_FIELDS);
            if (emailError) setError(emailError);
        }
    };

    if (!isOpen && !isMounted) return null;

    return (
        <ModalShell
            isMounted={isMounted}
            isClosing={isClosing}
            handleClose={handleClose}
            size="md"
            label="Suscribirse a un plan"
            closeOnEscape={!isSubmitting}
        >
            <form
                onSubmit={(event) => void handleSubmit(event)}
                className="flex flex-col gap-5"
            >
                <div className="text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--violet)]">
                        <CreditCard
                            className="h-6 w-6 text-[var(--white)]"
                            aria-hidden
                        />
                    </div>
                    <h2 className="text-lg font-bold text-[var(--lp-color-text)]">
                        {SUBSCRIPTION_CHECKOUT.title}
                    </h2>
                    {plan ? (
                        <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                            {plan.pla_nombre} · {formatPlanPrice(plan)}
                        </p>
                    ) : null}
                </div>

                <FormInput
                    name="payer_email"
                    type="email"
                    label={SUBSCRIPTION_CHECKOUT.payerEmailLabel}
                    helpText={SUBSCRIPTION_CHECKOUT.payerEmailHelp}
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={isSubmitting}
                    error={error ?? undefined}
                    autoComplete="email"
                    required
                />

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-center sm:gap-3">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleClose}
                        disabled={isSubmitting}
                        fullWidth
                        className="sm:w-auto sm:min-w-[7rem]"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        disabled={isSubmitting}
                        fullWidth
                        className="sm:w-auto sm:min-w-[7rem]"
                    >
                        {isSubmitting
                            ? SUBSCRIPTION_CHECKOUT.submitting
                            : SUBSCRIPTION_CHECKOUT.submit}
                    </Button>
                </div>
            </form>
        </ModalShell>
    );
}
