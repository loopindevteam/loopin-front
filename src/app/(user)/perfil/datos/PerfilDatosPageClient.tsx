"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { UserMinus, Headphones } from "lucide-react";
import MobileLayout from "@/components/layouts/MobileLayout";
import Section from "@/components/Section";
import Button from "@/components/ui/buttons/Button";
import { ConfirmDialog } from "@/components/modals/ConfirmDialog";
import { useUserProfile } from "@/hooks/userProfile";
import { useLocations } from "@/hooks/useLocations";
import { useAuth } from "@/context/AuthContext";
import { auth } from "@/auth/firebase";
import { darDeBajaCliente } from "@/api/usuariosFetch";
import PerfilPersonalInfoSection from "@/app/(user)/perfil/PerfilPersonalInfoSection";
import PerfilDatosHeader from "@/app/(user)/perfil/datos/PerfilDatosHeader";
import useWhp from "@/components/landing/hooks/useWhp";
import { logger } from "@/utils/logger";

export default function PerfilDatosPageClient() {
    const { userData: usuario } = useUserProfile();
    const { getLocalidadById } = useLocations();
    const { logout } = useAuth();
    const [isBajaOpen, setIsBajaOpen] = useState(false);
    const { sendMessage: contactSupport } = useWhp({
        message: "Hola, necesito ayuda con mi cuenta en Loopin",
    });

    const localidadInfo = useMemo(() => {
        if (!usuario?.usu_loc_id) return null;
        return getLocalidadById(usuario.usu_loc_id);
    }, [usuario?.usu_loc_id, getLocalidadById]);

    const handleConfirmDarDeBaja = async () => {
        const user = auth.currentUser;
        if (!user) {
            throw new Error("No hay sesión activa");
        }

        const token = await user.getIdToken(true);
        let result = await darDeBajaCliente(token);

        if (result.status === 503) {
            const retryToken = await user.getIdToken(true);
            result = await darDeBajaCliente(retryToken);
        }

        if (!result.ok) {
            throw new Error("No pudimos dar de baja la cuenta. Intentá de nuevo.");
        }

        toast.success("Cuenta dada de baja correctamente");
        try {
            await logout();
        } catch (error) {
            logger.error("Error en logout tras dar de baja", error, { category: "auth" });
        }
    };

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

                    <div className="mt-8 border-t border-[var(--lp-color-border,rgba(0,0,0,0.08))] pt-6 md:mt-10 md:pt-8">
                        <h3 className="text-sm font-semibold text-[var(--lp-color-text,#1f2937)] md:text-base">
                            Dar de baja cuenta
                        </h3>
                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch md:mt-5 md:gap-4">
                            <Button
                                type="button"
                                variant="danger"
                                size="sm"
                                icon={UserMinus}
                                onClick={() => setIsBajaOpen(true)}
                                className="w-full sm:min-w-[11rem] sm:flex-1"
                            >
                                Dar de baja
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                icon={Headphones}
                                onClick={contactSupport}
                                className="w-full sm:min-w-[11rem] sm:flex-1"
                            >
                                Contactá con soporte
                            </Button>
                        </div>
                    </div>
                </Section>
            </MobileLayout>

            <ConfirmDialog
                isOpen={isBajaOpen}
                onClose={() => setIsBajaOpen(false)}
                onConfirm={handleConfirmDarDeBaja}
                title="Dar de baja cuenta"
                message="Es reversible: podés reactivarla más adelante. No se borran tus tarjetas, puntos ni cupones."
                confirmText="Dar de baja"
                cancelText="Cancelar"
                variant="danger"
                suppressSuccessToast
            />
        </>
    );
}
