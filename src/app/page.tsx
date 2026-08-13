import type { Metadata } from 'next';
import { Suspense } from 'react';
import HomeLandingShell from '@/components/landing/HomeLandingShell';
import HomeLandingClient from '@/components/landing/HomeLandingClient';
import { getLandingPlans } from '@/lib/server/queries/landing-plans';
import { LANDING_PLANS_FALLBACK } from '@/lib/landing/plansFallback';
import type { BillingPlan } from '@/types/domain/billing';

export const metadata: Metadata = {
    title: 'Loopin | Fidelización inteligente para comercios',
    description:
        'Activá el poder de la fidelización inteligente. Más clientes fieles, más ventas para tu negocio con Loopin.',
    openGraph: {
        title: 'Loopin | Fidelización inteligente',
        description:
            'Convierte cada compra en una próxima visita. Programa de puntos y cupones para comercios locales.',
        type: 'website',
    },
};

async function LandingPlansBridge({
    plansPromise,
}: {
    plansPromise: Promise<BillingPlan[]>;
}) {
    const plans = await plansPromise;
    return <HomeLandingClient plans={plans} />;
}

export default function Home() {
    // Arranca el fetch de planes antes que el resto del árbol client.
    const plansPromise = getLandingPlans();

    return (
        <>
            <HomeLandingShell />
            <Suspense
                fallback={<HomeLandingClient plans={LANDING_PLANS_FALLBACK} />}
            >
                <LandingPlansBridge plansPromise={plansPromise} />
            </Suspense>
        </>
    );
}
