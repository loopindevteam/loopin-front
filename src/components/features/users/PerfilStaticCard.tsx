import { PerfilRowIcon } from "./PerfilRowIcon";

interface PerfilStaticCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
}

export default function PerfilStaticCard({ label, value, icon: Icon }: PerfilStaticCardProps) {
    return (
        <div className="flex items-center justify-between bg-[var(--gray-100)] p-3 md:p-4 rounded-[var(--lp-radius-lg)] cursor-not-allowed gap-2">
            <PerfilRowIcon icon={Icon} tone="readonly" />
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