'use client';

import type { PlanCardProps } from './planCardTypes';
import PlanCardHorizontal from './PlanCardHorizontal';
import PlanCardVertical from './PlanCardVertical';

export type { PlanCardProps, PlanCardVariant, PlanCardBaseProps } from './planCardTypes';

export default function PlanCard({ variant = 'vertical', ...props }: PlanCardProps) {
    if (variant === 'horizontal') {
        return <PlanCardHorizontal {...props} />;
    }
    return <PlanCardVertical {...props} />;
}
