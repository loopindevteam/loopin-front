import { memo } from "react";
import { MoveUpRight } from "lucide-react";
import Link from "next/link";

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
                className="flex flex-col items-center justify-center gap-2.5 bg-[var(--violet-50)] border border-[var(--violet-200)] p-4 rounded-[var(--lp-radius-lg)] transition-all duration-300 ease-in-out hover:bg-[var(--violet-100)] hover:shadow-md hover:-translate-y-0.5 group min-h-[6.5rem]"
                href={url}
            >
                <span className="p-2.5 text-[var(--white)] flex shrink-0 justify-center items-center rounded-full bg-[var(--violet)] transition-colors duration-300 group-hover:bg-[var(--violet-100)] group-hover:text-[var(--violet)]">
                    <Icon className="size-5" strokeWidth={2} />
                </span>
                <h2 className="text-sm font-medium text-[var(--violet)] text-center leading-tight">
                    {text}
                </h2>
            </Link>
        );
    }

    return (
        <Link
            className="flex items-center justify-between bg-[var(--violet-50)] border border-[var(--violet-200)] p-3 md:p-4 rounded-[var(--lp-radius-lg)] transition-all duration-300 ease-in-out hover:bg-[var(--violet-100)] hover:shadow-md md:hover:shadow-xl hover:-translate-y-0.5 md:hover:-translate-y-1 group gap-2"
            href={url}
        >
            <span className="p-2 md:p-2.5 text-[var(--white)] flex shrink-0 justify-center items-center rounded-full bg-[var(--violet)] transition-colors duration-300 group-hover:bg-[var(--violet-100)] group-hover:text-[var(--violet)]">
                <Icon className="size-[18px] md:size-5" strokeWidth={2} />
            </span>
            <h2 className="text-sm md:text-base font-medium text-[var(--violet)] text-start w-full min-w-0 ml-2 md:ml-5 transition-colors duration-300 group-hover:text-[var(--violet)]">
                {text}
            </h2>
            <span className="text-[var(--violet)] shrink-0 transition-transform duration-300 group-hover:rotate-12">
                <MoveUpRight className="size-[18px] md:size-5" strokeWidth={2} />
            </span>
        </Link>
    );
}

const PerfilItemCard = memo(PerfilItemCardInner);
PerfilItemCard.displayName = "PerfilItemCard";

export default PerfilItemCard;
