import React from "react";

export type BrandHeadlineSegment = {
    text: string;
    /** `bold` = énfasis; default / `light` = secundario */
    weight?: "light" | "bold";
};

export const DEFAULT_BRAND_EYEBROW = "Con Loopin";

export const DEFAULT_BRAND_HEADLINE: BrandHeadlineSegment[] = [
    { text: "Descubrí ", weight: "light" },
    { text: "beneficios exclusivos", weight: "bold" },
    { text: " en tus comercios favoritos, ", weight: "light" },
    { text: "todo en un solo lugar.", weight: "bold" },
];

/** Copy del panel de marca (desktop) por flujo / step. */
export const AUTH_BRAND_COPY = {
    login: {
        eyebrow: DEFAULT_BRAND_EYEBROW,
        headline: DEFAULT_BRAND_HEADLINE,
    },
    registerStep1: {
        eyebrow: "Creá tu cuenta",
        headline: [
            { text: "Empezá a ", weight: "light" },
            { text: "acumular beneficios", weight: "bold" },
            { text: " en los comercios que más te gustan.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    registerVerification: {
        eyebrow: "Casi listo",
        headline: [
            { text: "Confirmá tu email ", weight: "light" },
            { text: "y activá tu cuenta", weight: "bold" },
            { text: " para seguir.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    registerStep2: {
        eyebrow: "Tu perfil",
        headline: [
            { text: "Completá tus datos ", weight: "light" },
            { text: "y empezá a disfrutar", weight: "bold" },
            { text: " Loopin.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    encargadoStep1: {
        eyebrow: "Para comercios",
        headline: [
            { text: "Registrá tu negocio ", weight: "light" },
            { text: "y fidelizá clientes", weight: "bold" },
            { text: " con beneficios exclusivos.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    encargadoStep2: {
        eyebrow: "Paso 2 de 3",
        headline: [
            { text: "Contanos quién sos ", weight: "light" },
            { text: "para configurar", weight: "bold" },
            { text: " tu perfil de encargado.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    encargadoStep3: {
        eyebrow: "Paso 3 de 3",
        headline: [
            { text: "Cargá los datos ", weight: "light" },
            { text: "de tu comercio", weight: "bold" },
            { text: " y abrí la puerta a nuevos clientes.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    encargadoNeedLogin: {
        eyebrow: "Continuá",
        headline: [
            { text: "Iniciá sesión ", weight: "light" },
            { text: "para seguir", weight: "bold" },
            { text: " con el registro de tu negocio.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    forgotPassword: {
        eyebrow: "Recuperá el acceso",
        headline: [
            { text: "Te ayudamos a ", weight: "light" },
            { text: "volver a tu cuenta", weight: "bold" },
            { text: " en unos pasos.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    verifyEmail: {
        eyebrow: "Confirmá tu email",
        headline: [
            { text: "Activá tu cuenta ", weight: "light" },
            { text: "para empezar", weight: "bold" },
            { text: " a usar Loopin.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    resetPassword: {
        eyebrow: "Nueva contraseña",
        headline: [
            { text: "Elegí una clave ", weight: "light" },
            { text: "segura", weight: "bold" },
            { text: " y volvé a tu cuenta.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
    onboarding: {
        eyebrow: "Último paso",
        headline: [
            { text: "Completá tu perfil ", weight: "light" },
            { text: "y empezá a acumular", weight: "bold" },
            { text: " puntos.", weight: "light" },
        ] satisfies BrandHeadlineSegment[],
    },
} as const;

export function BrandHeadline({
    segments = DEFAULT_BRAND_HEADLINE,
    size = "md",
}: {
    segments?: BrandHeadlineSegment[];
    size?: "md" | "lg";
}) {
    const textSize = size === "lg" ? "text-2xl lg:text-3xl xl:text-4xl" : "text-2xl";
    return (
        <p className={`${textSize} leading-tight text-white`}>
            {segments.map((segment, index) => (
                <span
                    key={`${index}-${segment.text}`}
                    className={
                        segment.weight === "bold"
                            ? "font-bold"
                            : "font-light text-white/75"
                    }
                >
                    {segment.text}
                </span>
            ))}
        </p>
    );
}
