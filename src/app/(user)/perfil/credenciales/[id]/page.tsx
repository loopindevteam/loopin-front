import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { createServerPage } from '@/lib/server/page/createServerPage';
import { getHistorialTarjeta } from '@/lib/server/queries/tarjetas';
import { InitialDataProvider } from '@/lib/client/InitialDataContext';
import HistorialTarjetaPageClient from './HistorialTarjetaPageClient';

type PageProps = {
    params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    return {
        title: `Historial tarjeta #${id} | Loopin`,
        description: 'Movimientos de tu tarjeta de fidelidad',
    };
}

export default async function HistorialTarjetaPage({ params }: PageProps) {
    const { id } = await params;
    const tarjetaId = parseInt(id, 10);

    if (!tarjetaId || Number.isNaN(tarjetaId)) {
        redirect('/perfil/credenciales');
    }

    const { data: historialTarjeta } = await createServerPage({
        requiredRole: 'cliente',
        loader: ({ session }) =>
            getHistorialTarjeta(session!.token, tarjetaId),
    });

    return (
        <InitialDataProvider value={{ historialTarjeta }}>
            <HistorialTarjetaPageClient tarjetaId={tarjetaId} />
        </InitialDataProvider>
    );
}
