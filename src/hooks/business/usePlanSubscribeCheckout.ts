import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import { useCreateSubscription } from '@/hooks/business/useBilling';
import { resolveInitPointRedirect } from '@/lib/business/plan/redirectToInitPoint';
import { useAuthStore } from '@/stores/useAuthStore';
import type { BillingPlan } from '@/types/domain/billing';
import { ApiDomainError } from '@/types/api/domain-error';

function subscriptionErrorMessage(error: unknown): string {
    if (error instanceof ApiDomainError) {
        if (error.code === 'CONFLICT') {
            return 'Ya tenés una suscripción activa o pendiente.';
        }
        if (error.code === 'RATE_LIMITED') {
            return 'Demasiados intentos. Esperá un momento e intentá de nuevo.';
        }
        if (error.code === 'PAYMENT_PROVIDER_ERROR') {
            return 'Mercado Pago no pudo procesar la solicitud. Intentá más tarde.';
        }
        return error.message;
    }
    return error instanceof Error ? error.message : 'No se pudo iniciar la suscripción.';
}

export function usePlanSubscribeCheckout() {
    const [selectedPlan, setSelectedPlan] = useState<BillingPlan | null>(null);
    const createMutation = useCreateSubscription();
    const defaultEmail = useAuthStore((state) => state.getUser()?.email ?? '');

    const openCheckout = useCallback((plan: BillingPlan) => {
        setSelectedPlan(plan);
    }, []);

    const closeCheckout = useCallback(() => {
        if (createMutation.isPending) return;
        setSelectedPlan(null);
    }, [createMutation.isPending]);

    const confirmCheckout = useCallback(
        async (payerEmail: string) => {
            if (!selectedPlan) return;

            try {
                const response = await createMutation.mutateAsync({
                    pla_codigo: selectedPlan.pla_codigo,
                    payer_email: payerEmail,
                });

                const redirectUrl = resolveInitPointRedirect(
                    response.suscripcion.init_point
                );

                if (!redirectUrl) {
                    toast.error('No recibimos el enlace de pago de Mercado Pago.');
                    return;
                }

                window.location.assign(redirectUrl);
            } catch (error) {
                toast.error(subscriptionErrorMessage(error));
                throw error;
            }
        },
        [createMutation, selectedPlan]
    );

    return {
        selectedPlan,
        defaultEmail,
        openCheckout,
        closeCheckout,
        confirmCheckout,
        isSubmitting: createMutation.isPending,
    };
}
