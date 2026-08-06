'use client';

import type { PlanCtaResolution } from '@/lib/business/plan';
import { panelToolbarBtnClass } from '@/lib/ui/panelChrome';
import { cn } from '@/utils/utils';

interface PlanCtaButtonProps {
    cta: PlanCtaResolution;
    onSubscribe?: () => void;
    fullWidth?: boolean;
    /** Superficie oscura (plan Empresa): CTA claro. */
    invertedSurface?: boolean;
}

export default function PlanCtaButton({
    cta,
    onSubscribe,
    fullWidth = true,
    invertedSurface = false,
}: PlanCtaButtonProps) {
    const quiet = cta.disabled;
    const className = cn(
        quiet ? panelToolbarBtnClass('quiet') : panelToolbarBtnClass('primary'),
        fullWidth && 'w-full',
        invertedSurface &&
            !quiet &&
            'border-transparent bg-white text-[var(--lp-color-text)] hover:bg-white/90'
    );

    return (
        <button
            type="button"
            disabled={cta.disabled}
            onClick={cta.disabled ? undefined : onSubscribe}
            className={className}
        >
            {cta.label}
        </button>
    );
}
