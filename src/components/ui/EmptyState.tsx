import { type LucideIcon } from "lucide-react";

interface EmptyStateProps {
    icon: LucideIcon;
    message: string;
    className?: string;
    compact?: boolean;
}

export default function EmptyState({ icon: Icon, message, className = "", compact = false }: EmptyStateProps) {
    if (compact) {
        return (
            <div className={`flex items-center gap-3 rounded-lg bg-gray-50 px-4 py-6 min-w-[220px] ${className}`}>
                <Icon size={28} className="shrink-0 text-gray-300" aria-hidden />
                <p className="text-sm text-gray-400">{message}</p>
            </div>
        );
    }

    return (
        <div className={`flex flex-col items-center justify-center py-8 text-center ${className}`}>
            <div className="mb-3 rounded-full bg-gray-50 p-4">
                <Icon size={32} className="text-gray-300" aria-hidden />
            </div>
            <p className="text-sm text-gray-400">{message}</p>
        </div>
    );
}
