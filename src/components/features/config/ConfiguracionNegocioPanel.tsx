'use client';

import { ConfiguracionLogoCard } from '@/components/ConfiguracionLogoCard';
import CommerceEditForm from '@/components/features/config/CommerceEditForm';
import { useComercioData } from '@/hooks/useComercioEncargado';

export default function ConfiguracionNegocioPanel() {
    const { comercioData, loading } = useComercioData();

    if (loading && !comercioData) {
        return (
            <div className="flex justify-center items-center h-40 text-gray-500">
                Cargando comercio...
            </div>
        );
    }

    return (
        <div className="max-w-2xl space-y-6">
            <ConfiguracionLogoCard
                logoUrl={comercioData?.suc_url_foto}
                nombre={comercioData?.suc_nom}
            />
            <CommerceEditForm />
        </div>
    );
}
