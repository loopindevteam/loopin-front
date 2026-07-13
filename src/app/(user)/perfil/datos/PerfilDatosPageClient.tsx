"use client";

import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import { useUserProfile } from "@/hooks/userProfile";
import { useLocations } from "@/hooks/useLocations";
import { useMemo } from "react";
import PerfilPersonalInfoSection from "@/app/(user)/perfil/PerfilPersonalInfoSection";
import PerfilDatosHeader from "@/app/(user)/perfil/datos/PerfilDatosHeader";

export default function PerfilDatosPageClient() {
    const { userData: usuario } = useUserProfile();
    const { getLocalidadById } = useLocations();

    const localidadInfo = useMemo(() => {
        if (!usuario?.usu_loc_id) return null;
        return getLocalidadById(usuario.usu_loc_id);
    }, [usuario?.usu_loc_id, getLocalidadById]);

    if (!usuario) {
        return (
            <div className="flex items-center justify-center min-h-[50vh]">
                <p className="text-gray-500 text-lg">Cargando perfil...</p>
            </div>
        );
    }

    return (
        <>
            <PerfilDatosHeader />

            <MobileLayout>
                <Section>
                    <PerfilPersonalInfoSection
                        usuario={usuario}
                        localidadNombre={localidadInfo?.loc_nom ?? ""}
                        showTitle={false}
                    />
                </Section>
            </MobileLayout>
        </>
    );
}
