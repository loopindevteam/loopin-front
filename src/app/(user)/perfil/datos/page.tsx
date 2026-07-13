import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import PerfilDatosPageClient from './PerfilDatosPageClient';

export const metadata: Metadata = {
    title: 'Mis datos personales | Loopin',
    description: 'Tu información personal de cuenta',
};

export default async function PerfilDatosPage() {
    await createServerPage({
        requiredRole: 'cliente',
        loader: async () => null,
    });

    return <PerfilDatosPageClient />;
}
