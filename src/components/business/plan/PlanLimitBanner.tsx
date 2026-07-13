'use client';

import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import type { PlanLimitGate } from '@/lib/business/plan/resolvePlanLimitGate';

interface PlanLimitBannerProps {
    limitGate: PlanLimitGate;
}

export default function PlanLimitBanner({ limitGate }: PlanLimitBannerProps) {
    if (!limitGate.reason) return null;

    const isBlocked = !limitGate.canProceed;

    return (
        <div
            className={`rounded-lg border p-4 text-sm ${
                isBlocked
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
            }`}
        >
            <div className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <div className="space-y-2">
                    <p>{limitGate.reason}</p>
                    {limitGate.ctaHref && limitGate.ctaLabel ? (
                        <Link
                            href={limitGate.ctaHref}
                            className="inline-flex font-medium underline underline-offset-2"
                        >
                            {limitGate.ctaLabel}
                        </Link>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
