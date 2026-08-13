import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import EquipoPageClient from './EquipoPageClient';

export const metadata: Metadata = {
    title: 'Equipo | Loopin',
    description: 'Usuarios del equipo del comercio',
};

export default async function EquipoPage() {
    await createServerPage({
        requiredRole: 'encargado',
        loader: async () => ({}),
    });

    return <EquipoPageClient />;
}
