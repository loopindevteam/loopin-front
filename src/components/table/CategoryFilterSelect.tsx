"use client";

import React, { useMemo } from 'react';
import { Select } from '@/components/ui/inputs/Select';
import { useCategorias } from '@/hooks/useCategoria';
import { TOOLBAR_CONTROL_SELECT_CLASS } from './tableToolbarConstants';

interface CategoryFilterSelectProps {
    value: number | null;
    onChange: (categoryId: number | null) => void;
    className?: string;
}

export function CategoryFilterSelect({
    value,
    onChange,
    className,
}: CategoryFilterSelectProps) {
    const { categorias, isLoading } = useCategorias();

    const options = useMemo(
        () => [
            { value: 0, label: 'Todas las categorías' },
            ...categorias.map((cat) => ({
                value: cat.cat_tip_id,
                label: cat.cat_tip_nom,
            })),
        ],
        [categorias]
    );

    return (
        <div className={className ?? 'w-full sm:w-48'}>
            <Select
                variant="desktop"
                compact
                options={options}
                value={value ?? 0}
                disabled={isLoading}
                className={TOOLBAR_CONTROL_SELECT_CLASS}
                aria-label="Categoría"
                onCustomChange={(next) => {
                    const id = Number(next);
                    onChange(!id ? null : id);
                }}
            />
        </div>
    );
}
