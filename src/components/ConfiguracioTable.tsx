"use client";
import React from 'react';
import ConfiguracionNegocioPanel from '@/components/features/config/ConfiguracionNegocioPanel';
import ConfiguracionPerfilPanel from '@/components/features/config/ConfiguracionPerfilPanel';

/** @deprecated Usar /res/config con tabs. Mantenido por compatibilidad de imports. */
export const ConfiguracionTable: React.FC = () => {
    return (
        <div className="space-y-6">
            <ConfiguracionNegocioPanel />
            <ConfiguracionPerfilPanel />
        </div>
    );
};
