interface PerfilRowIconProps {
    icon: React.ElementType;
    /** editable = violeta (PerfilItemCard); readonly = gris visible (PerfilStaticCard). */
    tone?: "editable" | "readonly";
}

const TONE_CLASSES: Record<NonNullable<PerfilRowIconProps["tone"]>, string> = {
    editable:
        "bg-[var(--lp-color-action-primary)] text-white group-hover:bg-[var(--lp-color-action-secondary)] group-hover:text-[var(--lp-color-action-primary)]",
    readonly:
        "bg-[var(--lp-color-action-secondary)] text-[var(--lp-color-action-primary)]",
};

export function PerfilRowIcon({ icon: Icon, tone = "editable" }: PerfilRowIconProps) {
    return (
        <span
            className={`flex shrink-0 items-center justify-center rounded-full p-2 transition-colors duration-300 md:p-2.5 ${TONE_CLASSES[tone]}`}
        >
            <Icon className="size-[18px] md:size-5" strokeWidth={2} aria-hidden />
        </span>
    );
}
