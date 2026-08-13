'use client';

import {
    TOOLBAR_TAB_ACTIVE_CLASS,
    TOOLBAR_TAB_BUTTON_CLASS,
    TOOLBAR_TAB_IDLE_CLASS,
} from '@/components/table/tableToolbarConstants';
import { cn } from '@/utils/utils';

export interface SearchParamTabItem<T extends string> {
    id: T;
    label: string;
}

interface SearchParamTabsProps<T extends string> {
    tabs: SearchParamTabItem<T>[];
    activeTab: T;
    onTabChange: (tab: T) => void;
    className?: string;
}

export default function SearchParamTabs<T extends string>({
    tabs,
    activeTab,
    onTabChange,
    className = '',
}: SearchParamTabsProps<T>) {
    return (
        <div
            className={cn(
                'mb-4 flex shrink-0 gap-2 overflow-x-auto border-b border-[var(--lp-color-border)] pb-3',
                className
            )}
            role="tablist"
        >
            {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onTabChange(tab.id)}
                        className={cn(
                            TOOLBAR_TAB_BUTTON_CLASS,
                            isActive ? TOOLBAR_TAB_ACTIVE_CLASS : TOOLBAR_TAB_IDLE_CLASS
                        )}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
