"use client";

import { Card, Divider, Stack } from "@joapozzo/ui-client";
import { ShieldCheck, FileText, Trash2, MessageCircle, ChevronRight, Clock } from "lucide-react";

// Puerto de mobile/src/features/profile/LegalSupportCard.tsx (loopin-front)
// — no tenía equivalente en web. Las URLs reales (privacidad, términos,
// baja de cuenta, WhatsApp de soporte al cliente) todavía no están
// configuradas del lado web (mobile las lee de env vars propias de Expo,
// que no existen acá) — se dejan como "próximamente" en vez de inventar un
// link, mismo criterio que ya usa mobile para el caso `url: null`.
type LegalResource = {
    key: string;
    label: string;
    description: string;
    icon: typeof ShieldCheck;
    url: string | null;
};

const RESOURCES: LegalResource[] = [
    {
        key: "privacy",
        label: "Política de privacidad",
        description: "Cómo usamos y protegemos tus datos.",
        icon: ShieldCheck,
        url: process.env.NEXT_PUBLIC_PRIVACY_POLICY_URL || null,
    },
    {
        key: "terms",
        label: "Términos y condiciones",
        description: "Reglas de uso de Loopin.",
        icon: FileText,
        url: process.env.NEXT_PUBLIC_TERMS_URL || null,
    },
    {
        key: "accountDeletion",
        label: "Eliminar cuenta",
        description: "Información y solicitud de eliminación.",
        icon: Trash2,
        url: process.env.NEXT_PUBLIC_ACCOUNT_DELETION_URL || null,
    },
    {
        key: "support",
        label: "Contactar soporte",
        description: "Abrí una conversación con el equipo.",
        icon: MessageCircle,
        url: process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP_URL || null,
    },
];

export default function LegalSupportCard() {
    return (
        <Card>
            <Stack gap="xs">
                <span className="text-lg font-semibold text-[var(--lp-color-text)]">
                    Legal y soporte
                </span>
                <span className="text-sm text-[var(--lp-color-text-secondary)]">
                    Información importante y canales de ayuda.
                </span>
            </Stack>

            <div className="mt-3">
                {RESOURCES.map((resource, index) => {
                    const Icon = resource.icon;
                    const content = (
                        <div className="flex min-h-16 items-center gap-3 rounded-[var(--lp-radius-lg)] py-2">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-[var(--lp-radius-md)] bg-[var(--lp-color-surface-selected)]">
                                <Icon size={21} className="text-[var(--lp-color-action-primary)]" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-[var(--lp-color-text)]">
                                    {resource.label}
                                </p>
                                <p className="text-xs text-[var(--lp-color-text-secondary)]">
                                    {resource.description}
                                </p>
                            </div>
                            {resource.url ? (
                                <ChevronRight size={20} className="text-[var(--lp-color-text-secondary)]" />
                            ) : (
                                <Clock size={20} className="text-[var(--lp-color-text-secondary)]" />
                            )}
                        </div>
                    );

                    return (
                        <div key={resource.key}>
                            {index > 0 ? <Divider /> : null}
                            {resource.url ? (
                                <a
                                    href={resource.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block transition-opacity hover:opacity-80"
                                >
                                    {content}
                                </a>
                            ) : (
                                <div className="cursor-default opacity-70" aria-disabled="true">
                                    {content}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </Card>
    );
}
