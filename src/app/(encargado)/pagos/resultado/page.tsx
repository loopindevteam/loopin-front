import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import PaymentResultClient from './PaymentResultClient';

export const metadata: Metadata = {
    title: 'Resultado del pago | Loopin',
    description: 'Estado de tu suscripción en Mercado Pago',
};

export default async function PaymentResultPage() {
    await createServerPage({
        requiredRole: 'encargado',
        loader: async () => ({}),
    });

    return <PaymentResultClient />;
}
