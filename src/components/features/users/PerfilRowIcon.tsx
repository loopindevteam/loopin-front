interface PerfilRowIconProps {
    icon: React.ElementType;
    /** editable = violeta (PerfilItemCard); readonly = gris (PerfilStaticCard). */
    tone?: "editable" | "readonly";
}

const TONE_CLASSES: Record<NonNullable<PerfilRowIconProps["tone"]>, string> = {
    editable:
        "bg-[var(--violet)] group-hover:bg-[var(--violet-100)] group-hover:text-[var(--violet)]",
    readonly: "bg-[var(--gray-200)]",
};

export function PerfilRowIcon({ icon: Icon, tone = "editable" }: PerfilRowIconProps) {
    return (
        <span
            className={`p-2 md:p-2.5 text-[var(--white)] flex shrink-0 justify-center items-center rounded-full transition-colors duration-300 ${TONE_CLASSES[tone]}`}
        >
            <Icon className="size-[18px] md:size-5" strokeWidth={2} />
        </span>
    );
}
