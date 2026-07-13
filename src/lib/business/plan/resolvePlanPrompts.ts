import type { PlanContext } from './buildPlanContext';
import { getPlanLimitLabel, PLAN_PROMPTS } from './planCopy';
import type { LimitUsageItem, PlanPrompt, PlanPromptSurface } from './types';

export interface ResolvePlanPromptsInput {
    context: PlanContext;
    surface: PlanPromptSurface;
    pathname: string;
    limitUsage?: LimitUsageItem[];
    dismissedIds?: ReadonlySet<string>;
}

export function resolvePlanPrompts({
    context,
    surface,
    pathname: _pathname,
    limitUsage = [],
    dismissedIds = new Set(),
}: ResolvePlanPromptsInput): PlanPrompt[] {
    const prompts: PlanPrompt[] = [];
    if (surface === 'strip' && context.isFreePlan) {
        prompts.push({
            id: 'free-upgrade-strip',
            priority: 10,
            variant: 'basic',
            badge: PLAN_PROMPTS.freeUpgradeBadge,
            title: PLAN_PROMPTS.freeUpgradeTitle,
            body: PLAN_PROMPTS.freeUpgradeBody,
            cta: { label: 'Ver planes', href: '/res/plan' },
            dismissible: false,
        });
    }

    if (surface === 'banner' && context.isSuspended) {
        prompts.push({
            id: 'suspended-banner',
            priority: 100,
            variant: 'critical',
            title: PLAN_PROMPTS.suspendedTitle,
            body: PLAN_PROMPTS.suspendedBody,
            cta: { label: 'Ver planes', href: '/res/plan' },
            dismissible: false,
        });
    }

    if (surface === 'banner' && !context.isCompliant && context.exceededLimits.length > 0) {
        const exceededList = context.exceededLimits
            .map((item) => getPlanLimitLabel(item.limite_codigo))
            .join(', ');

        prompts.push({
            id: 'exceeded-banner',
            priority: 90,
            variant: 'warning',
            title: PLAN_PROMPTS.exceededTitle,
            body: `Límites superados: ${exceededList}.`,
            cta: { label: 'Ver planes', href: '/res/plan' },
            dismissible: false,
        });
    }

    if (surface === 'inline') {
        for (const item of limitUsage) {
            if (item.status !== 'warning') continue;
            prompts.push({
                id: `limit-warning-${item.code}`,
                priority: 50,
                variant: 'warning',
                title: `Casi al límite: ${item.label}`,
                body: `Usás ${item.usage} de ${item.max}.`,
                cta: { label: 'Ver planes', href: '/res/plan' },
                dismissible: true,
            });
        }
    }

    return prompts
        .filter((prompt) => prompt.dismissible || !dismissedIds.has(prompt.id))
        .sort((a, b) => b.priority - a.priority);
}
