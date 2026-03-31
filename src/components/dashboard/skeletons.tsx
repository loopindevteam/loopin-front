import React from 'react';

export const DashboardDateRangeSkeleton = () => (
    <div className="h-[44px] w-full md:w-64 bg-white border border-[var(--violet-0)] rounded-xl flex items-center px-4 shadow-sm overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--violet-0)] to-transparent -translate-x-full animate-[loading_1.5s_infinite]" />
        <div className="h-5 w-5 rounded bg-[var(--gray-200)] mr-3 opacity-50" />
        <div className="h-3 w-3/4 rounded-full bg-[var(--gray-200)] opacity-50" />
    </div>
);

export const DashboardHeroSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 h-full">
        <div className="md:col-span-8 p-6 rounded-3xl bg-[var(--gray-100)] border border-[var(--violet-0)] shadow-sm flex flex-col justify-between h-full relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[loading_1.5s_infinite]" />
            <div className="h-5 w-40 rounded-full bg-[var(--gray-200)] mb-5 opacity-50" />
            <div className="flex justify-between items-end mt-auto">
                <div className="h-12 w-64 rounded-full bg-[var(--gray-200)] opacity-50" />
                <div className="h-8 w-20 rounded-full bg-[var(--gray-200)] opacity-50" />
            </div>
        </div>
        <div className="md:col-span-4 p-5 rounded-3xl bg-[var(--gray-100)] border-2 border-[var(--violet-0)] shadow-sm flex flex-col justify-between relative overflow-hidden h-full">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-full animate-[loading_1.5s_infinite]" />
            <div className="h-5 w-48 rounded-full bg-[var(--gray-200)] mb-4 opacity-50" />
            <div className="h-8 w-32 rounded-full bg-[var(--gray-200)] my-2 opacity-50" />
            <div className="flex flex-col gap-2 mt-auto">
                <div className="h-3 w-full rounded-full bg-[var(--gray-200)] opacity-50" />
                <div className="flex gap-2">
                    <div className="h-4 w-12 rounded-full bg-[var(--gray-200)] opacity-50" />
                    <div className="h-4 w-24 rounded-full bg-[var(--gray-200)] opacity-50" />
                </div>
            </div>
        </div>
    </div>
);

export const DashboardTrioSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5 h-full">
        {[1, 2, 3].map((i) => (
            <div key={i} className="h-full bg-white rounded-[1.25rem] shadow-sm flex items-center p-6 gap-5 border border-[var(--violet-0)] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--violet-0)] to-transparent -translate-x-full animate-[loading_1.5s_infinite]" />
                <div className="h-14 w-14 rounded-full bg-[var(--gray-200)] flex-shrink-0 opacity-50" />
                <div className="flex flex-col gap-2.5 w-full">
                    <div className="h-4 w-1/2 rounded-full bg-[var(--gray-200)] opacity-50" />
                    <div className="h-3 w-3/4 rounded-full bg-[var(--gray-200)] opacity-50" />
                    <div className="h-3 w-5/6 rounded-full bg-[var(--gray-200)] opacity-50" />
                </div>
            </div>
        ))}
    </div>
);

export const DashboardSplitSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
        <div className="h-full bg-white rounded-[1.5rem] shadow-sm flex flex-col p-6 md:p-8 border border-[var(--violet-0)] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--violet-0)] to-transparent -translate-x-full animate-[loading_1.5s_infinite]" />
            <div className="h-6 w-48 rounded-full bg-[var(--gray-200)] mb-8 opacity-50" />
            <div className="flex flex-col gap-6 flex-1 justify-center">
                {[1,2,3,4,5].map(i => (
                    <div key={i} className="flex flex-col gap-2">
                        <div className="flex justify-between">
                            <div className="h-4 w-32 rounded-full bg-[var(--gray-200)] opacity-50" />
                            <div className="h-4 w-16 rounded-full bg-[var(--gray-200)] opacity-50" />
                        </div>
                        <div className="h-2 w-full rounded-full bg-[var(--gray-100)] opacity-50" />
                    </div>
                ))}
            </div>
        </div>
        <div className="h-full bg-white rounded-[1.5rem] shadow-sm flex flex-col p-6 md:p-8 border border-[var(--violet-0)] relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[var(--violet-0)] to-transparent -translate-x-full animate-[loading_1.5s_infinite]" />
            <div className="h-6 w-48 rounded-full bg-[var(--gray-200)] mb-8 opacity-50" />
            <div className="w-full h-10 rounded-full bg-[var(--gray-200)] mb-6 mt-4 opacity-50" />
            <div className="grid grid-cols-2 gap-4">
                <div className="h-4 w-full rounded-full bg-[var(--gray-200)] opacity-50" />
                <div className="h-4 w-full rounded-full bg-[var(--gray-200)] opacity-50" />
                <div className="h-4 w-full rounded-full bg-[var(--gray-200)] opacity-50" />
                <div className="h-4 w-full rounded-full bg-[var(--gray-200)] opacity-50" />
            </div>
        </div>
    </div>
);
