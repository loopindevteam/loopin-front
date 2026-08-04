"use client";

import Image from "next/image";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import PerfilItemCard from "@/components/PerfilItemCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import Button from "@/components/ui/buttons/Button";
import { User, Store, Ticket, History, UserCircle, LogOut, MapPin } from "lucide-react";
import { useUserProfile } from "@/hooks/userProfile";
import { useAuth } from "@/context/AuthContext";
import { useModalStore } from "@/stores/useModalStore";
import toast from "react-hot-toast";
import { useLocations } from "@/hooks/useLocations";
import { useMemo } from "react";
import PerfilPageHero from "@/app/(user)/perfil/PerfilPageHero";

export default function PerfilPageClient() {
    const { userData: usuario, nombreCompleto, email } = useUserProfile();
    const openModal = useModalStore((state) => state.openModal);
    const { getLocalidadById } = useLocations();
    const { logout } = useAuth();

    const localidadInfo = useMemo(() => {
        if (!usuario?.usu_loc_id) return null;
        return getLocalidadById(usuario.usu_loc_id);
    }, [usuario?.usu_loc_id, getLocalidadById]);

    const displayName = nombreCompleto || usuario?.usu_username || "Usuario";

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
    };

    return (
        <>
            <PerfilPageHero
                displayName={displayName}
                email={email}
                localidad={localidadInfo?.loc_nom}
                onOpenCuponModal={handleOpenCuponModal}
            />

            <div className="hidden md:block">
                <div className="space-y-6">
                    <GradientCard>
                        <div className="flex items-center justify-between">
                            <div className="flex items-start gap-4 flex-col">
                                <BackButton />
                                <h1 className="text-[var(--violet)] text-2xl font-semibold">
                                    Mi perfil
                                </h1>
                            </div>
                        </div>
                    </GradientCard>

                    <GradientCard delay={0.1}>
                        <div className="flex items-center gap-4 md:gap-6">
                            <Image
                                src="/user-default.webp"
                                alt="Perfil"
                                width={96}
                                height={96}
                                className="h-20 w-20 md:h-24 md:w-24 rounded-full bg-white/70 object-cover p-2.5 md:p-3 border border-white/60"
                            />
                            <div className="flex-1 min-w-0">
                                <h2 className="text-[var(--violet)] text-xl md:text-2xl font-medium">
                                    {displayName}
                                </h2>
                                {email && (
                                    <p className="text-[var(--gray-400)] text-sm mt-1 truncate">
                                        {email}
                                    </p>
                                )}
                                {localidadInfo?.loc_nom && (
                                    <span className="inline-flex items-center gap-1 text-sm text-[var(--gray-400)] mt-1">
                                        <MapPin className="size-3.5 shrink-0" />
                                        {localidadInfo.loc_nom}
                                    </span>
                                )}
                                <div className="mt-3">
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
                            </div>
                        </div>
                    </GradientCard>
                </div>
            </div>

            <div className="md:hidden">
                <MobileLayout>
                    <Section title="Accesos rápidos">
                        <div className="grid grid-cols-2 gap-3">
                            <PerfilItemCard compact text="Tus cupones" icon={Ticket} url="/cupones" />
                            <PerfilItemCard
                                compact
                                text="Credenciales"
                                icon={User}
                                url="/perfil/credenciales"
                            />
                            <PerfilItemCard
                                compact
                                text="Tus comercios"
                                icon={Store}
                                url="/comercios"
                            />
                            <PerfilItemCard
                                compact
                                text="Ver historial"
                                icon={History}
                                url="/perfil/historial-canjes"
                            />
                        </div>
                    </Section>

                    <Section title="Cuenta">
                        <div className="space-y-3">
                            <PerfilItemCard
                                text="Mis datos personales"
                                icon={UserCircle}
                                url="/perfil/datos"
                            />
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-transparent px-4 py-3 text-sm font-semibold text-[var(--rose)] transition-colors duration-200 hover:bg-red-50 hover:text-[var(--rose)]"
                            >
                                <LogOut className="size-4 shrink-0" />
                                Cerrar sesión
                            </button>
                        </div>
                    </Section>
                </MobileLayout>
            </div>

            <div className="hidden md:block space-y-6 mt-6">
                <GradientCard delay={0.2}>
                    <h3 className="text-lg font-semibold text-[var(--violet)] mb-4">
                        Accesos rápidos
                    </h3>
                    <div className="space-y-3 max-w-md">
                        <PerfilItemCard text="Tus cupones" icon={Ticket} url="/cupones" />
                        <PerfilItemCard
                            text="Credenciales"
                            icon={User}
                            url="/perfil/credenciales"
                        />
                        <PerfilItemCard text="Tus comercios" icon={Store} url="/comercios" />
                        <PerfilItemCard
                            text="Ver historial"
                            icon={History}
                            url="/perfil/historial-canjes"
                        />
                    </div>
                </GradientCard>

                <GradientCard delay={0.3}>
                    <h3 className="text-lg font-semibold text-[var(--violet)] mb-4">Cuenta</h3>
                    <div className="space-y-3 max-w-md">
                        <PerfilItemCard
                            text="Mis datos personales"
                            icon={UserCircle}
                            url="/perfil/datos"
                        />
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="w-full flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-transparent px-4 py-3 text-sm font-semibold text-[var(--rose)] transition-colors duration-200 hover:bg-red-50 hover:text-[var(--rose)]"
                        >
                            <LogOut className="size-4 shrink-0" />
                            Cerrar sesión
                        </button>
                    </div>
                </GradientCard>
            </div>
        </>
    );
}
