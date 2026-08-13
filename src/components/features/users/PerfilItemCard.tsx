import { memo } from "react";
import { MoveUpRight } from "lucide-react";
import Link from "next/link";
import { PerfilRowIcon } from "./PerfilRowIcon";

interface PerfilItemCardProps {
    text: string;
    icon: React.ElementType;
    url: string;
    compact?: boolean;
}

function PerfilItemCardInner({ text, icon: Icon, url, compact = false }: PerfilItemCardProps) {
    if (compact) {
        return (
            <Link
                className="flex flex-col items-center justify-center gap-2.5 bg-[var(--lp-color-surface)] border border-[var(--lp-color-border)] p-4 rounded-[var(--lp-radius-lg)] transition-all duration-300 ease-in-out hover:border-[var(--lp-color-border-strong)] hover:shadow-md hover:-translate-y-0.5 group min-h-[6.5rem]"
                href={url}
            >
                <span className="flex shrink-0 items-center justify-center rounded-full bg-[var(--lp-color-action-primary)] p-2.5 text-[var(--lp-color-action-on-primary)] transition-colors duration-300 group-hover:bg-[var(--lp-color-action-secondary)] group-hover:text-[var(--lp-color-action-primary)]">
                    <Icon className="size-5" strokeWidth={2} />
                </span>
                <h2 className="text-center text-sm font-medium leading-tight text-[var(--lp-color-text)]">
                    {text}
                </h2>
            </Link>
        );
    }

    return (
        <Link
            className="flex items-center justify-between bg-[var(--lp-color-surface)] border border-[var(--lp-color-border)] p-3 md:p-4 rounded-[var(--lp-radius-lg)] transition-all duration-300 ease-in-out hover:border-[var(--lp-color-border-strong)] hover:shadow-md md:hover:shadow-xl hover:-translate-y-0.5 md:hover:-translate-y-1 group gap-2"
            href={url}
        >
            <PerfilRowIcon icon={Icon} tone="editable" />
            <h2 className="ml-2 min-w-0 w-full text-start text-sm font-medium text-[var(--lp-color-text)] transition-colors duration-300 md:ml-5 md:text-base">
                {text}
            </h2>
            <span className="shrink-0 text-[var(--lp-color-text-secondary)] transition-transform duration-300 group-hover:rotate-12">
                <MoveUpRight className="size-[18px] md:size-5" strokeWidth={2} />
            </span>
        </Link>
    );
}

const PerfilItemCard = memo(PerfilItemCardInner);
PerfilItemCard.displayName = "PerfilItemCard";

export default PerfilItemCard;
