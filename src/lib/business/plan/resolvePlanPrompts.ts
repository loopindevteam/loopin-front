import type { PlanContext } from './buildPlanContext';
import {
    getPlanLimitLabel,
    getPlanStripBadge,
    PLAN_CTA,
    PLAN_PROMPTS,
} from './planCopy';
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

    // Mismo strip del navbar para gratis y planes pagos.
    if (surface === 'strip') {
        const planName = context.planName || (context.isFreePlan ? 'Plan Gratis' : 'Plan');
        prompts.push({
            id: 'current-plan-strip',
            priority: 10,
            variant: 'basic',
            badge: context.isFreePlan
                ? PLAN_PROMPTS.freeUpgradeBadge
                : getPlanStripBadge(planName),
            title: planName,
            body: context.isFreePlan
                ? PLAN_PROMPTS.freeUpgradeBody
                : PLAN_PROMPTS.paidPlanBody(planName),
            cta: { label: PLAN_CTA.viewPlans, href: '/res/plan' },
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
            cta: { label: PLAN_CTA.viewPlans, href: '/res/plan' },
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
            cta: { label: PLAN_CTA.viewPlans, href: '/res/plan' },
            dismissible: false,
        });
    }

    if (surface === 'inline') {
        for (const item of limitUsage) {
            // Unicidad (máx. 1): tener 1/1 es el estado esperado, no un aviso.
            // Alertar solo cuando el plan lo incluye y todavía no está configurado.
            if (item.code === 'productos_cumpleanios_max') {
                if (
                    item.status === 'ok' &&
                    item.usage === 0 &&
                    item.max != null &&
                    item.max > 0
                ) {
                    prompts.push({
                        id: 'limit-missing-productos_cumpleanios_max',
                        priority: 55,
                        variant: 'info',
                        title: PLAN_PROMPTS.birthdayMissingTitle,
                        body: PLAN_PROMPTS.birthdayMissingBody,
                        cta: {
                            label: PLAN_CTA.configureBirthday,
                            href: '/res/codigos',
                        },
                        dismissible: true,
                    });
                }
                continue;
            }

            if (item.status === 'at_limit') {
                prompts.push({
                    id: `limit-at-limit-${item.code}`,
                    priority: 55,
                    variant: 'warning',
                    title: `Límite alcanzado: ${item.label}`,
                    body: `Usás ${item.usage} de ${item.max}.`,
                    cta: { label: PLAN_CTA.viewPlans, href: '/res/plan' },
                    dismissible: true,
                });
                continue;
            }
            if (item.status !== 'warning') continue;
            prompts.push({
                id: `limit-warning-${item.code}`,
                priority: 50,
                variant: 'warning',
                title: `Casi al límite: ${item.label}`,
                body: `Usás ${item.usage} de ${item.max}.`,
                cta: { label: PLAN_CTA.viewPlans, href: '/res/plan' },
                dismissible: true,
            });
        }
    }

    return prompts
        .filter((prompt) => !prompt.dismissible || !dismissedIds.has(prompt.id))
        .sort((a, b) => b.priority - a.priority);
}
