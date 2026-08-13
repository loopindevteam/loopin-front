/** Ribbon fijo en esquina superior derecha para cards promocionales. */
export function PromoOfferRibbon() {
    return (
        <div
            className="pointer-events-none absolute right-0 top-0 z-20 h-14 w-14 overflow-hidden"
            aria-hidden
        >
            <span className="absolute right-[-1.35rem] top-[0.7rem] block w-[5.75rem] rotate-45 bg-gradient-to-br from-[var(--rose)] to-[var(--rose-400)] py-0.5 text-center text-[9px] font-extrabold uppercase tracking-wide text-white shadow-sm">
                Oferta
            </span>
        </div>
    );
}
