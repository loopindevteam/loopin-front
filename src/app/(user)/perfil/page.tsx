"use client";
// import ConfigMenu from "@/components/ConfigMenu";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import PerfilItemCard from "@/components/PerfilItemCard";
import PerfilStaticCard from "@/components/PerfilStaticCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import Icon from "@/components/ui/Icon";
// import { useConfigStore } from "@/stores/useConfigStore";
import { useCanjes } from "@/hooks/useCanjes";
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- usado en bloque ajustes comentado
import { User, Store, Mail, PhoneCall, Ticket, Settings, History, Gift, WalletCards, UserCheck, MapPin } from "lucide-react";
import { useUserProfile } from "@/hooks/userProfile";
import { useAuth } from "@/context/AuthContext";
import Button from "@/components/ui/buttons/Button";
import { useModalStore } from "@/stores/useModalStore";
import toast from "react-hot-toast";
import { useLocations } from "@/hooks/useLocations";
import { useMemo } from "react";

export default function Page() {
    // const { toggle } = useConfigStore();
    const { userData: usuario } = useUserProfile();
    const openModal = useModalStore((state) => state.openModal);
    const { getProvinciaById, getLocalidadById } = useLocations();

    /* eslint-disable @typescript-eslint/no-unused-vars -- usados en bloque KPIs comentado */
    const {
        estadisticas,
        loadingCliente,
        errorCliente,
        canjesCliente
    } = useCanjes({
        tipoVista: 'cliente',
        enabled: true
    });
    /* eslint-enable @typescript-eslint/no-unused-vars */

    const { logout } = useAuth();

    // Obtener información de localidad y provincia (hooks antes de cualquier return)
    const localidadInfo = useMemo(() => {
        if (!usuario?.usu_loc_id) return null;
        return getLocalidadById(usuario.usu_loc_id);
    }, [usuario?.usu_loc_id, getLocalidadById]);

    // Reservado para cuando se descomente el bloque de FormInput (Localidad/Provincia)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _provinciaInfo = useMemo(() => {
        if (!localidadInfo?.pro_id) return null;
        return getProvinciaById(localidadInfo.pro_id);
    }, [localidadInfo?.pro_id, getProvinciaById]);

    const handleOpenCuponModal = () => {
        openModal("cupon-puntos");
    };

    if (!usuario) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p className="text-gray-500 text-lg">Cargando perfil...</p>
            </div>
        );
    }

    const handleLogout = () => {
        const toastId = toast.loading("Cerrando sesión...");
        setTimeout(() => {
            toast.success("Cierre de sesión exitoso", { id: toastId });
            logout();
        }, 1300);
    }

    // Para KPIs comentados más abajo
    const totalCanjes = canjesCliente.length; // eslint-disable-line @typescript-eslint/no-unused-vars

    // console.log(usuario);

    return (
        <>
            {/* <ConfigMenu /> */}
            {/* VERSIÓN MÓVIL - Funcionalidad completa */}
            <div className="md:hidden">
                <HeroLayout>
                    {/* Arriba */}
                    <div className="flex items-center justify-between w-full">
                        <BackButton />
                        <span className="flex items-center justify-center gap-2">
                            {/* <Icon name="settings" onClick={toggle} /> */}
                            <Icon
                                name="logout"
                                onClick={handleLogout}
                                backgroundColor="var(--rose)"
                            />
                        </span>
                    </div>
                    <div className="flex items-center flex-col gap-3 w-full">
                        <img
                            src="/user-default.webp"
                            alt=""
                            className="h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-[var(--violet-100)] object-cover p-1.5 sm:p-2"
                        />
                        <div className="flex flex-col items-center justify-center px-1">
                            <h3 className="text-xl sm:text-2xl md:text-3xl font-medium text-white text-center leading-tight">
                                {usuario.cli_nom} {usuario.cli_ape}
                            </h3>
                        </div>
                        {/* KPIs comentados
                        <div className="flex items-center gap-1">
                            <h4 className="text-4xl font-bold text-white">
                                {loadingCliente ? "..." : totalCanjes}
                            </h4>
                            <p className="text-sm text-white/80">canjes totales</p>
                        </div>
                        */}
                        <Button
                            variant="light"
                            size="sm"
                            className="md:text-base md:px-4 md:py-2"
                            onClick={handleOpenCuponModal}
                        >
                            <Ticket className="size-5 md:size-6 shrink-0" />
                            Tengo un código!
                        </Button>
                    </div>
                </HeroLayout>
            </div>

            {/* VERSIÓN ESCRITORIO - Adaptado con cards */}
            <div className="hidden md:block">
                <div className="space-y-6">
                    {/* Header de navegación */}
                    <GradientCard>
                        <div className="flex items-center justify-between">
                            <div className="flex items-start gap-4 flex-col">
                                <BackButton />
                                <h1 className="text-[var(--violet)] text-2xl font-semibold">
                                    Mi Perfil
                                </h1>
                            </div>
                            {/* Ajustes deshabilitado
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={toggle}
                                    className="p-2 bg-white/70 rounded-lg hover:bg-white transition-colors border border-white/60"
                                >
                                    <Settings size={20} className="text-[var(--violet)]" />
                                </button>
                            </div>
                            */}
                        </div>
                    </GradientCard>

                    {/* Información del usuario */}
                    <GradientCard delay={0.1}>
                        <div className="flex items-center gap-4 md:gap-6">
                            <img
                                src="/user-default.webp"
                                alt="Perfil"
                                className="h-20 w-20 md:h-24 md:w-24 rounded-full bg-white/70 object-cover p-2.5 md:p-3 border border-white/60"
                            />
                            <div className="flex-1 min-w-0">
                                <h2 className="text-[var(--violet)] text-xl md:text-2xl font-medium mb-2">
                                    {usuario.cli_nom} {usuario.cli_ape}
                                </h2>
                                <Button variant="light" size="sm" className="md:text-base md:px-4 md:py-2" onClick={handleOpenCuponModal}>
                                    <Ticket className="size-5 md:size-6 shrink-0" />
                                    Tengo un código!
                                </Button>
                            </div>
                        </div>
                    </GradientCard>
                </div>
            </div>

            {/* Contenido con padding solo en móvil */}
            <MobileLayout>
                <Section>
                    {/* KPIs - Actividad de Canjes (comentado)
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-gray-800 mb-4">
                            Actividad de Canjes
                        </h3>
                        {loadingCliente ? (
                            <div className="bg-gray-100 rounded-lg p-6 text-center">
                                <p className="text-gray-500">Cargando estadísticas...</p>
                            </div>
                        ) : errorCliente ? (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                <p className="text-red-600 text-sm">
                                    Error al cargar el historial de canjes
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="border text-[var(--violet-200)] rounded-lg p-4">
                                    <div className="flex items-center gap-3">
                                        <TrendingUp
                                            size={24}
                                            className="text-[var(--violet-200)]"
                                        />
                                        <div>
                                            <p className="text-2xl font-bold text-[var(--violet-200)]">
                                                {totalCanjes}
                                            </p>
                                            <p className="text-[var(--violet-200)] text-sm">
                                                Canjes totales
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border text-[var(--violet-200)] rounded-lg p-4">
                                    <div className="flex items-center gap-3">
                                        <Ticket size={24} className="text-[var(--violet-200)]" />
                                        <div>
                                            <p className="text-2xl font-bold text-[var(--violet-200)]">
                                                {estadisticas.canjesEncargado}
                                            </p>
                                            <p className="text-[var(--violet-200)] text-sm">
                                                Por puntos
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="border text-[var(--violet-200)] rounded-lg p-4">
                                    <div className="flex items-center gap-3">
                                        <Gift size={24} className="text-[var(--violet-200)]" />
                                        <div>
                                            <p className="text-2xl font-bold text-[var(--violet-200)]">
                                                {estadisticas.canjesPromocion}
                                            </p>
                                            <p className="text-[var(--violet-200)] text-sm">
                                                Promocionales
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <Link href="/perfil/historial-canjes" className="block">
                                    <div className="bg-[var(--violet-50)] border border-[var(--violet-200)] rounded-lg p-4 hover:bg-[var(--violet-100)] transition-colors cursor-pointer h-full">
                                        <div className="flex items-center gap-3">
                                            <History size={24} className="text-[var(--violet)]" />
                                            <div>
                                                <p className="text-[var(--violet)] font-semibold">
                                                    Ver Historial
                                                </p>
                                                <p className="text-[var(--violet)] text-sm opacity-75">
                                                    Completo
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        )}
                    </div>
                    */}

                    {/* Acciones rápidas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 mb-4 md:mb-6">
                        <PerfilItemCard text="Tus cupones" icon={Ticket} url="/cupones" />
                        <PerfilItemCard
                            text="Credenciales"
                            icon={User}
                            url="/perfil/credenciales"
                        />
                        <PerfilItemCard
                            text="Tus comercios"
                            icon={Store}
                            url="/comercios"
                        />
                        <PerfilItemCard
                            text="Ver historial"
                            icon={History}
                            url="/perfil/historial-canjes"
                        />
                    </div>

                    {/* Información personal */}
                    <div className="space-y-3 md:space-y-4">
                        <h3 className="text-base md:text-lg font-semibold text-gray-800 mb-3 md:mb-4 hidden md:block">
                            Información personal
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                            <PerfilStaticCard
                                label="Username"
                                value={usuario.usu_username}
                                icon={UserCheck}
                            />
                            <PerfilStaticCard
                                label="Nombre"
                                value={usuario.cli_nom}
                                icon={User}
                            />
                            <PerfilStaticCard
                                label="Apellido"
                                value={usuario.cli_ape}
                                icon={User}
                            />
                            <PerfilStaticCard
                                label="DNI"
                                value={usuario.usu_dni}
                                icon={WalletCards}
                            />
                            <PerfilStaticCard
                                label="Email"
                                value={usuario.usu_mail}
                                icon={Mail}
                            />
                            <PerfilStaticCard
                                label="Fecha de nacimiento"
                                value={usuario.cli_fec_nac}
                                icon={Gift}
                            />
                            <PerfilStaticCard
                                label="Teléfono"
                                value={usuario.usu_cel}
                                icon={PhoneCall}
                            />
                            <PerfilStaticCard label="Ubicación" value={usuario.loc_nom} icon={MapPin} />
                        </div>

                        {/* Campos adicionales como inputs deshabilitados - no renderizar para evitar duplicar data
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <FormInput
                                label="Username"
                                value={usuario.usu_username || ""}
                                icon={<AtSign size={18} />}
                                disabled
                            />
                            <FormInput
                                label="Celular"
                                value={usuario.usu_cel || ""}
                                icon={<PhoneCall size={18} />}
                                disabled
                            />
                            <FormInput
                                label="Localidad"
                                value={localidadInfo?.loc_nom || usuario.loc_nom || ""}
                                icon={<MapPin size={18} />}
                                disabled
                            />
                            <FormInput
                                label="Provincia"
                                value={_provinciaInfo?.pro_nom || ""}
                                icon={<Building size={18} />}
                                disabled
                            />
                        </div>
                        */}
                    </div>
                </Section>
            </MobileLayout>
        </>
    );
}