'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import type { PlanLimitGate } from '@/lib/business/plan/resolvePlanLimitGate';

interface PlanLimitBannerProps {
    limitGate: PlanLimitGate;
    className?: string;
}

export default function PlanLimitBanner({
    limitGate,
    className = '',
}: PlanLimitBannerProps) {
    if (!limitGate.reason) return null;

    const isBlocked = !limitGate.canProceed;

    return (
        <div
            className={`inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${
                isBlocked
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
            } ${className}`}
            role={isBlocked ? 'alert' : 'status'}
        >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="min-w-0 truncate">{limitGate.reason}</span>
            {limitGate.ctaHref && limitGate.ctaLabel ? (
                <Link
                    href={limitGate.ctaHref}
                    className="shrink-0 font-semibold underline underline-offset-2"
                >
                    {limitGate.ctaLabel}
                </Link>
            ) : null}
        </div>
    );
}
