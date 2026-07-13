'use client';

interface EncargadoPageHeaderProps {
    title: string;
    subtitle?: string;
    className?: string;
}

export default function EncargadoPageHeader({
    title,
    subtitle,
    className = '',
}: EncargadoPageHeaderProps) {
    return (
        <div className={`shrink-0 mb-4 ${className}`.trim()}>
            <h1 className="text-xl md:text-2xl font-semibold text-[var(--violet)]">
                {title}
            </h1>
            {subtitle ? (
                <p className="text-sm text-[var(--violet-200)] mt-1">{subtitle}</p>
            ) : null}
        </div>
    );
}
