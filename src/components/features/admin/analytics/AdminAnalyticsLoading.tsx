'use client';

export default function AdminAnalyticsLoading() {
    return (
        <div className="flex flex-col gap-4 animate-pulse">
            <div className="h-10 w-64 rounded-xl bg-[var(--violet-0)]" />
            <div className="h-24 rounded-[1.25rem] bg-[var(--violet-0)]/60" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-28 rounded-3xl bg-[var(--violet-0)]/50" />
                ))}
            </div>
            <div className="h-48 rounded-[1.25rem] bg-[var(--violet-0)]/40" />
        </div>
    );
}
