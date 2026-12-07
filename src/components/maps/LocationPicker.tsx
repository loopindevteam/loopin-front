'use client';

import { useCallback, useState } from 'react';
import { MapPin, Search, X } from 'lucide-react';
import Input from '@/components/ui/inputs/Input';
import { OsmMapEmbed } from '@/components/OsmMapEmbed';
import { PANEL_CONTROL_RADIUS, panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import {
    formatShortAddressFromNominatim,
    shortenDisplayName,
    type NominatimAddress,
} from '@/utils/formatShortAddress';
import { cn } from '@/utils/utils';

export type LocationPickerValue = {
    suc_dir: string;
    suc_lat: number | null;
    suc_lng: number | null;
};

type LocationPickerProps = {
    value: LocationPickerValue;
    onChange: (next: LocationPickerValue) => void;
    disabled?: boolean;
    /** Label for the address field (dirección visible). */
    addressLabel?: string;
    error?: string;
};

type NominatimSearchHit = {
    lat: string;
    lon: string;
    display_name: string;
    address?: NominatimAddress;
};

/**
 * Busca dirección con Nominatim, fija pin (lat/lng) y label (`suc_dir`).
 * Quitar ubicación omite el trio en el submit (no envía nulls al backend).
 */
export function LocationPicker({
    value,
    onChange,
    disabled = false,
    addressLabel = 'Dirección en mapa',
    error,
}: LocationPickerProps) {
    const [query, setQuery] = useState(
        () => shortenDisplayName(value.suc_dir) || value.suc_dir || ''
    );
    const [searching, setSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);

    const hasCoords =
        typeof value.suc_lat === 'number' &&
        Number.isFinite(value.suc_lat) &&
        typeof value.suc_lng === 'number' &&
        Number.isFinite(value.suc_lng);

    const runSearch = useCallback(async () => {
        const q = query.trim();
        if (!q) {
            setSearchError('Ingresá una dirección para ubicar el pin.');
            return;
        }

        setSearching(true);
        setSearchError(null);
        try {
            const url = new URL('https://nominatim.openstreetmap.org/search');
            url.searchParams.set('format', 'json');
            url.searchParams.set('limit', '1');
            url.searchParams.set('addressdetails', '1');
            url.searchParams.set('q', q);

            const response = await fetch(url.toString(), {
                headers: { Accept: 'application/json' },
            });
            if (!response.ok) {
                throw new Error(`Nominatim ${response.status}`);
            }

            const data = (await response.json()) as NominatimSearchHit[];
            const hit = data[0];
            if (!hit) {
                setSearchError('No encontramos esa dirección. Probá con otra más precisa.');
                return;
            }

            const lat = Number(hit.lat);
            const lng = Number(hit.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
                setSearchError('No pudimos leer tu ubicación. Buscá la dirección o marcala en el mapa.');
                return;
            }

            const fallback = hit.display_name?.trim() || q;
            const label = formatShortAddressFromNominatim(hit.address, fallback);
            setQuery(label);
            onChange({
                suc_dir: label,
                suc_lat: lat,
                suc_lng: lng,
            });
        } catch {
            setSearchError('No se pudo geolocalizar. Reintentá en unos segundos.');
        } finally {
            setSearching(false);
        }
    }, [onChange, query]);

    const clearLocation = () => {
        setSearchError(null);
        setQuery('');
        onChange({
            suc_dir: value.suc_dir,
            suc_lat: null,
            suc_lng: null,
        });
    };

    return (
        <div className="space-y-3">
            <div>
                <label className="mb-1 block text-sm font-medium text-[var(--lp-color-text)]">
                    {addressLabel}
                </label>
                <div className="flex items-stretch gap-2">
                    <div className="min-w-0 flex-1">
                        <Input
                            variant="desktop"
                            compact
                            value={query}
                            disabled={disabled || searching}
                            placeholder="Calle, número, ciudad…"
                            icon={<MapPin size={16} />}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setSearchError(null);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    void runSearch();
                                }
                            }}
                        />
                    </div>
                    <button
                        type="button"
                        disabled={disabled || searching}
                        onClick={() => void runSearch()}
                        className={cn(panelToolbarBtnClass('primary'), 'gap-1.5 shrink-0')}
                    >
                        <Search size={16} aria-hidden />
                        {searching ? 'Buscando…' : 'Ubicar'}
                    </button>
                </div>
                <p className="mt-1 text-xs text-[var(--lp-color-text-secondary)]">
                    La dirección visible se obtiene del pin. Sin pin, el local no
                    aparece en el mapa.
                </p>
                {searchError || error ? (
                    <p className="mt-1 text-sm text-[var(--error-400)]" role="alert">
                        {searchError || error}
                    </p>
                ) : null}
            </div>

            {hasCoords ? (
                <div className="space-y-2">
                    <div
                        className={cn(
                            'relative h-48 overflow-hidden border border-[var(--lp-color-border)]',
                            PANEL_CONTROL_RADIUS
                        )}
                    >
                        <OsmMapEmbed
                            address={value.suc_dir}
                            title="Ubicación elegida"
                            lat={value.suc_lat!}
                            lng={value.suc_lng!}
                            className="absolute inset-0 h-full w-full"
                        />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--lp-color-text-secondary)]">
                        <span>
                            Lat {value.suc_lat!.toFixed(5)} · Lng{' '}
                            {value.suc_lng!.toFixed(5)}
                        </span>
                        <button
                            type="button"
                            disabled={disabled}
                            onClick={clearLocation}
                            className={cn(
                                panelToolbarBtnClass('quiet'),
                                'gap-1 text-xs'
                            )}
                        >
                            <X size={14} aria-hidden />
                            Quitar ubicación del mapa
                        </button>
                    </div>
                </div>
            ) : (
                <p className="rounded-[var(--lp-radius-md)] border border-dashed border-[var(--lp-color-border)] px-3 py-2 text-xs text-[var(--lp-color-text-secondary)]">
                    Sin coordenadas: el comercio se guarda con dirección de texto,
                    pero no se muestra en el mapa.
                </p>
            )}
        </div>
    );
}
