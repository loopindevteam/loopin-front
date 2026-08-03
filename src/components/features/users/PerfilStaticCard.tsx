interface PerfilStaticCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
}

export default function PerfilStaticCard({ label, value, icon: Icon }: PerfilStaticCardProps) {
    return (
        <div className="flex items-center justify-between bg-[var(--gray-100)] p-3 md:p-4 rounded-[var(--lp-radius-lg)] cursor-not-allowed gap-2">
            <span className="p-2 md:p-2.5 text-[var(--white)] flex shrink-0 justify-center items-center rounded-full bg-[var(--gray-200)]">
                <Icon className="size-[18px] md:size-5" strokeWidth={2} />
            </span>
            <div className="flex flex-col items-center justify-start w-full min-w-0 ml-2 md:ml-6">
                <h2 className="text-start w-full text-xs md:text-sm font-medium text-[var(--gray-400)]">
                    {label}
                </h2>
                <p className="text-start w-full text-sm md:text-base font-medium text-[var(--gray-300)] transition-colors duration-300 break-words">
                    {value}
                </p>
            </div>
        </div>
    )
}