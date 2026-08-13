import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import PlanPageClient from './PlanPageClient';

export const metadata: Metadata = {
    title: 'Planes | Loopin',
    description: 'Planes y suscripción del comercio',
};

export default async function PlanPage() {
    await createServerPage({
        requiredRole: 'encargado',
        loader: async () => ({}),
    });

    return <PlanPageClient />;
}
