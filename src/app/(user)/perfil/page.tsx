import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import PerfilPageClient from './PerfilPageClient';

export const metadata: Metadata = {
    title: 'Mi perfil | Loopin',
    description: 'Tu información personal y accesos rápidos',
};

export default async function PerfilPage() {
    await createServerPage({
        requiredRole: 'cliente',
        loader: async () => null,
    });

    return <PerfilPageClient />;
}
