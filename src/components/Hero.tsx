"use client";

import { useEffect, useMemo, useReducer } from "react";
import { useRouter } from "next/navigation";
import { useSucursalesSlider } from "@/data/marcasSlider";
import { useUserProfile } from "@/hooks/userProfile";
import { useSucursales, useSucursalesCliente } from "@/hooks/useSucursales";
import { useModalStore } from "@/stores/useModalStore";
import type { Sucursal } from "@/types/sucursal";
import HeroMobile from "@/components/HeroMobile";
import HeroDesktop from "@/components/HeroDesktop";
import {
    INITIAL_LOADED_SECTIONS,
    loadedSectionsReducer,
} from "@/components/heroShared";
import QueryErrorState from '@/components/ui/QueryErrorState';

export default function Hero() {
    const router = useRouter();

    const [loadedSections, dispatchLoadedSections] = useReducer(
        loadedSectionsReducer,
        INITIAL_LOADED_SECTIONS
    );

    const {
        userData: cliente,
        nombreCompleto,
        nombre,
        apellido,
        username,
        cliId,
        email,
        isLoading: clienteLoading,
        error: clienteError,
        isAuthenticated,
    } = useUserProfile();

    const {
        sucursales,
        loading: sucursalesLoading,
    } = useSucursalesCliente();

    const { sucursales: sucursalesTotales } = useSucursales();

    const openBirthdayModal = useModalStore((state) => state.openModal);

    // Stable logo rail — React Query already caches sucursales (STALE_CATALOG).
    const sucursalesSlider: Sucursal[] = useSucursalesSlider(sucursalesTotales);

    const mostrarCopyExplorar = useMemo(
        () => !sucursalesLoading && sucursales.length <= 1,
        [sucursalesLoading, sucursales.length]
    );

    const tituloBloqueMarcas = mostrarCopyExplorar
        ? "Explorá comercios"
        : "Comercios registrados";
    const descripcionBloqueMarcas = mostrarCopyExplorar
        ? "Adherite para ver ofertas pensadas para vos y sumar puntos donde más te gusta."
        : "Estas son todas las marcas que participan en nuestro programa de fidelidad";

    useEffect(() => {
        if (!cliente || clienteLoading || clienteError) return;
        dispatchLoadedSections({ userData: true });
        // `cliente` is a new object each render from useUserProfile — use stable id.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cliente?.usu_id, clienteLoading, clienteError]);

    useEffect(() => {
        if (sucursalesSlider.length === 0) return;
        dispatchLoadedSections({ brands: true });
    }, [sucursalesSlider.length]);

    const goToPerfil = () => router.push("/perfil");
    const goToExplorar = () => router.push("/explorar");

    const handleGiftClick = () => {
        openBirthdayModal("birthday-gift");
    };

    // Logout / sesión cayendo: no pintar error (redirect a /login en curso)
    if (clienteLoading || !isAuthenticated) {
        return null;
    }

    if (clienteError || !cliente) {
        return (
            <div className="mx-auto max-w-xl px-4 py-12">
                <QueryErrorState
                    title="No pudimos cargar tu perfil"
                    error={clienteError}
                    onRetry={() => window.location.reload()}
                />
            </div>
        );
    }

    return (
        <>
            <HeroMobile
                loadedSections={loadedSections}
                nombreCompleto={nombreCompleto}
                nombre={nombre}
                apellido={apellido}
                username={username}
                cliId={cliId}
                email={email}
                tituloBloqueMarcas={tituloBloqueMarcas}
                sucursalesSlider={sucursalesSlider}
                goToPerfil={goToPerfil}
                handleGiftClick={handleGiftClick}
                goToExplorar={goToExplorar}
            />
            <HeroDesktop
                loadedSections={loadedSections}
                tituloBloqueMarcas={tituloBloqueMarcas}
                descripcionBloqueMarcas={descripcionBloqueMarcas}
                mostrarCopyExplorar={mostrarCopyExplorar}
                goToExplorar={goToExplorar}
                sucursalesSlider={sucursalesSlider}
            />
        </>
    );
}
