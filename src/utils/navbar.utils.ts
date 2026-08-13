export interface NavLink {
    label: string;
    href: string;
    sectionId: string;
}

/** Menú corto de la landing — alineado a secciones reales. */
export const navLinks: NavLink[] = [
    {
        label: "Inicio",
        href: "/#inicio",
        sectionId: "inicio",
    },
    {
        label: "Qué es Loopin",
        href: "/#que-hacemos",
        sectionId: "que-hacemos",
    },
    {
        label: "Beneficios",
        href: "/#beneficios",
        sectionId: "beneficios",
    },
    {
        label: "Planes",
        href: "/#sumar-comercio",
        sectionId: "sumar-comercio",
    },
    {
        label: "Nosotros",
        href: "/#nosotros",
        sectionId: "nosotros",
    },
];

export const NAV_SCROLL_OFFSET = 88;
