import React from 'react';

interface GlassmorphismButtonProps {
    icon?: React.ReactNode | string;
    label: string;
    onClick?: () => void;
    className?: string;
    disabled?: boolean;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

const GLASS_SIZE_CLASSES = {
    sm: 'p-2',
    md: 'p-3',
    lg: 'p-4'
} as const;

const GLASS_VARIANT_CLASSES = {
    default: 'bg-white/10 border-white/10 text-white hover:bg-white/20',
    success: 'bg-green-500/20 border-green-300/20 text-green-100 hover:bg-green-500/30',
    warning: 'bg-orange-500/20 border-orange-300/20 text-orange-100 hover:bg-orange-500/30',
    danger: 'bg-red-500/20 border-red-300/20 text-red-100 hover:bg-red-500/30',
    info: 'bg-blue-500/20 border-blue-300/20 text-blue-100 hover:bg-blue-500/30'
} as const;

const GLASS_ICON_SIZE_CLASSES = {
    sm: 'text-xs',
    md: 'text-xs',
    lg: 'text-sm'
} as const;

const GLASS_LABEL_SIZE_CLASSES = {
    sm: 'text-sm',
    md: 'text-lg',
    lg: 'text-xl'
} as const;

export const GlassmorphismButton: React.FC<GlassmorphismButtonProps> = ({
    icon = '+',
    label,
    onClick,
    className = '',
    disabled = false,
    size = 'md',
    variant = 'default'
}) => {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={`
                flex flex-col items-center justify-center gap-1
                ${GLASS_SIZE_CLASSES[size]}
                ${GLASS_VARIANT_CLASSES[variant]}
                rounded-lg backdrop-blur-sm border cursor-pointer
                transition-all duration-200 scale-100 hover:scale-105
                ${disabled ? 'opacity-50 cursor-not-allowed hover:scale-100' : ''}
                ${className}
            `}
        >
            <div className={`flex items-center justify-center opacity-80 ${GLASS_ICON_SIZE_CLASSES[size]}`}>
                {icon}
            </div>
            <div className={`${GLASS_LABEL_SIZE_CLASSES[size]} font-bold leading-none`}>
                {label}
            </div>
        </button>
    );
};