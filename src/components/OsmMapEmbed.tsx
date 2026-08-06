"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";

type Coords = { lat: number; lon: number };

type OsmMapEmbedProps = {
    address: string;
    title: string;
    className?: string;
};

function buildOsmEmbedUrl({ lat, lon }: Coords): string {
    const delta = 0.008;
    const bbox = [lon - delta, lat - delta, lon + delta, lat + delta].join(",");
    const params = new URLSearchParams({
        bbox,
        layer: "mapnik",
        marker: `${lat},${lon}`,
    });
    return `https://www.openstreetmap.org/export/embed.html?${params.toString()}`;
}

function buildOsmLinkUrl({ lat, lon }: Coords): string {
    return `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`;
}

function buildGoogleMapsSearchUrl(address: string): string {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

/**
 * Mapa embebido gratis (OpenStreetMap + Nominatim). Sin API key ni facturación.
 */
export function OsmMapEmbed({ address, title, className = "" }: OsmMapEmbedProps) {
    const [coords, setCoords] = useState<Coords | null>(null);
    const [failed, setFailed] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const query = address.trim();
        if (!query) {
            setFailed(true);
            setLoading(false);
            return;
        }

        let cancelled = false;
        const controller = new AbortController();

        async function geocode() {
            setLoading(true);
            setFailed(false);
            setCoords(null);

            try {
                const url = new URL("https://nominatim.openstreetmap.org/search");
                url.searchParams.set("format", "json");
                url.searchParams.set("limit", "1");
                url.searchParams.set("q", query);

                const response = await fetch(url.toString(), {
                    signal: controller.signal,
                    headers: {
                        Accept: "application/json",
                    },
                });

                if (!response.ok) throw new Error(`Nominatim ${response.status}`);

                const data = (await response.json()) as Array<{ lat: string; lon: string }>;
                if (cancelled) return;

                if (!data[0]) {
                    setFailed(true);
                    return;
                }

                setCoords({
                    lat: Number(data[0].lat),
                    lon: Number(data[0].lon),
                });
            } catch {
                if (!cancelled) setFailed(true);
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        void geocode();

        return () => {
            cancelled = true;
            controller.abort();
        };
    }, [address]);

    const fallbackHref = buildGoogleMapsSearchUrl(address);

    if (loading) {
        return (
            <div
                className={`flex items-center justify-center bg-[var(--violet-50)] text-sm text-[var(--violet)] ${className}`}
                aria-busy
            >
                Cargando mapa…
            </div>
        );
    }

    if (failed || !coords) {
        return (
            <a
                href={fallbackHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-col items-center justify-center gap-2 bg-[var(--violet-50)] text-[var(--violet)] transition-colors hover:bg-[var(--violet-100)] ${className}`}
            >
                <MapPin size={32} aria-hidden />
                <span className="px-4 text-center text-sm font-medium">Ver ubicación en Google Maps</span>
            </a>
        );
    }

    return (
        <div className={`relative overflow-hidden ${className}`}>
            <iframe
                src={buildOsmEmbedUrl(coords)}
                title={`Ubicación de ${title}`}
                className="absolute inset-0 h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
            />
            <a
                href={buildOsmLinkUrl(coords)}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 right-2 rounded-md bg-white/90 px-2 py-1 text-[10px] font-medium text-[var(--violet)] shadow-sm ring-1 ring-black/5 hover:bg-white"
            >
                Ampliar mapa
            </a>
        </div>
    );
}

export { buildGoogleMapsSearchUrl };
