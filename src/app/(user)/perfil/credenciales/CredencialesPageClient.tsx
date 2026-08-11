"use client";

import CredencialRest from "@/components/CredencialRest";
import HeroLayout from "@/components/layouts/HeroLayout";
import MobileLayout from "@/components/layouts/MobileLayout";
import GradientCard from "@/components/GradientCard";
import Section from "@/components/Section";
import BackButton from "@/components/ui/buttons/BackButton";
import SpinnerLoader from "@/components/ui/SpinerLoader";
import { useUserProfile } from "@/hooks/userProfile";
import { useTarjetas } from "@/hooks/useTarjetas";
import { CreditCard, Store } from "lucide-react";
import { useMemo } from "react";

export default function CredencialesPageClient() {
    const { tarjetas, loading, error } = useTarjetas();
    const { userData, clienteData, nombre, nombreCompleto } = useUserProfile();

    const comerciosCount = useMemo(
        () => new Set(tarjetas.map((t) => t.neg_id)).size,
        [tarjetas]
    );
    const activasCount = useMemo(
        () =>
            tarjetas.filter((t) => {
                // Listado /tarjetas/1: si el campo no viene, asumir activa.
                if (t.tar_activa === undefined || t.tar_activa === null) return true;
                return Number(t.tar_activa) === 1;
            }).length,
        [tarjetas]
    );

    const displayName = nombreCompleto || clienteData?.cli_nom || nombre || "Usuario";

    if (!userData || loading || error) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <SpinnerLoader />
            </div>
        );
    }

    const clientePayload = {
        cli_id: clienteData?.cli_id ?? 0,
        cli_nom: clienteData?.cli_nom ?? nombre,
        cli_ape: clienteData?.cli_ape ?? "",
        cli_dni: clienteData?.cli_dni ?? userData.usu_dni ?? "",
        cli_fec_nac: clienteData?.cli_fec_nac ?? "",
    };

    return (
        <>
            <div className="md:hidden">
                <HeroLayout>
                    <div className="flex w-full items-center justify-between">
                        <BackButton />
                    </div>
                    <div className="flex w-full flex-col items-center gap-1">
                        <p className="text-sm text-white/75">{displayName}</p>
                        <h2 className="text-2xl font-semibold text-white">Credenciales</h2>
                    </div>
                    <div
                        data-hero-expand
                        className="grid w-full grid-cols-2 gap-2 pt-1"
                    >
                        <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2">
                            <CreditCard className="size-4 shrink-0 text-white" aria-hidden />
                            <div className="min-w-0">
                                <p className="text-[10px] text-white/70">Activas</p>
                                <p className="text-sm font-bold text-white">{activasCount}</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2">
                            <Store className="size-4 shrink-0 text-white" aria-hidden />
                            <div className="min-w-0">
                                <p className="text-[10px] text-white/70">Comercios</p>
                                <p className="text-sm font-bold text-white">{comerciosCount}</p>
                            </div>
                        </div>
                    </div>
                </HeroLayout>
            </div>

            <div className="hidden md:block">
                <div className="space-y-6">
                    <GradientCard>
                        <div className="flex flex-col items-start gap-4">
                            <BackButton />
                            <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                                Credenciales
                            </h1>
                        </div>
                    </GradientCard>

                    <GradientCard>
                        <div className="flex items-center gap-6">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)]">
                                <CreditCard size={28} className="text-[var(--lp-color-action-primary)]" />
                            </div>
                            <div className="flex-1">
                                <h2 className="mb-1 text-xl font-semibold text-[var(--lp-color-text)]">
                                    {tarjetas.length} Credencial
                                    {tarjetas.length !== 1 ? "es" : ""}
                                </h2>
                                <p className="text-sm text-[var(--lp-color-text-secondary)]">
                                    {activasCount} activas · {comerciosCount} comercios
                                </p>
                            </div>
                        </div>
                    </GradientCard>
                </div>
            </div>

            <MobileLayout>
                {tarjetas.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="rounded-full bg-gray-50 p-6">
                            <CreditCard className="h-12 w-12 text-gray-400" />
                        </div>
                        <h3 className="mb-2 text-lg font-semibold text-gray-700">
                            Todavía no tenés credenciales
                        </h3>
                        <p className="max-w-md text-sm text-gray-500">
                            Explorá comercios y adherite para obtener tu tarjeta de fidelidad.
                        </p>
                    </div>
                ) : (
                    <Section>
                        <div className="grid w-full grid-cols-1 justify-items-stretch gap-4 sm:grid-cols-2 sm:justify-items-start lg:grid-cols-3 xl:grid-cols-4">
                            {tarjetas.map((t) => (
                                <CredencialRest
                                    key={t.tar_id}
                                    tarjeta={t}
                                    cliente={clientePayload}
                                />
                            ))}
                        </div>
                    </Section>
                )}
            </MobileLayout>
        </>
    );
}
