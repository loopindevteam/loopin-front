'use client';

import { ConfiguracionLogoCard } from '@/components/ConfiguracionLogoCard';
import CommerceEditForm from '@/components/features/config/CommerceEditForm';
import { useComercioData } from '@/hooks/useComercioEncargado';

export default function ConfiguracionNegocioPanel() {
    const { comercioData, loading } = useComercioData();

    if (loading && !comercioData) {
        return (
            <div className="flex h-40 items-center justify-center text-[var(--lp-color-text-secondary)]">
                Cargando comercio...
            </div>
        );
    }

    return (
        <div className="grid max-w-5xl gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] lg:items-start">
            <div className="min-w-0 self-start">
                <CommerceEditForm />
            </div>
            <div className="self-start">
                <ConfiguracionLogoCard
                    logoUrl={comercioData?.suc_url_foto}
                    nombre={comercioData?.suc_nom}
                />
            </div>
        </div>
    );
}
