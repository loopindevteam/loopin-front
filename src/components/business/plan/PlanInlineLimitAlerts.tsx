'use client';

import { usePlanEcosystem } from './PlanEcosystemProvider';
import PlanPromptBanner from './PlanPromptBanner';

interface PlanInlineLimitAlertsProps {
    className?: string;
}

export default function PlanInlineLimitAlerts({
    className = '',
}: PlanInlineLimitAlertsProps) {
    const { getPrompts, dismissPromptById } = usePlanEcosystem();
    const prompts = getPrompts('inline');

    if (prompts.length === 0) return null;

    return (
        <div className={`space-y-2 ${className}`}>
            {prompts.map((prompt) => (
                <PlanPromptBanner
                    key={prompt.id}
                    prompt={prompt}
                    onDismiss={dismissPromptById}
                    layout="card"
                    compact
                />
            ))}
        </div>
    );
}
