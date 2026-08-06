interface PerfilRowIconProps {
    icon: React.ElementType;
    /** editable = violeta (PerfilItemCard); readonly = gris (PerfilStaticCard). */
    tone?: "editable" | "readonly";
}

const TONE_CLASSES: Record<NonNullable<PerfilRowIconProps["tone"]>, string> = {
    editable:
        "bg-[var(--lp-color-action-primary)] group-hover:bg-[var(--lp-color-action-secondary)] group-hover:text-[var(--lp-color-action-primary)]",
    readonly: "bg-[var(--lp-color-surface-subtle)] text-[var(--lp-color-text-secondary)]",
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
