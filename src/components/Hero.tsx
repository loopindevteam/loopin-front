"use client";

import { useEffect, useMemo, useReducer } from "react";
import { useRouter } from 'next/navigation';
import { useSucursalesSlider } from '@/data/marcasSlider';
import { useUserProfile } from '@/hooks/userProfile';
import { useSucursales, useSucursalesCliente } from '@/hooks/useSucursales';
import { useTarjetas } from '@/hooks/useTarjetas';
import { useRestauranteSeleccionadoStore } from '@/stores/useRestaurantSeleccionado';
import { useQueryClient } from '@tanstack/react-query';
import { useModalStore } from '@/stores/useModalStore';
import { Sucursal } from '@/types/sucursal';
import HeroMobile from '@/components/HeroMobile';
import HeroDesktop from '@/components/HeroDesktop';
import {
    INITIAL_LOADED_SECTIONS,
    loadedSectionsReducer,
} from '@/components/heroShared';

export default function Hero() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [loadedSections, dispatchLoadedSections] = useReducer(
        loadedSectionsReducer,
        INITIAL_LOADED_SECTIONS
    );

    const {
        userData: cliente,
        nombreCompleto,
        isLoading: clienteLoading,
        error: clienteError
    } = useUserProfile();

    const {
        sucursales,
        loading: sucursalesLoading,
        error: sucursalesError
    } = useSucursalesCliente();

    const {
        sucursales: sucursalesTotales,
    } = useSucursales();

    const {
        getTarjetaBySucursal,
        loading: tarjetasLoading,
    } = useTarjetas({
        enabled: true,
        activas: true
    });

    const restauranteSeleccionado = useRestauranteSeleccionadoStore(s => s.restauranteSeleccionado);
    const setRestauranteSeleccionado = useRestauranteSeleccionadoStore(s => s.setRestauranteSeleccionado);
    const openBirthdayModal = useModalStore(state => state.openModal);

    const sucursalesSlider: Sucursal[] = useSucursalesSlider(sucursalesTotales, 15000);

    const mostrarCopyExplorar = useMemo(
        () => !sucursalesLoading && sucursales.length <= 1,
        [sucursalesLoading, sucursales.length]
    );

    const tituloBloqueMarcas = mostrarCopyExplorar ? "Explorá comercios" : "Comercios registrados";
    const descripcionBloqueMarcas = mostrarCopyExplorar
        ? "Adherite para ver ofertas pensadas para vos y sumar puntos donde más te gusta."
        : "Estas son todas las marcas que participan en nuestro programa de fidelidad";

    const tarjetaActual = useMemo(() => {
        const tarjeta = restauranteSeleccionado
            ? getTarjetaBySucursal(restauranteSeleccionado.suc_id, restauranteSeleccionado.neg_id)
            : null;
        return tarjeta;
    }, [restauranteSeleccionado, getTarjetaBySucursal]);

    useEffect(() => {
        if (!cliente || clienteLoading || clienteError) return;
        const timer = setTimeout(() => {
            dispatchLoadedSections({ userData: true });
        }, 300);
        return () => clearTimeout(timer);
    }, [cliente, clienteLoading, clienteError]);

    useEffect(() => {
        if (sucursalesSlider.length === 0) return;
        const timer = setTimeout(() => {
            dispatchLoadedSections({ brands: true });
        }, 600);
        return () => clearTimeout(timer);
    }, [sucursalesSlider.length]);

    useEffect(() => {
        if (sucursales.length === 0 || sucursalesLoading || sucursalesError) return;
        const timer = setTimeout(() => {
            dispatchLoadedSections({ select: true });
        }, 900);
        return () => clearTimeout(timer);
    }, [sucursales.length, sucursalesLoading, sucursalesError]);

    useEffect(() => {
        if (restauranteSeleccionado && tarjetaActual && !tarjetasLoading) {
            const timer = setTimeout(() => {
                dispatchLoadedSections({
                    restaurantHeader: true,
                    desktopCards: true,
                });
            }, 1200);
            return () => clearTimeout(timer);
        }

        if (!restauranteSeleccionado) {
            dispatchLoadedSections({
                restaurantHeader: false,
                desktopCards: false,
            });
        }
    }, [restauranteSeleccionado, tarjetaActual, tarjetasLoading]);

    useEffect(() => {
        if (!restauranteSeleccionado) return;

        const timer = setTimeout(() => {
            queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
        }, 100);

        return () => clearTimeout(timer);
    }, [restauranteSeleccionado, queryClient]);

    const restaurantData = sucursales.map((sucursal) => ({
        value: `${sucursal.suc_id}-${sucursal.neg_id}`,
        label: sucursal.suc_nom,
    }));

    const handleRestaurantChange = (restaurantId: number | string) => {
        if (!restaurantId) {
            setRestauranteSeleccionado(null);
            queryClient.removeQueries({ queryKey: ['codigos_promocionales'] });
            return;
        }

        const [sucId, negId] = String(restaurantId).split('-');
        const sucursal = sucursales.find(s =>
            Number(s.suc_id) === Number(sucId) && Number(s.neg_id) === Number(negId)
        );
        setRestauranteSeleccionado(sucursal || null);

        if (sucursal) {
            queryClient.invalidateQueries({
                queryKey: ['codigos_promocionales', sucursal.neg_id, sucursal.suc_id]
            });
            queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
            queryClient.invalidateQueries({ queryKey: ['transacciones'] });
        }
    };

    const goToCredencials = () => router.push('/perfil/credenciales');
    const goToPerfil = () => router.push('/perfil');
    const goToExplorar = () => router.push('/explorar');

    const handleGiftClick = () => {
        openBirthdayModal("birthday-gift");
    };

    const hasCriticalError = clienteError || !cliente;

    if (hasCriticalError) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-center text-red-500">
                    <p>Error al cargar los datos del usuario</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <HeroMobile
                loadedSections={loadedSections}
                restauranteSeleccionado={restauranteSeleccionado}
                tarjetaActual={tarjetaActual}
                clienteNombre={cliente.cli_nom}
                nombreCompleto={nombreCompleto}
                mostrarCopyExplorar={mostrarCopyExplorar}
                tituloBloqueMarcas={tituloBloqueMarcas}
                sucursalesSlider={sucursalesSlider}
                restaurantData={restaurantData}
                sucursalesLoading={sucursalesLoading}
                sucursalesError={sucursalesError}
                goToPerfil={goToPerfil}
                goToCredencials={goToCredencials}
                handleGiftClick={handleGiftClick}
                handleRestaurantChange={handleRestaurantChange}
                goToExplorar={goToExplorar}
            />
            <HeroDesktop
                loadedSections={loadedSections}
                restauranteSeleccionado={restauranteSeleccionado}
                tarjetaActual={tarjetaActual}
                tituloBloqueMarcas={tituloBloqueMarcas}
                descripcionBloqueMarcas={descripcionBloqueMarcas}
                mostrarCopyExplorar={mostrarCopyExplorar}
                goToExplorar={goToExplorar}
                sucursalesSlider={sucursalesSlider}
                sucursalesCount={sucursales.length}
                restaurantData={restaurantData}
                sucursalesLoading={sucursalesLoading}
                sucursalesError={sucursalesError}
                handleRestaurantChange={handleRestaurantChange}
            />
        </>
    );
}
