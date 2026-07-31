'use client';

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
            className={`shrink-0 flex gap-2 overflow-x-auto pb-2 border-b border-[var(--violet-100)] mb-2 ${className}`}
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
                        className={`shrink-0 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                            isActive
                                ? 'bg-[var(--violet)] text-white'
                                : 'bg-white text-[var(--violet)] border border-[var(--violet-100)] hover:border-[var(--violet-200)]'
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
