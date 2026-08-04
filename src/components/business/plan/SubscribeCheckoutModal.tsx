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
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(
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
        } catch {
            // El hook ya muestra toast.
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
        >
            <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--violet)] text-white">
                        <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-semibold text-[var(--violet)]">
                            {SUBSCRIPTION_CHECKOUT.title}
                        </h2>
                        {plan ? (
                            <p className="text-sm text-gray-600">
                                {plan.pla_nombre} · {formatPlanPrice(plan)}
                            </p>
                        ) : null}
                    </div>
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

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleClose}
                        disabled={isSubmitting}
                    >
                        Cancelar
                    </Button>
                    <Button type="submit" variant="primary" disabled={isSubmitting}>
                        {isSubmitting
                            ? SUBSCRIPTION_CHECKOUT.submitting
                            : SUBSCRIPTION_CHECKOUT.submit}
                    </Button>
                </div>
            </form>
        </ModalShell>
    );
}
