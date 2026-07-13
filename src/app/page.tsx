import type { Metadata } from 'next';
import HomeLandingShell from '@/components/landing/HomeLandingShell';
import HomeLandingClient from '@/components/landing/HomeLandingClient';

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

export default function Home() {
    return (
        <>
            <HomeLandingShell />
            <HomeLandingClient />
        </>
    );
}
