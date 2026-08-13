'use client';

import { Suspense, useCallback } from 'react';
import EncargadoPageBody from '@/components/layouts/encargado/EncargadoPageBody';
import EncargadoPageShell from '@/components/layouts/encargado/EncargadoPageShell';
import EncargadoPageHeader from '@/components/layouts/encargado/EncargadoPageHeader';
import SearchParamTabs from '@/components/layouts/encargado/SearchParamTabs';
import ConfiguracionNegocioPanel from '@/components/features/config/ConfiguracionNegocioPanel';
import ConfiguracionPerfilPanel from '@/components/features/config/ConfiguracionPerfilPanel';
import { PlanBillingSummary } from '@/components/business/plan';
import { parseConfigTabParam, type ConfigTab } from '@/lib/business/plan';
import { useTabUrlState } from '@/lib/client/useTabUrlState';
import { useUnsavedEditLeave } from '@/context/UnsavedEditGuardContext';

const CONFIG_TABS: { id: ConfigTab; label: string }[] = [
    { id: 'negocio', label: 'Negocio' },
    { id: 'perfil', label: 'Perfil' },
    { id: 'planes', label: 'Planes' },
];

function ConfigTabPanels() {
    const { tab } = useTabUrlState({
        defaultValue: 'negocio' as ConfigTab,
        parse: parseConfigTabParam,
    });

    return (
        <EncargadoPageBody className="pb-4">
            {tab === 'negocio' ? <ConfiguracionNegocioPanel /> : null}
            {tab === 'perfil' ? <ConfiguracionPerfilPanel /> : null}
            {tab === 'planes' ? <PlanBillingSummary /> : null}
        </EncargadoPageBody>
    );
}

function ConfigTabsHeader() {
    const { tab, setTab } = useTabUrlState({
        defaultValue: 'negocio' as ConfigTab,
        parse: parseConfigTabParam,
    });
    const { requestLeave } = useUnsavedEditLeave();

    const onTabChange = useCallback(
        (next: ConfigTab) => {
            if (next === tab) return;
            requestLeave(() => setTab(next));
        },
        [requestLeave, setTab, tab]
    );

    return (
        <SearchParamTabs
            tabs={CONFIG_TABS}
            activeTab={tab}
            onTabChange={onTabChange}
        />
    );
}

export default function ConfigPageClient() {
    return (
        <EncargadoPageShell scroll="viewport">
            <EncargadoPageHeader
                title="Configuración"
                subtitle="Gestioná tu comercio, perfil y plan"
            />
            <Suspense fallback={<div className="mb-4 h-10 animate-pulse rounded-[var(--lp-radius-md)] bg-[var(--lp-color-surface-subtle)]" />}>
                <ConfigTabsHeader />
            </Suspense>
            <Suspense fallback={<div className="h-40 animate-pulse rounded-[var(--lp-radius-lg)] bg-[var(--lp-color-surface-subtle)]" />}>
                <ConfigTabPanels />
            </Suspense>
        </EncargadoPageShell>
    );
}
