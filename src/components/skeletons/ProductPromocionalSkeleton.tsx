import SkeletonLine from "./SkeletonLine";

/** Skeleton para ticket promo compacto (flip card). */
export default function ProductPromocionalSkeleton() {
    return (
        <div
            className="relative flex h-36 w-[17rem] flex-col justify-start gap-1 overflow-hidden rounded-2xl p-2.5"
            style={{
                background:
                    "linear-gradient(135deg, color-mix(in srgb, var(--lp-coral-700, #C62F50) 55%, white) 0%, #f5c2cc 100%)",
            }}
        >
            <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-[-0.55rem] size-4 -translate-y-1/2 rounded-full bg-white"
            />
            <span
                aria-hidden
                className="pointer-events-none absolute top-1/2 right-[-0.55rem] size-4 -translate-y-1/2 rounded-full bg-white"
            />
            <div className="flex justify-between gap-2">
                <SkeletonLine width="w-16" height="h-3" className="bg-white/50" />
                <SkeletonLine width="w-4" height="h-4" className="rounded-full bg-white/50" />
            </div>
            <SkeletonLine width="w-full" height="h-4" className="bg-white/60" />
            <SkeletonLine width="w-3/4" height="h-3" className="bg-white/40" />
            <SkeletonLine width="w-28" height="h-3" className="bg-white/35" />
        </div>
    );
}
