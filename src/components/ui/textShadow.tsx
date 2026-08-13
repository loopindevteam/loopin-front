export default function TextShadow({ children }: { children: React.ReactNode }) {
    return (
        <div className="w-max rounded-lg bg-[var(--violet-200)] px-3 py-0.5 text-xs text-[var(--white)]">
            {children}
        </div>
    )
}