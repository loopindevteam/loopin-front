'use client';

export default function LandingPlansSkeleton() {
    return (
        <div
            className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
            aria-hidden
        >
            {[0, 1, 2, 3].map((i) => (
                <div
                    key={i}
                    className="h-[26rem] w-full animate-pulse rounded-2xl border border-white/10 bg-white/10"
                />
            ))}
        </div>
    );
}
