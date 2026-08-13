import { PerfilRowIcon } from "./PerfilRowIcon";

interface PerfilStaticCardProps {
  label: string;
  value: string;
  icon: React.ElementType;
}

export default function PerfilStaticCard({ label, value, icon: Icon }: PerfilStaticCardProps) {
    return (
        <div className="flex cursor-not-allowed items-center justify-between gap-2 rounded-[var(--lp-radius-lg)] bg-[var(--gray-100)] p-3 md:p-4">
            <PerfilRowIcon icon={Icon} tone="readonly" />
            <div className="ml-2 flex w-full min-w-0 flex-col items-center justify-start md:ml-6">
                <h2 className="w-full text-start text-xs font-medium text-[var(--lp-color-text-secondary)] md:text-sm">
                    {label}
                </h2>
                <p className="w-full break-words text-start text-sm font-medium text-[var(--lp-color-text)] transition-colors duration-300 md:text-base">
                    {value}
                </p>
            </div>
        </div>
    );
}
