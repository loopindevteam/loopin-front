import { ArrowDown } from 'lucide-react';
import React, { ReactElement, useId, type Ref } from 'react';

interface SelectOption {
    value: string | number;
    label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    ref?: Ref<HTMLSelectElement>;
    label?: string;
    error?: string;
    helpText?: string;
    options: SelectOption[];
    placeholder?: string;
    icon?: ReactElement;
    variant?: 'default' | 'modal' | 'input' | 'form' | 'desktop' | 'outline';
    onCustomChange?: (value: string | number) => void;
    /** Padding y tipografía más chicos (p. ej. filtros de productos) */
    compact?: boolean;
}

export function Select({
    ref,
    label,
    error,
    helpText,
    options,
    placeholder,
    icon,
    variant = 'default',
    className = '',
    compact = false,
    id,
    onChange,
    onCustomChange,
    ...props
}: SelectProps) {
    const generatedId = useId();
    const selectId = id || generatedId;

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        if (onChange) {
            onChange(e);
        }

        if (onCustomChange) {
            const value = isNaN(Number(e.target.value)) ? e.target.value : Number(e.target.value);
            onCustomChange(value);
        }
    };

    const getStyles = () => {
        if (variant === 'modal') {
            return {
                container: "flex w-full flex-col gap-2",
                label: `block text-sm font-medium text-[var(--violet-100)] mb-2`,
                selectWrapper: `relative flex items-center rounded-md w-full focus-within:ring-2 border transition-all duration-200 ${error
                    ? 'border-[var(--error-400)] focus-within:ring-[var(--error-400)]'
                    : 'border-[var(--violet-200)] focus-within:ring-[var(--violet-200)] bg-transparent hover:border-white'
                    } ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''}`,
                iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--violet-100)] z-20",
                arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--violet-100)] z-10",
                select: `w-full bg-transparent border-none outline-none text-lg font-light text-white py-2 appearance-none ${icon ? 'pl-10' : 'pl-3'} pr-10 ${props.disabled ? 'cursor-not-allowed' : ''}`,
                option: "bg-[var(--violet-200)] text-white",
                placeholderOption: "bg-[var(--violet-200)] text-[var(--violet-50)]",
                error: "mt-1 text-sm text-[var(--error-400)]",
                helpText: "text-sm text-[var(--violet-200)] mt-1"
            };
        }

        if (variant === 'form') {
            return {
                container: "w-full",
                label: "block text-xs font-medium text-[var(--violet)] mb-1",
                selectWrapper: `relative flex items-center rounded-md px-3 w-full h-12 border transition-all duration-200 focus-within:ring-2 ${error
                    ? 'border-[var(--error)] focus-within:border-[var(--error)] focus-within:ring-[var(--error-100)]'
                    : 'border-[var(--violet-200)] focus-within:border-[var(--violet)] focus-within:ring-[var(--violet-200)]'
                    } ${props.disabled ? 'opacity-50 cursor-not-allowed bg-[var(--gray-100)]' : 'bg-transparent'}`,
                iconContainer: "w-5 h-5 mr-2 flex items-center justify-center flex-shrink-0 pointer-events-none text-[var(--violet)]",
                arrowContainer: "w-5 h-5 ml-2 flex items-center justify-center flex-shrink-0 pointer-events-none text-[var(--violet-200)]",
                select: `min-w-0 w-full bg-transparent border-none outline-none text-sm font-light text-[var(--violet)] appearance-none ${props.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`,
                option: "text-[var(--gray-700)] font-light",
                placeholderOption: "text-[var(--violet-200)] font-light",
                error: "mt-1 text-xs text-[var(--error)]",
                helpText: "mt-1 text-xs text-[var(--violet-200)]",
            };
        }

        if (variant === 'input') {
            return {
                container: "w-full",
                label: "block text-sm font-medium mb-2 text-[var(--black)]",
                selectWrapper: `relative flex items-center rounded-md w-full focus-within:ring-2 border transition-all duration-200 ${error
                    ? "bg-[var(--violet-50)] focus-within:ring-[var(--error-400)] border-[var(--error)]"
                    : "bg-[var(--violet-50)] focus-within:ring-[var(--violet-200)] border-transparent"
                    } ${props.disabled ? "opacity-50 cursor-not-allowed" : ""}`,
                iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--violet)] z-10",
                arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--violet-200)] z-10",
                select: `w-full bg-transparent border-none outline-none text-lg font-light text-[var(--violet)] py-2 appearance-none ${icon ? 'pl-10' : 'pl-3'} pr-10 ${props.disabled ? "cursor-not-allowed" : ""}`,
                option: "text-[var(--gray-700)] font-light",
                placeholderOption: "text-[var(--violet-200)] font-light",
                error: "mt-1 text-sm text-[var(--error-400)]",
                helpText: "mt-1 text-sm text-[var(--gray-500)]",
            };
        }

        if (variant === 'outline') {
            return {
                container: "w-full",
                label: "block text-sm font-medium mb-2 text-[var(--black)]",
                selectWrapper: `relative flex items-center rounded-md w-full focus-within:ring-2 border transition-all duration-200 group ${error
                    ? "bg-transparent focus-within:ring-[var(--error-400)] border-[var(--error)]"
                    : "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet)] hover:bg-[var(--violet)] hover:border-[var(--violet)]"
                    } ${props.disabled ? "opacity-50 cursor-not-allowed" : ""}`,
                iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--violet)] group-hover:text-white z-10",
                arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--violet)] group-hover:text-white z-10",
                select: `w-full bg-transparent border-none outline-none text-sm font-light text-[var(--violet)] group-hover:text-white py-2 appearance-none ${icon ? 'pl-10' : 'pl-3'} pr-10 ${props.disabled ? "cursor-not-allowed" : ""}`,
                option: "text-[var(--gray-700)] font-light bg-white",
                placeholderOption: "text-[var(--violet-200)] font-light",
                error: "mt-1 text-sm text-[var(--error-400)]",
                helpText: "mt-1 text-sm text-[var(--gray-500)]",
            };
        }

        if (variant === 'desktop') {
            if (compact) {
                return {
                    container: "flex w-full flex-col gap-1",
                    label: "text-xs font-medium text-[var(--gray-600)]",
                    selectWrapper: "relative w-full",
                    iconContainer: "absolute inset-y-0 left-0 z-10 flex items-center pl-2.5 pointer-events-none text-[var(--violet-200)]",
                    arrowContainer: "absolute inset-y-0 right-0 z-10 flex items-center pr-2 pointer-events-none text-[var(--violet-200)]",
                    select: `w-full appearance-none rounded-md border bg-white text-sm font-light text-[var(--gray-700)] transition-all duration-200 focus:border-[var(--violet-200)] focus:outline-none focus:ring-2 focus:ring-[var(--violet-200)] ${icon ? "pl-8" : "pl-2.5"} pr-8 py-2 ${error
                        ? "border-[var(--rose)] focus:ring-[var(--rose)] focus:border-[var(--rose)]"
                        : "border-[var(--violet-100)] hover:border-[var(--violet-200)]"
                        } ${props.disabled ? "cursor-not-allowed bg-[var(--gray-100)] opacity-50" : ""}`,
                    option: "text-[var(--gray-700)] font-light",
                    placeholderOption: "text-[var(--gray-500)]",
                    error: "mt-1 text-xs text-[var(--rose)]",
                    helpText: "mt-1 text-xs text-[var(--gray-400)]",
                };
            }
            return {
                container: "flex w-full flex-col gap-2",
                label: "text-sm font-medium text-[var(--gray-600)]",
                selectWrapper: "relative w-full",
                iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--violet-200)] z-10",
                arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--violet-200)] z-10",
                select: `w-full rounded-lg text-sm font-light bg-white border text-[var(--gray-700)] focus:outline-none focus:ring-2 appearance-none py-3 transition-all duration-200 ${icon ? "pl-10" : "pl-3"} pr-10 ${error
                    ? "border-[var(--rose)] focus:ring-[var(--rose)] focus:border-[var(--rose)]"
                    : "border-[var(--violet-100)] focus:ring-[var(--violet-200)] focus:border-[var(--violet-200)] hover:border-[var(--violet-200)]"
                    } ${props.disabled ? "opacity-50 cursor-not-allowed bg-[var(--gray-100)]" : ""}`,
                option: "text-[var(--gray-700)] font-light",
                placeholderOption: "text-[var(--gray-500)]",
                error: "text-sm text-[var(--rose)] mt-1",
                helpText: "text-sm text-[var(--gray-400)] mt-1",
            };
        }

        // Default styles
        return {
            container: "flex w-full flex-col gap-2",
            label: "text-sm font-medium text-white",
            selectWrapper: "relative w-full",
            iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--violet-200)] z-10",
            arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--violet-200)] z-10",
            select: `w-full rounded-lg text-sm font-light bg-white border text-[var(--gray-700)] focus:outline-none focus:ring-2 appearance-none py-3 transition-all duration-200 ${icon ? 'pl-10' : 'pl-3'} pr-10 ${error
                ? 'border-[var(--rose)] focus:ring-[var(--rose)] focus:border-[var(--rose)]'
                : 'border-[var(--violet-100)] focus:ring-[var(--violet-200)] focus:border-[var(--violet-200)] hover:border-[var(--violet-200)]'
                } ${props.disabled ? 'opacity-50 cursor-not-allowed bg-[var(--gray-100)]' : ''}`,
            option: "text-[var(--gray-700)] font-light",
            placeholderOption: "text-[var(--gray-500)]",
            error: "text-sm text-[var(--rose)] mt-1",
            helpText: "text-sm text-[var(--gray-400)] mt-1"
        };
    };

    const styles = getStyles();

    return (
        <div className={styles.container}>
            {label && (
                <label htmlFor={selectId} className={styles.label}>
                    {label}
                </label>
            )}

            <div className={`${styles.selectWrapper} ${variant === 'form' ? 'flex' : ''}`}>
                {icon && (
                    <div className={styles.iconContainer}>
                        {icon}
                    </div>
                )}

                <select
                    ref={ref}
                    id={selectId}
                    className={`${styles.select} ${className}`}
                    onChange={handleChange}
                    aria-invalid={!!error}
                    aria-describedby={
                        error ? `${selectId}-error` : helpText ? `${selectId}-help` : undefined
                    }
                    {...props}
                >
                    {placeholder && (
                        <option value={0} className={styles.placeholderOption}>
                            {placeholder}
                        </option>
                    )}
                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            className={styles.option}
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <div className={styles.arrowContainer}>
                    <ArrowDown className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
                </div>
            </div>

            {error && (
                <p id={`${selectId}-error`} role="alert" className={styles.error}>{error}</p>
            )}
            {helpText && !error && (
                <p id={`${selectId}-help`} className={styles.helpText}>{helpText}</p>
            )}
        </div>
    );
}