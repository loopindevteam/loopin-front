export interface NavLink {
    label: string;
    href: string;
    sectionId: string; // ID de la sección para scroll suave
}

export const navLinks: NavLink[] = [
    {
        label: "Inicio",
        href: "/",
        sectionId: "inicio"
    },
    {
        label: "Qué hacemos",
        href: "/#about",
        sectionId: "que-hacemos"
    },
    {
        label: "Beneficios",
        href: "/#beneficios",
        sectionId: "beneficios"
    },
    {
        label: "Nosotros",
        href: "/#nosotros",
        sectionId: "nosotros"
    }
];