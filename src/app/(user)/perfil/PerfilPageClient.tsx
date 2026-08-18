"use client";

import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import PerfilItemCard from "@/components/PerfilItemCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import { UserIdentityMark } from "@/components/ui/UserIdentityMark";
import { User, Store, Ticket, History, UserCircle, LogOut, MapPin } from "lucide-react";
import { useUserProfile } from "@/hooks/userProfile";
import { useAuth } from "@/context/AuthContext";
import { useModalStore } from "@/stores/useModalStore";
import toast from "react-hot-toast";
import { useLocations } from "@/hooks/useLocations";
import { useMemo } from "react";
import PerfilPageHero from "@/app/(user)/perfil/PerfilPageHero";
import ProfileCompletionCard from "@/app/(user)/perfil/ProfileCompletionCard";
// import LegalSupportCard from "@/app/(user)/perfil/LegalSupportCard";
import { panelToolbarBtnClass } from "@/lib/ui/panelChrome";
import { cn } from "@/utils/utils";

export default function PerfilPageClient() {
    const {
        userData: usuario,
        nombreCompleto,
        nombre,
        apellido,
        username,
        cliId,
        email,
        celular,
        fechaNacimiento,
    } = useUserProfile();
    const openModal = useModalStore((state) => state.openModal);
    const { getLocalidadById } = useLocations();
    const { logout } = useAuth();

    const localidadInfo = useMemo(() => {
        if (!usuario?.usu_loc_id || usuario.usu_loc_id === 9999) return null;
        const localidad = getLocalidadById(usuario.usu_loc_id);
        const name = localidad?.loc_nom?.trim().toLowerCase();
        if (!name || name === "no especificado" || name === "no especificada") return null;
        return localidad;
    }, [usuario?.usu_loc_id, getLocalidadById]);

    const displayName = nombreCompleto || "Usuario";

    const completionItems = [
        { key: "phone", label: "Teléfono", completed: Boolean(celular) },
        { key: "birthDate", label: "Fecha de nacimiento", completed: Boolean(fechaNacimiento) },
        { key: "location", label: "Localidad", completed: Boolean(localidadInfo?.loc_nom) },
    ];

    const handleOpenCuponModal = () => {
        openModal("cupon-puntos");
    };

    if (!usuario) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <p className="text-lg text-[var(--lp-color-text-secondary)]">
                    Cargando perfil...
                </p>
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
                nombre={nombre}
                apellido={apellido}
                nombreCompleto={displayName}
                username={username}
                cliId={cliId}
                email={email}
                localidad={localidadInfo?.loc_nom}
                onOpenCuponModal={handleOpenCuponModal}
            />

            {/* Desktop */}
            <div className="hidden w-full space-y-5 md:block">
                <GradientCard>
                    <div className="flex flex-col gap-5">
                        <div className="flex items-center gap-3">
                            <BackButton />
                            <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                Mi perfil
                            </h1>
                        </div>

                        <div className="flex items-center gap-5">
                            <UserIdentityMark
                                nombre={nombre}
                                apellido={apellido}
                                nombreCompleto={displayName}
                                username={username}
                                email={email}
                                cliId={cliId}
                                size={80}
                                tone="surface"
                                nameClassName="text-xl"
                            />
                            <div className="min-w-0 flex-1">
                                {localidadInfo?.loc_nom ? (
                                    <span className="inline-flex items-center gap-1 text-sm text-[var(--lp-color-text-secondary)]">
                                        <MapPin className="size-3.5 shrink-0" />
                                        {localidadInfo.loc_nom}
                                    </span>
                                ) : null}
                                <div className="mt-3">
                                    <button
                                        type="button"
                                        onClick={handleOpenCuponModal}
                                        className={cn(panelToolbarBtnClass("primary"), "gap-1.5")}
                                    >
                                        <Ticket className="size-4 shrink-0" />
                                        Tengo un código de puntos!
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </GradientCard>

                <GradientCard>
                    <h3 className="mb-4 text-base font-semibold text-[var(--lp-color-text)]">
                        Accesos rápidos
                    </h3>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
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
                            url="/explorar?mine=1"
                        />
                        <PerfilItemCard
                            compact
                            text="Ver historial"
                            icon={History}
                            url="/perfil/historial-canjes"
                        />
                    </div>
                </GradientCard>

                <GradientCard>
                    <ProfileCompletionCard items={completionItems} />
                </GradientCard>

                <GradientCard>
                    <h3 className="mb-4 text-base font-semibold text-[var(--lp-color-text)]">
                        Cuenta
                    </h3>
                    <div className="space-y-3">
                        <PerfilItemCard
                            text="Mis datos personales"
                            icon={UserCircle}
                            url="/perfil/datos"
                        />
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-3 text-left transition-colors hover:border-[var(--lp-color-danger-border)] hover:bg-[var(--lp-color-danger-surface)] md:p-4"
                        >
                            <span className="flex shrink-0 items-center justify-center rounded-full bg-[var(--lp-color-danger-surface)] p-2 text-[var(--lp-color-danger)] md:p-2.5">
                                <LogOut className="size-[18px] md:size-5" strokeWidth={2} />
                            </span>
                            <span className="text-sm font-medium text-[var(--lp-color-danger)] md:text-base">
                                Cerrar sesión
                            </span>
                        </button>
                    </div>
                </GradientCard>

                {/* <GradientCard>
                    <LegalSupportCard />
                </GradientCard> */}
            </div>

            {/* Mobile — sin cambios de layout */}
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
                                url="/explorar?mine=1"
                            />
                            <PerfilItemCard
                                compact
                                text="Ver historial"
                                icon={History}
                                url="/perfil/historial-canjes"
                            />
                        </div>
                    </Section>

                    <Section>
                        <ProfileCompletionCard items={completionItems} />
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
                                className="flex w-full items-center gap-2 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-3 text-left transition-colors hover:border-[var(--lp-color-danger-border)] hover:bg-[var(--lp-color-danger-surface)]"
                            >
                                <span className="flex shrink-0 items-center justify-center rounded-full bg-[var(--lp-color-danger-surface)] p-2 text-[var(--lp-color-danger)]">
                                    <LogOut className="size-[18px]" strokeWidth={2} />
                                </span>
                                <span className="text-sm font-medium text-[var(--lp-color-danger)]">
                                    Cerrar sesión
                                </span>
                            </button>
                        </div>
                    </Section>

                    {/* <Section>
                        <LegalSupportCard />
                    </Section> */}
                </MobileLayout>
            </div>
        </>
    );
}
