"use client";

import PerfilStaticCard from "@/components/PerfilStaticCard";
import { User, Mail, PhoneCall, Gift, WalletCards, UserCheck, MapPin } from "lucide-react";

interface UsuarioPerfil {
    usu_username: string;
    cli_nom: string;
    cli_ape: string;
    usu_dni?: string;
    usu_mail: string;
    cli_fec_nac: string;
    usu_cel?: string;
}

interface PerfilPersonalInfoSectionProps {
    usuario: UsuarioPerfil;
    localidadNombre: string;
    showTitle?: boolean;
}

export default function PerfilPersonalInfoSection({
    usuario,
    localidadNombre,
    showTitle = true,
}: PerfilPersonalInfoSectionProps) {
    const fields = [
        { label: "Username", value: usuario.usu_username, icon: UserCheck },
        { label: "Nombre", value: usuario.cli_nom, icon: User },
        { label: "Apellido", value: usuario.cli_ape, icon: User },
        { label: "DNI", value: usuario.usu_dni, icon: WalletCards },
        { label: "Email", value: usuario.usu_mail, icon: Mail },
        { label: "Fecha de nacimiento", value: usuario.cli_fec_nac, icon: Gift },
        { label: "Teléfono", value: usuario.usu_cel, icon: PhoneCall },
        { label: "Ubicación", value: localidadNombre, icon: MapPin },
    ].filter((field): field is { label: string; value: string; icon: typeof User } =>
        Boolean(field.value?.trim())
    );

    if (fields.length === 0) {
        return (
            <p className="text-sm text-[var(--lp-color-text-secondary)] text-center py-6">
                No hay datos personales cargados todavía.
            </p>
        );
    }

    return (
        <div className="space-y-3 md:space-y-4">
            {showTitle && (
                <h3 className="text-base md:text-lg font-semibold text-[var(--lp-color-text)] mb-1">
                    Información personal
                </h3>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {fields.map((field) => (
                    <PerfilStaticCard
                        key={field.label}
                        label={field.label}
                        value={field.value}
                        icon={field.icon}
                    />
                ))}
            </div>
        </div>
    );
}
