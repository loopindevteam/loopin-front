'use client';

import Button from '@/components/ui/buttons/Button';
import type { PlanCtaResolution } from '@/lib/business/plan';

interface PlanCtaButtonProps {
    cta: PlanCtaResolution;
    onSubscribe?: () => void;
    fullWidth?: boolean;
    rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
    buttonVariant?: 'primary' | 'secondary' | 'outline' | 'light';
}

export default function PlanCtaButton({
    cta,
    onSubscribe,
    fullWidth = true,
    rounded = 'lg',
    buttonVariant,
}: PlanCtaButtonProps) {
    const variant = buttonVariant ?? (cta.disabled ? 'secondary' : 'primary');

    return (
        <Button
            type="button"
            variant={variant}
            fullWidth={fullWidth}
            rounded={rounded}
            disabled={cta.disabled}
            onClick={cta.disabled ? undefined : onSubscribe}
        >
            {cta.label}
        </Button>
    );
}
