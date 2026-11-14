import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import SubscriptionStatusPanel from '../SubscriptionStatusPanel';
import {
    useCancelSubscription,
    useChangePlan,
    useCurrentSubscription,
    useSyncSubscription,
} from '@/hooks/business/useBilling';
import { useRefreshComplianceQuietly } from '@/hooks/business/useCompliance';
import { formatSubscriptionDate } from '@/lib/business/plan/formatSubscriptionDate';
import {
    SUBSCRIPTION_ACTIONS,
    SUBSCRIPTION_CHECKOUT,
    SUBSCRIPTION_STATUS_DESCRIPTIONS,
    SUBSCRIPTION_STATUS_LABELS,
    cancelledWithAccessDescription,
    pausedWithAccessDescription,
} from '@/lib/business/plan/subscriptionCopy';
import { ApiDomainError } from '@/types/api/domain-error';
import type { PendingPlanChange, Subscription } from '@/types/domain/billing';

jest.mock('@/hooks/business/useBilling', () => ({
    useCurrentSubscription: jest.fn(),
    useSyncSubscription: jest.fn(),
    useCancelSubscription: jest.fn(),
    useChangePlan: jest.fn(),
}));
jest.mock('@/hooks/business/useCompliance', () => ({
    useRefreshComplianceQuietly: jest.fn(),
}));
jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: { success: jest.fn(), error: jest.fn() },
}));

const PERIOD_END = '2026-12-14T15:00:00Z';
const NEXT_PAYMENT = '2026-12-15T15:00:00Z';

const subscription = (overrides: Partial<Subscription> = {}): Subscription => ({
    sus_id: 1,
    neg_id: 1,
    suc_id: 1,
    status: 'active',
    mp_status: 'authorized',
    plan: 'Plan Experto',
    pla_codigo: 'loopin_plan_experto',
    amount: 20000,
    currency: 'ARS',
    init_point: null,
    next_payment_date: NEXT_PAYMENT,
    current_period_end: PERIOD_END,
    grace_until: null,
    cancelled_at: null,
    has_access: true,
    cambio_plan_pendiente: null,
    ...overrides,
});

const pendingChange = (overrides: Partial<PendingPlanChange> = {}): PendingPlanChange => ({
    tipo: 'downgrade',
    pla_codigo_desde: 'loopin_plan_experto',
    plan_desde: 'Plan Experto',
    pla_codigo: 'loopin_plan_inicial',
    plan: 'Plan Inicial',
    monto: 10000,
    currency: 'ARS',
    efectivo_desde: PERIOD_END,
    solicitado_at: '2026-11-01T00:00:00Z',
    limites_excedidos: [],
    ...overrides,
});

const syncMutateAsync = jest.fn();
const cancelMutateAsync = jest.fn();
const changePlanMutateAsync = jest.fn();
const refreshQuietly = jest.fn();

function mockQuery(
    suscripcion: Subscription | undefined,
    state: { isLoading?: boolean; isFetching?: boolean } = {}
) {
    jest.mocked(useCurrentSubscription).mockReturnValue({
        data: suscripcion ? { suscripcion, mensaje: 'ok' } : undefined,
        isLoading: state.isLoading ?? false,
        isFetching: state.isFetching ?? false,
    } as unknown as ReturnType<typeof useCurrentSubscription>);
}

beforeEach(() => {
    jest.mocked(useSyncSubscription).mockReturnValue({
        mutateAsync: syncMutateAsync,
        isPending: false,
    } as unknown as ReturnType<typeof useSyncSubscription>);
    jest.mocked(useCancelSubscription).mockReturnValue({
        mutateAsync: cancelMutateAsync,
        isPending: false,
    } as unknown as ReturnType<typeof useCancelSubscription>);
    jest.mocked(useChangePlan).mockReturnValue({
        mutateAsync: changePlanMutateAsync,
        isPending: false,
    } as unknown as ReturnType<typeof useChangePlan>);
    jest.mocked(useRefreshComplianceQuietly).mockReturnValue({
        refreshQuietly,
        isPending: false,
    });
});

afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
});

const button = (name: string) => screen.queryByRole('button', { name });

describe('SubscriptionStatusPanel', () => {
    it('shows a loader while the subscription loads', () => {
        mockQuery(undefined, { isLoading: true });
        render(<SubscriptionStatusPanel />);
        expect(screen.getByText('Cargando suscripción…')).toBeInTheDocument();
    });

    it('renders nothing without a subscription', () => {
        mockQuery(undefined);
        const { container } = render(<SubscriptionStatusPanel />);
        expect(container).toBeEmptyDOMElement();
    });

    it('renders nothing for the none status', () => {
        mockQuery(subscription({ status: 'none' }));
        const { container } = render(<SubscriptionStatusPanel />);
        expect(container).toBeEmptyDOMElement();
    });

    it('shows an active subscription with amount, next payment and cancel', () => {
        mockQuery(subscription());
        render(<SubscriptionStatusPanel operatingPlanName="Plan Experto" />);
        expect(screen.getByText(SUBSCRIPTION_STATUS_LABELS.active)).toBeInTheDocument();
        expect(screen.getByText(SUBSCRIPTION_STATUS_DESCRIPTIONS.active)).toBeInTheDocument();
        expect(screen.getByText('20000 ARS')).toBeInTheDocument();
        expect(screen.getByText(formatSubscriptionDate(NEXT_PAYMENT)!)).toBeInTheDocument();
        expect(screen.getByText(formatSubscriptionDate(PERIOD_END)!)).toBeInTheDocument();
        expect(screen.getByText('Plan con el que operás')).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.sync)).not.toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.resumeCheckout)).not.toBeInTheDocument();
    });

    it('hides cancel when showCancel is false', () => {
        mockQuery(subscription());
        render(<SubscriptionStatusPanel showCancel={false} />);
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).not.toBeInTheDocument();
    });

    it('offers resuming the checkout of a pending_checkout with an init point', () => {
        const openSpy = jest
            .spyOn(window, 'open')
            .mockReturnValue({ closed: false, focus: jest.fn() } as unknown as Window);
        mockQuery(
            subscription({
                status: 'pending_checkout',
                init_point: 'https://www.mercadopago.com.ar/checkout',
            })
        );
        render(<SubscriptionStatusPanel />);
        expect(
            screen.getByText(SUBSCRIPTION_STATUS_DESCRIPTIONS.pending_checkout)
        ).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.sync)).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).not.toBeInTheDocument();

        fireEvent.click(button(SUBSCRIPTION_ACTIONS.resumeCheckout)!);
        expect(openSpy).toHaveBeenCalledWith(
            'https://www.mercadopago.com.ar/checkout',
            'loopin-mp-checkout'
        );
        expect(toast.success).toHaveBeenCalledWith(SUBSCRIPTION_CHECKOUT.opened);
    });

    it('warns when the checkout popup is blocked', () => {
        jest.spyOn(window, 'open').mockReturnValue(null);
        mockQuery(
            subscription({
                status: 'pending_checkout',
                init_point: 'https://www.mercadopago.com.ar/checkout',
            })
        );
        render(<SubscriptionStatusPanel />);
        fireEvent.click(button(SUBSCRIPTION_ACTIONS.resumeCheckout)!);
        expect(toast.error).toHaveBeenCalledWith(SUBSCRIPTION_CHECKOUT.popupBlocked);
    });

    it('offers resuming the checkout only in pending_checkout', () => {
        mockQuery(
            subscription({
                status: 'grace_period',
                init_point: 'https://www.mercadopago.com.ar/checkout',
            })
        );
        render(<SubscriptionStatusPanel />);
        expect(button(SUBSCRIPTION_ACTIONS.resumeCheckout)).not.toBeInTheDocument();
    });

    it('does not offer resuming a pending_checkout without an init point', () => {
        mockQuery(subscription({ status: 'pending_checkout', init_point: null }));
        render(<SubscriptionStatusPanel />);
        expect(button(SUBSCRIPTION_ACTIONS.resumeCheckout)).not.toBeInTheDocument();
    });

    it('offers sync and cancel during the grace period', () => {
        mockQuery(subscription({ status: 'grace_period' }));
        render(<SubscriptionStatusPanel />);
        expect(
            screen.getByText(SUBSCRIPTION_STATUS_DESCRIPTIONS.grace_period)
        ).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.sync)).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).toBeInTheDocument();
    });

    it('describes a paused subscription with paid days and hides amount and next payment', () => {
        mockQuery(subscription({ status: 'paused', has_access: true }));
        render(<SubscriptionStatusPanel />);
        expect(
            screen.getByText(pausedWithAccessDescription(formatSubscriptionDate(PERIOD_END)))
        ).toBeInTheDocument();
        expect(screen.queryByText('20000 ARS')).not.toBeInTheDocument();
        expect(screen.queryByText(formatSubscriptionDate(NEXT_PAYMENT)!)).not.toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.sync)).toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).toBeInTheDocument();
    });

    it('uses the generic paused description without access', () => {
        mockQuery(subscription({ status: 'paused', has_access: false }));
        render(<SubscriptionStatusPanel />);
        expect(screen.getByText(SUBSCRIPTION_STATUS_DESCRIPTIONS.paused)).toBeInTheDocument();
    });

    it('describes a cancelled subscription with paid days and offers no actions', () => {
        mockQuery(subscription({ status: 'cancelled', has_access: true }));
        render(<SubscriptionStatusPanel />);
        expect(
            screen.getByText(cancelledWithAccessDescription(formatSubscriptionDate(PERIOD_END)))
        ).toBeInTheDocument();
        expect(screen.queryByText('20000 ARS')).not.toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.sync)).not.toBeInTheDocument();
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).not.toBeInTheDocument();
    });

    it('uses the generic cancelled description without access', () => {
        mockQuery(subscription({ status: 'cancelled', has_access: false }));
        render(<SubscriptionStatusPanel />);
        expect(
            screen.getByText(SUBSCRIPTION_STATUS_DESCRIPTIONS.cancelled)
        ).toBeInTheDocument();
    });

    it('shows the spinner only while refetching', () => {
        mockQuery(subscription(), { isFetching: true });
        const { container, unmount } = render(<SubscriptionStatusPanel />);
        expect(container.querySelector('.animate-spin')).toBeInTheDocument();
        unmount();

        mockQuery(subscription(), { isFetching: false });
        const { container: idle } = render(<SubscriptionStatusPanel />);
        expect(idle.querySelector('.animate-spin')).not.toBeInTheDocument();
    });

    it('shows navigation links when asked', () => {
        mockQuery(subscription());
        render(<SubscriptionStatusPanel showNavigation />);
        expect(screen.getByRole('link', { name: SUBSCRIPTION_ACTIONS.goToPlans })).toHaveAttribute(
            'href',
            '/res/plan'
        );
        expect(
            screen.getByRole('link', { name: SUBSCRIPTION_ACTIONS.goToDashboard })
        ).toHaveAttribute('href', '/res/dashboard');
    });

    it('refreshes compliance after a sync that ends active', async () => {
        syncMutateAsync.mockResolvedValue({ suscripcion: { status: 'active' } });
        mockQuery(subscription({ status: 'grace_period' }));
        render(<SubscriptionStatusPanel />);
        fireEvent.click(button(SUBSCRIPTION_ACTIONS.sync)!);
        await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Estado actualizado.'));
        expect(refreshQuietly).toHaveBeenCalledTimes(1);
    });

    it('does not refresh compliance after a sync that stays in another status', async () => {
        syncMutateAsync.mockResolvedValue({ suscripcion: { status: 'grace_period' } });
        mockQuery(subscription({ status: 'grace_period' }));
        render(<SubscriptionStatusPanel />);
        fireEvent.click(button(SUBSCRIPTION_ACTIONS.sync)!);
        await waitFor(() => expect(toast.success).toHaveBeenCalledWith('Estado actualizado.'));
        expect(refreshQuietly).not.toHaveBeenCalled();
    });

    it('explains a rate-limited sync', async () => {
        syncMutateAsync.mockRejectedValue(new ApiDomainError({ code: 'RATE_LIMITED', message: 'Too many', status: 429 }));
        mockQuery(subscription({ status: 'grace_period' }));
        render(<SubscriptionStatusPanel />);
        fireEvent.click(button(SUBSCRIPTION_ACTIONS.sync)!);
        await waitFor(() =>
            expect(toast.error).toHaveBeenCalledWith(
                'Demasiados intentos. Esperá un minuto e intentá de nuevo.'
            )
        );
    });

    it('disables sync and shows the syncing label while it runs', () => {
        jest.mocked(useSyncSubscription).mockReturnValue({
            mutateAsync: syncMutateAsync,
            isPending: true,
        } as unknown as ReturnType<typeof useSyncSubscription>);
        mockQuery(subscription({ status: 'grace_period' }));
        render(<SubscriptionStatusPanel />);
        expect(button(SUBSCRIPTION_ACTIONS.syncing)).toBeDisabled();
    });

    it('disables cancel while a cancellation runs', () => {
        jest.mocked(useCancelSubscription).mockReturnValue({
            mutateAsync: cancelMutateAsync,
            isPending: true,
        } as unknown as ReturnType<typeof useCancelSubscription>);
        mockQuery(subscription());
        render(<SubscriptionStatusPanel />);
        expect(button(SUBSCRIPTION_ACTIONS.cancel)).toBeDisabled();
    });

    it('opens the cancel confirmation and cancels on confirm', async () => {
        cancelMutateAsync.mockResolvedValue({});
        mockQuery(subscription());
        render(<SubscriptionStatusPanel />);
        fireEvent.click(button(SUBSCRIPTION_ACTIONS.cancel)!);
        fireEvent.click(await screen.findByRole('button', { name: 'Sí, cancelar' }));
        await waitFor(() => expect(cancelMutateAsync).toHaveBeenCalledWith({}));
    });

    it('keeps the confirmation open when the backend rejects the cancellation', async () => {
        jest.useFakeTimers();
        cancelMutateAsync.mockRejectedValue(
            new ApiDomainError({ code: 'CONFLICT', message: 'No se puede', status: 409 })
        );
        mockQuery(subscription());
        render(<SubscriptionStatusPanel />);
        fireEvent.click(button(SUBSCRIPTION_ACTIONS.cancel)!);
        fireEvent.click(await screen.findByRole('button', { name: 'Sí, cancelar' }));
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith('No se puede'));
        // Un solo toast de error: el del panel. ConfirmDialog no suma su "Error: …".
        await waitFor(() => expect(button('Sí, cancelar')).toBeEnabled());
        expect(toast.error).toHaveBeenCalledTimes(1);

        // ConfirmDialog cierra con éxito 1500 ms después de una promesa resuelta.
        act(() => {
            jest.advanceTimersByTime(1500);
        });
        expect(toast.success).not.toHaveBeenCalledWith('Acción confirmada correctamente');
        expect(button('Sí, cancelar')).toBeInTheDocument();
    });

    describe('pending plan change', () => {
        it('lists exceeded limits of a downgrade and annuls it to the current plan', async () => {
            changePlanMutateAsync.mockResolvedValue({ mensaje: '' });
            mockQuery(
                subscription({
                    cambio_plan_pendiente: pendingChange({
                        limites_excedidos: [
                            {
                                limite_codigo: 'productos_publicados_max',
                                uso_actual: 12,
                                limite_valor: 10,
                                exceso: 2,
                            },
                        ],
                    }),
                })
            );
            render(<SubscriptionStatusPanel />);
            expect(
                screen.getByText(
                    `Cambio programado: pasás a Plan Inicial el ${formatSubscriptionDate(PERIOD_END)}.`
                )
            ).toBeInTheDocument();
            expect(screen.getByText(/usás 12, el plan permite 10/)).toBeInTheDocument();

            fireEvent.click(button('Anular cambio')!);
            await waitFor(() =>
                expect(toast.success).toHaveBeenCalledWith('Cambio de plan anulado.')
            );
            expect(changePlanMutateAsync).toHaveBeenCalledWith({
                pla_codigo: 'loopin_plan_experto',
            });
            expect(refreshQuietly).toHaveBeenCalledTimes(1);
        });

        it('reverts an uncharged upgrade to the origin plan', async () => {
            changePlanMutateAsync.mockResolvedValue({ mensaje: 'Volviste a Plan Experto.' });
            mockQuery(
                subscription({
                    pla_codigo: 'loopin_plan_empresa',
                    cambio_plan_pendiente: pendingChange({
                        tipo: 'upgrade',
                        pla_codigo: 'loopin_plan_empresa',
                        plan: 'Plan Empresa',
                        monto: 50000,
                    }),
                })
            );
            render(<SubscriptionStatusPanel />);
            fireEvent.click(button('Volver a Plan Experto')!);
            await waitFor(() =>
                expect(toast.success).toHaveBeenCalledWith('Volviste a Plan Experto.')
            );
            expect(changePlanMutateAsync).toHaveBeenCalledWith({
                pla_codigo: 'loopin_plan_experto',
            });
        });

        it('shows the annul error', async () => {
            changePlanMutateAsync.mockRejectedValue(new Error('Falló'));
            mockQuery(subscription({ cambio_plan_pendiente: pendingChange() }));
            render(<SubscriptionStatusPanel />);
            fireEvent.click(button('Anular cambio')!);
            await waitFor(() => expect(toast.error).toHaveBeenCalledWith('Falló'));
        });

        it('keeps the notice without undo on a paused subscription', () => {
            mockQuery(
                subscription({
                    status: 'paused',
                    cambio_plan_pendiente: pendingChange({ tipo: 'upgrade' }),
                })
            );
            render(<SubscriptionStatusPanel />);
            expect(screen.getByText(/queda en suspenso/)).toBeInTheDocument();
            expect(screen.getByText(/Mientras tanto operás con Plan Experto/)).toBeInTheDocument();
            expect(button('Volver a Plan Experto')).not.toBeInTheDocument();
        });
    });
});
