import SkeletonBase from './SkeletonBase';

interface SkeletonCardProps {
    className?: string;
    children?: React.ReactNode;
}

export default function SkeletonCard({ className = '', children }: SkeletonCardProps) {
    return (
        <SkeletonBase className={`bg-[var(--gray-200)] rounded-[var(--lp-radius-lg)] ${className}`}>
            {children}
        </SkeletonBase>
    );
}