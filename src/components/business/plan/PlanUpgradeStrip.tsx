"use client";

import { useEffect } from 'react';
import { usePlanEcosystem } from './PlanEcosystemProvider';
import PlanPromptBanner from './PlanPromptBanner';
import { useSidebar } from '@/context/SideBarContext';

const PLAN_BANNER_HEIGHT = '3rem';

export default function PlanUpgradeStrip() {
    const { isExpanded } = useSidebar();
    const { getPrompts, dismissPromptById } = usePlanEcosystem();
    const bannerPrompt = getPrompts('banner')[0];
    const stripPrompt = getPrompts('strip')[0];
    const prompt = bannerPrompt ?? stripPrompt;

    useEffect(() => {
        const root = document.documentElement;
        if (prompt) {
            root.style.setProperty('--plan-banner-h', PLAN_BANNER_HEIGHT);
        } else {
            root.style.setProperty('--plan-banner-h', '0px');
        }

        return () => {
            root.style.setProperty('--plan-banner-h', '0px');
        };
    }, [prompt]);

    if (!prompt) return null;

    return (
        <div
            className={`fixed right-0 left-0 z-9900 min-h-[var(--plan-banner-h,3rem)] min-w-0 shrink-0 transition-[padding-left] duration-300 ${
                isExpanded ? 'md:pl-80' : 'md:pl-20'
            }`}
            style={{ top: 'var(--account-status-h, 0px)' }}
        >
            <PlanPromptBanner
                prompt={prompt}
                onDismiss={dismissPromptById}
                layout="navbar"
            />
        </div>
    );
}