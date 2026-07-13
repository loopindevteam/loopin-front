"use client";

import { useEffect, useState } from 'react';
import { useEncargadoRegisterDraft } from '@/context/EncargadoRegisterContext';
import { readEncargadoProfileFromStorage } from '@/hooks/register/encargado/useEncargadoRegisterSubmit';
import { resolveApiBaseUrl } from '@/lib/auth/encargadoSetup';

interface UseEncargadoProfileBootstrapOptions {
    enabled: boolean;
    token: string | null;
    hasLocalProfile: boolean;
}

function parseEncargadoProfile(
    esNom: unknown,
    esApe: unknown
): { es_nom: string; es_ape: string } | null {
    if (
        typeof esNom === 'string' &&
        esNom.trim().length >= 2 &&
        typeof esApe === 'string' &&
        esApe.trim().length >= 2
    ) {
        return { es_nom: esNom.trim(), es_ape: esApe.trim() };
    }
    return null;
}

/** Carga nombre/apellido del backend si el encargado ya existe (p. ej. tras login). */
export function useEncargadoProfileBootstrap({
    enabled,
    token,
    hasLocalProfile,
}: UseEncargadoProfileBootstrapOptions) {
    const { setEncargadoProfile } = useEncargadoRegisterDraft();
    const [bootstrapping, setBootstrapping] = useState(!hasLocalProfile);

    useEffect(() => {
        if (!enabled || !token || hasLocalProfile) {
            setBootstrapping(false);
            return;
        }

        if (readEncargadoProfileFromStorage()) {
            setBootstrapping(false);
            return;
        }

        let cancelled = false;
        setBootstrapping(true);

        void (async () => {
            try {
                const apiBase = resolveApiBaseUrl();
                const headers = {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                };

                const encargadoResponse = await fetch(`${apiBase}/encargado_sucursal`, {
                    method: 'GET',
                    headers,
                    cache: 'no-store',
                });

                if (encargadoResponse.ok && !cancelled) {
                    const data = (await encargadoResponse.json()) as {
                        encargado?: { es_nom?: string; es_ape?: string };
                    };
                    const profile = parseEncargadoProfile(
                        data.encargado?.es_nom,
                        data.encargado?.es_ape
                    );
                    if (profile) {
                        setEncargadoProfile(profile);
                        return;
                    }
                }

                const perfilResponse = await fetch(`${apiBase}/usuarios/ver_perfil`, {
                    method: 'GET',
                    headers,
                    cache: 'no-store',
                });

                if (!perfilResponse.ok || cancelled) return;

                const perfilData = (await perfilResponse.json()) as {
                    usuario?: { cli_nom?: string; cli_ape?: string };
                };
                const profile = parseEncargadoProfile(
                    perfilData.usuario?.cli_nom,
                    perfilData.usuario?.cli_ape
                );
                if (profile && !cancelled) {
                    setEncargadoProfile(profile);
                }
            } catch {
                // Sin perfil en backend: step 3 pedirá nombre y apellido inline.
            } finally {
                if (!cancelled) setBootstrapping(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [enabled, hasLocalProfile, setEncargadoProfile, token]);

    return bootstrapping;
}
