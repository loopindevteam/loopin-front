import type { Metadata } from 'next';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getTarjetasActivas } from '@/lib/server/queries/tarjetas';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import CredencialesPageClient from './CredencialesPageClient';

export const metadata: Metadata = {
    title: 'Credenciales | Loopin',
    description: 'Tus tarjetas de fidelidad en comercios adheridos',
};

export default async function CredencialesPage() {
    const { data: tarjetas } = await createServerPage({
        requiredRole: 'cliente',
        loader: ({ session }) => getTarjetasActivas(session!.token),
    });

    return (
        <InitialDataProvider value={{ tarjetas }}>
            <CredencialesPageClient />
        </InitialDataProvider>
    );
}
