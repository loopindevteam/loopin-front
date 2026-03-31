"use client";

import 'swiper/css';
import 'swiper/css/autoplay';
import { Store, MapPin, Users, StarIcon } from "lucide-react";
import Icon from "./ui/Icon";
import { Select } from './ui/inputs/Select';
import TextShadow from "./ui/textShadow";
import HeroLayout from './layouts/HeroLayout';
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from 'next/navigation';
import GradientCard from './GradientCard';
import { useSucursalesSlider } from '@/data/marcasSlider';
import { MarcaSliderItem } from './MarcaSliderItem';
import { useUserProfile } from '@/hooks/userProfile';
import { useSucursales, useSucursalesCliente } from '@/hooks/useSucursales';
import { useTarjetas } from '@/hooks/useTarjetas';
import { useRestauranteSeleccionadoStore } from '@/stores/useRestaurantSeleccionado';
import PuntosCounter from './PuntosCounter';
import { useQueryClient } from '@tanstack/react-query';
import { useModalStore } from '@/stores/useModalStore';
import { Sucursal } from '@/types/sucursal';
import { MarcaSliderItemDesktop } from './MarcaSliderItemDesktop';

// Configuración unificada de animaciones
const ANIMATION_CONFIG = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    stagger: 0.15
};

const createStaggeredVariant = (delay: number) => ({
    initial: ANIMATION_CONFIG.initial,
    animate: ANIMATION_CONFIG.animate,
    transition: {
        ...ANIMATION_CONFIG.transition,
        delay: delay * ANIMATION_CONFIG.stagger
    }
});

// Componente Skeleton simple
const SkeletonBox = ({ className = "", rounded = "rounded-lg" }) => (
    <div className={`bg-white/20 animate-pulse ${rounded} ${className}`} />
);

export default function Hero() {
    const router = useRouter();
    const queryClient = useQueryClient();

    // Estados de carga individual para cada sección
    const [loadedSections, setLoadedSections] = useState({
        userData: false,
        brands: false,
        select: false,
        restaurantHeader: false,
        desktopCards: false
    });

    // Hooks de datos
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
        error: tarjetasError,
        refresh: refreshTarjetas
    } = useTarjetas({
        enabled: true,
        activas: true
    });

    const restauranteSeleccionado = useRestauranteSeleccionadoStore(s => s.restauranteSeleccionado);
    const setRestauranteSeleccionado = useRestauranteSeleccionadoStore(s => s.setRestauranteSeleccionado);
    const openBirthdayModal = useModalStore(state => state.openModal);

    const sucursalesSlider: Sucursal[] = useSucursalesSlider(sucursalesTotales, 15000);

    /** Pocas o ninguna sucursal adherida: copy que incentiva explorar y adherirse (opción A). */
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
        const loadProgressively = async () => {
            // 1. Cargar datos del usuario (300ms)
            if (cliente && !clienteLoading && !clienteError) {
                setTimeout(() => {
                    setLoadedSections(prev => ({ ...prev, userData: true }));
                }, 300);
            }

            // 2. Cargar marcas (600ms) - CAMBIAR ESTA CONDICIÓN
            if (sucursalesSlider.length > 0) {
                setTimeout(() => {
                    setLoadedSections(prev => ({ ...prev, brands: true }));
                }, 600);
            }
        };

        loadProgressively();
    }, [cliente, clienteLoading, clienteError, sucursalesSlider]);

    useEffect(() => {
        if (sucursales.length > 0 && !sucursalesLoading && !sucursalesError) {
            setTimeout(() => {
                setLoadedSections(prev => ({ ...prev, select: true }));
            }, 900);
        }
    }, [sucursales, sucursalesLoading, sucursalesError]);

    useEffect(() => {
        if (restauranteSeleccionado && tarjetaActual && !tarjetasLoading) {
            setTimeout(() => {
                setLoadedSections(prev => ({
                    ...prev,
                    restaurantHeader: true,
                    desktopCards: true
                }));
            }, 1200);
        } else {
            // Reset cuando se deselecciona
            setLoadedSections(prev => ({
                ...prev,
                restaurantHeader: false,
                desktopCards: false
            }));
        }
    }, [restauranteSeleccionado, tarjetaActual, tarjetasLoading]);

    useEffect(() => {
        if (restauranteSeleccionado) {
            setTimeout(() => {
                queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
            }, 100);
        }
    }, [restauranteSeleccionado?.suc_id, queryClient]);

    // Preparar datos para el Select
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

    // Funciones de navegación
    const goToCredencials = () => router.push('/perfil/credenciales');
    const goToPerfil = () => router.push('/perfil');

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
            {/* VERSIÓN MÓVIL */}
            <div className="mb-4 md:hidden">
                <AnimatePresence>
                    {loadedSections.restaurantHeader &&
                        restauranteSeleccionado &&
                        tarjetaActual && (
                            <motion.div
                                className="fixed top-0 left-1/2 -translate-x-1/2 w-[50%] max-w-md bg-[var(--violet)] rounded-b-3xl z-50 flex flex-col items-center justify-center shadow-xl pb-3 z-999"
                                initial={{ opacity: 0, y: -40 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -40 }}
                                transition={ANIMATION_CONFIG.transition}
                            >
                                <h4 className="mt-3 flex items-center gap-2 text-lg font-bold text-white">
                                    <StarIcon className="h-3.5 w-3.5 text-yellow-300" />
                                    <PuntosCounter
                                        tarjetaActual={tarjetaActual}
                                        restauranteSeleccionado={restauranteSeleccionado}
                                    >
                                        {(points) => <span>{points} puntos</span>}
                                    </PuntosCounter>
                                </h4>
                                <p className="text-xs text-white/90">
                                    en {restauranteSeleccionado.suc_nom}
                                </p>
                            </motion.div>
                        )}
                </AnimatePresence>

                <HeroLayout
                    className={`${loadedSections.restaurantHeader ? "pt-24" : ""
                        } transition-all duration-300`}
                >
                    {/* Header con usuario */}
                    <motion.div
                        className="flex items-center flex-col justify-between w-full gap-2"
                        {...createStaggeredVariant(0)}
                    >
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-2">
                                {loadedSections.userData ? (
                                    <div className="flex items-center gap-2 cursor-pointer hover:scale-103 transition-transform duration-200" onClick={goToPerfil}>
                                        <motion.img
                                            src="/user-default.webp"
                                            alt="perfil del usuario"
                                            className="size-12 rounded-full bg-[var(--violet-100)] p-1.5 sm:size-14 sm:p-2"
                                            initial={{ scale: 0.8, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            transition={{ duration: 0.4 }}
                                        />
                                        <div className="flex flex-col items-start justify-center">
                                            <p className="text-xs text-[var(--violet-100)]">
                                                ¡Bienvenido
                                            </p>
                                            <motion.h1
                                                className="text-xl font-bold text-[var(--white)] sm:text-2xl"
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ duration: 0.5, delay: 0.2 }}
                                            >
                                                {cliente.cli_nom || nombreCompleto || "Usuario"}!
                                            </motion.h1>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <SkeletonBox className="size-12" rounded="rounded-full" />
                                        <div className="flex flex-col gap-1">
                                            <SkeletonBox className="h-3 w-16" />
                                            <SkeletonBox className="h-5 w-28" />
                                        </div>
                                    </>
                                )}
                            </div>
                            <span className="flex items-center justify-center gap-2">
                                {loadedSections.userData ? (
                                    <>
                                        <Icon
                                            name="idcard"
                                            onClick={goToCredencials}
                                            backgroundColor="var(--violet-200)"
                                        />
                                        <Icon
                                            name="gift"
                                            onClick={handleGiftClick}
                                            backgroundColor="var(--rose)"
                                        />
                                    </>
                                ) : (
                                    <>
                                        <SkeletonBox
                                            className="w-10 h-10"
                                            rounded="rounded-full"
                                        />
                                        <SkeletonBox
                                            className="w-10 h-10"
                                            rounded="rounded-full"
                                        />
                                    </>
                                )}
                            </span>
                        </div>
                    </motion.div>

                    {/* Sección de marcas */}
                    <motion.div
                        className="flex w-full flex-col items-start justify-between gap-4"
                        {...createStaggeredVariant(1)}
                    >
                        {loadedSections.brands ? (
                            <>
                                {mostrarCopyExplorar ? (
                                    <div className="flex w-full flex-col gap-1">
                                        <TextShadow>{tituloBloqueMarcas}</TextShadow>
                                        <p className="max-w-md text-sm leading-snug text-white/85">
                                            {descripcionBloqueMarcas}
                                        </p>
                                    </div>
                                ) : (
                                    <TextShadow>{tituloBloqueMarcas}</TextShadow>
                                )}
                                <div className="relative w-full overflow-hidden">
                                    <motion.div
                                        className="flex animate-marquee whitespace-nowrap"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ duration: 0.5 }}
                                    >
                                        {sucursalesSlider.map((sucursal, i) => (
                                            <MarcaSliderItem
                                                key={`${sucursal.suc_id}-${i}`}
                                                marca={sucursal}
                                            />
                                        ))}
                                    </motion.div>
                                </div>
                            </>
                        ) : (
                            <>
                                <SkeletonBox className="h-5 w-32" />
                                <div className="relative w-full overflow-hidden">
                                    <div className="flex space-x-3">
                                        {[...Array(4)].map((_, i) => (
                                            <SkeletonBox
                                                key={i}
                                                className="h-10 w-16 flex-shrink-0"
                                                rounded="rounded-xl"
                                            />
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </motion.div>

                    {/* Select de restaurante */}
                    <motion.div className="w-full" {...createStaggeredVariant(2)}>
                        {loadedSections.select ? (
                            <Select
                                label="Seleccione un comercio"
                                name="restaurante"
                                options={restaurantData}
                                icon={<Store size={18} />}
                                placeholder="Seleccionar comercio"
                                value={
                                    restauranteSeleccionado
                                        ? `${restauranteSeleccionado.suc_id}-${restauranteSeleccionado.neg_id}`
                                        : ""
                                }
                                onCustomChange={handleRestaurantChange}
                            />
                        ) : sucursalesLoading ? (
                            <div className="w-full">
                                <SkeletonBox className="w-32 h-4 mb-2" />
                                <SkeletonBox className="w-full h-12" rounded="rounded-lg" />
                            </div>
                        ) : sucursalesError ? (
                            <div className="w-full p-4 bg-red-500/20 rounded-lg border border-red-500/30">
                                <p className="text-red-300 text-sm">
                                    Error al cargar comercios
                                </p>
                            </div>
                        ) : null}
                    </motion.div>
                </HeroLayout>
            </div>

            {/* VERSIÓN ESCRITORIO */}
            <div className="hidden md:block">
                <motion.div
                    className="space-y-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                >
                    {/* Card de marcas */}
                    <motion.div {...createStaggeredVariant(0)}>
                        <GradientCard delay={0}>
                            {loadedSections.brands ? (
                                <>
                                    <div className="mb-3">
                                        <h3 className="mb-1 text-base font-bold text-[var(--violet)] sm:text-lg">
                                            {tituloBloqueMarcas}
                                        </h3>
                                        <p className="text-xs text-gray-600 sm:text-sm">
                                            {descripcionBloqueMarcas}
                                        </p>
                                    </div>

                                    <MarcaSliderItemDesktop sucursalesSlider={sucursalesSlider} />

                                    <div className="mt-3 text-center">
                                        <p className="text-xs text-gray-600 sm:text-sm">
                                            {Math.floor(sucursalesSlider.length / 2)} comercios
                                            disponibles
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="mb-3">
                                        <SkeletonBox className="mb-1.5 h-5 w-40" />
                                        <SkeletonBox className="h-3 w-full" />
                                    </div>

                                    <div className="relative w-full overflow-hidden rounded-xl border border-white/60 bg-white/70 p-3">
                                        <div className="flex space-x-3">
                                            {[...Array(6)].map((_, i) => (
                                                <div key={i} className="w-32 flex-shrink-0 px-2 sm:w-36 sm:px-3">
                                                    <div className="rounded-xl border border-gray-100 bg-white p-2 shadow-sm">
                                                        <SkeletonBox className="h-6 w-full" />
                                                    </div>
                                                    <SkeletonBox className="mt-1.5 h-2.5 w-full" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="mt-3 text-center">
                                        <SkeletonBox className="mx-auto h-3 w-28" />
                                    </div>
                                </>
                            )}
                        </GradientCard>
                    </motion.div>

                    {loadedSections.select && (
                        <motion.div {...createStaggeredVariant(1)}>
                            <GradientCard delay={0}>
                                <div className="mb-3">
                                    <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-[var(--violet)] sm:text-lg">
                                        <Store size={20} className="shrink-0" />
                                        Seleccionar comercio
                                    </h2>
                                    <p className="text-xs text-gray-600 sm:text-sm">
                                        Elige el comercio donde quieres acumular puntos
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/60 bg-white/70 p-3">
                                    {loadedSections.select ? (
                                        <Select
                                            label="Seleccione un comercio"
                                            name="restaurante"
                                            options={restaurantData}
                                            icon={<Store size={18} />}
                                            placeholder="Seleccionar comercio"
                                            value={
                                                restauranteSeleccionado
                                                    ? `${restauranteSeleccionado.suc_id}-${restauranteSeleccionado.neg_id}`
                                                    : ""
                                            }
                                            onCustomChange={handleRestaurantChange}
                                            variant="desktop"
                                        />
                                    ) : sucursalesLoading ? (
                                        <SkeletonBox className="w-full h-12" />
                                    ) : sucursalesError ? (
                                        <div className="w-full p-4 bg-red-500/20 rounded-lg border border-red-500/30">
                                            <p className="text-red-600 text-sm">
                                                Error al cargar comercios
                                            </p>
                                        </div>
                                    ) : null}
                                </div>
                            </GradientCard>
                        </motion.div>
                    )}

                    {/* Cards de información del restaurante */}
                    {loadedSections.desktopCards &&
                        restauranteSeleccionado &&
                        tarjetaActual && (
                            <motion.div
                                className="grid grid-cols-1 gap-3 pb-3 md:grid-cols-3"
                                {...createStaggeredVariant(2)}
                            >
                                <motion.div
                                    whileHover={{
                                        y: -2,
                                        transition: { duration: 0.2 },
                                    }}
                                >
                                    <PuntosCounter
                                        tarjetaActual={tarjetaActual}
                                        restauranteSeleccionado={restauranteSeleccionado}
                                        variant="desktop"
                                    />
                                </motion.div>

                                <motion.div
                                    className="rounded-xl bg-[var(--violet-50)] p-4 text-[var(--violet)] shadow-lg transition-all duration-200 hover:shadow-xl"
                                    whileHover={{
                                        y: -2,
                                        transition: { duration: 0.2 },
                                    }}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--violet)]">
                                            <MapPin className="h-5 w-5 text-white" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-base font-bold">
                                                {restauranteSeleccionado.suc_nom}
                                            </h3>
                                            <p className="text-xs text-[var(--violet-200)]">
                                                Comercio activo
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>

                                <motion.div
                                    className="rounded-xl bg-[var(--violet-50)] p-4 text-[var(--violet)] shadow-lg transition-all duration-200 hover:shadow-xl"
                                    whileHover={{
                                        y: -2,
                                        transition: { duration: 0.2 },
                                    }}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--violet-200)]">
                                            <Users className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold">
                                                {sucursales.length}
                                            </h3>
                                            <p className="text-xs text-[var(--violet-200)]">
                                                Comercios disponibles
                                            </p>
                                        </div>
                                    </div>
                                </motion.div>
                            </motion.div>
                        )}
                </motion.div>
            </div>
        </>
    );
}