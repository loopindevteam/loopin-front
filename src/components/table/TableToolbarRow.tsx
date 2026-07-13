"use client";

import React from 'react';

interface TableToolbarRowProps {
    /** Inputs y selects — siempre a la izquierda */
    filters?: React.ReactNode;
    /** Tabs de vista / segmentos */
    tabs?: React.ReactNode;
    /** Chips de totales o metadata — alineados a la derecha en desktop */
    stats?: React.ReactNode;
    /** Contenido extra entre tabs y stats (hints, avisos) */
    trailing?: React.ReactNode;
}

export function TableToolbarRow({ filters, tabs, stats, trailing }: TableToolbarRowProps) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            {filters ? (
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto sm:shrink-0">
                    {filters}
                </div>
            ) : null}

            {tabs ? (
                <div className="flex items-center gap-2 overflow-x-auto -mx-1 px-1 w-full lg:w-auto lg:flex-1 lg:min-w-0">
                    {tabs}
                </div>
            ) : null}

            {trailing}

            {stats ? (
                <div className="flex shrink-0 items-center w-full sm:w-auto sm:ml-auto">
                    {stats}
                </div>
            ) : null}
        </div>
    );
}
