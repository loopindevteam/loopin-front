'use client';

import { PageRevealItem } from '@/components/ui/PageReveal';

interface EncargadoPageHeaderProps {
    title: string;
    subtitle?: string;
    className?: string;
    delay?: number;
    suppressHydrationWarning?: boolean;
}

export default function EncargadoPageHeader({
    title,
    subtitle,
    className = '',
    delay,
    suppressHydrationWarning = false,
}: EncargadoPageHeaderProps) {
    return (
        <PageRevealItem
            delay={delay}
            className={`mb-4 shrink-0 ${className}`.trim()}
        >
            <h1 className="text-xl font-semibold text-[var(--lp-color-text)] md:text-2xl">
                {title}
            </h1>
            {subtitle ? (
                <p
                    className="mt-1 text-sm text-[var(--lp-color-text-secondary)]"
                    suppressHydrationWarning={suppressHydrationWarning}
                >
                    {subtitle}
                </p>
            ) : null}
        </PageRevealItem>
    );
}
