"use client";

import { ArrowDown } from 'lucide-react';
import React, { ReactElement, useId, useState, type Ref } from 'react';
import { PANEL_CONTROL_RADIUS } from '@/lib/ui/panelChrome';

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
    variant?: 'default' | 'modal' | 'input' | 'form' | 'desktop' | 'outline' | 'onBrand';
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
    onFocus,
    onBlur,
    onMouseDown,
    ...props
}: SelectProps) {
    const generatedId = useId();
    const selectId = id || generatedId;
    /** Aprox. de abierto: native select no expone open/close. */
    const [isOpen, setIsOpen] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setIsOpen(false);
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
                label: "block text-xs font-medium text-[var(--lp-color-text-secondary)] mb-1",
                selectWrapper: `relative flex items-center rounded-md px-3 w-full h-12 border transition-all duration-200 focus-within:ring-2 ${error
                    ? 'border-[var(--error)] focus-within:border-[var(--error)] focus-within:ring-[var(--error-100)]'
                    : 'border-[var(--lp-color-border)] focus-within:border-[var(--lp-color-action-primary)] focus-within:ring-[var(--lp-color-action-primary)]/25'
                    } ${props.disabled ? 'opacity-50 cursor-not-allowed bg-[var(--gray-100)]' : 'bg-[var(--lp-color-surface)]'}`,
                iconContainer: "w-5 h-5 mr-2 flex items-center justify-center flex-shrink-0 pointer-events-none text-[var(--lp-color-text-secondary)]",
                arrowContainer: "w-5 h-5 ml-2 flex items-center justify-center flex-shrink-0 pointer-events-none text-[var(--lp-color-text-secondary)]",
                select: `min-w-0 w-full bg-transparent border-none outline-none text-sm font-light text-[var(--lp-color-text)] appearance-none ${props.disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`,
                option: "text-[var(--lp-color-text)] font-light",
                placeholderOption: "text-[var(--lp-color-text-secondary)] font-light",
                error: "mt-1 text-xs text-[var(--error)]",
                helpText: "mt-1 text-xs text-[var(--lp-color-text-secondary)]",
            };
        }

        if (variant === 'input') {
            const padY = compact ? "py-1.5" : "py-2";
            const padX = compact ? "pl-2.5" : "pl-3";
            const textSize = compact ? "text-sm" : "text-md";
            return {
                container: "w-full",
                label: "block text-sm font-medium mb-2 text-[var(--lp-color-text)]",
                selectWrapper: `relative flex items-center rounded-md w-full focus-within:ring-2 border transition-all duration-200 ${error
                    ? "bg-[var(--lp-color-surface-subtle)] focus-within:ring-[var(--error-400)] border-[var(--error)]"
                    : "bg-[var(--lp-color-surface-subtle)] focus-within:ring-[var(--lp-color-action-primary)]/25 border-[var(--lp-color-border)] hover:border-[var(--lp-color-border-strong)]"
                    } ${props.disabled ? "opacity-50 cursor-not-allowed" : ""}`,
                iconContainer: `absolute inset-y-0 left-0 flex items-center ${compact ? "pl-2.5" : "pl-3"} pointer-events-none text-[var(--lp-color-text-secondary)] z-10`,
                arrowContainer: `absolute inset-y-0 right-0 flex items-center ${compact ? "pr-2.5" : "pr-3"} pointer-events-none text-[var(--lp-color-text-secondary)] z-10`,
                select: `w-full bg-transparent border-none outline-none ${textSize} font-light text-[var(--lp-color-text)] ${padY} appearance-none ${icon ? (compact ? "pl-8" : "pl-10") : padX} ${compact ? "pr-8" : "pr-10"} ${props.disabled ? "cursor-not-allowed" : ""}`,
                option: "text-[var(--lp-color-text)] font-light",
                placeholderOption: "text-[var(--lp-color-text-secondary)] font-normal",
                error: "mt-1 text-sm text-[var(--error-400)]",
                helpText: "mt-1 text-sm text-[var(--lp-color-text-secondary)]",
            };
        }

        if (variant === 'outline') {
            return {
                container: "w-full",
                label: "block text-sm font-medium mb-2 text-[var(--lp-color-text)]",
                selectWrapper: `relative flex items-center rounded-md w-full focus-within:ring-2 border transition-all duration-200 group ${error
                    ? "bg-transparent focus-within:ring-[var(--error-400)] border-[var(--error)]"
                    : "bg-transparent focus-within:ring-[var(--lp-color-action-primary)]/25 border-[var(--lp-color-border-strong)] hover:bg-[var(--lp-color-surface-subtle)] hover:border-[var(--lp-color-action-primary)]"
                    } ${props.disabled ? "opacity-50 cursor-not-allowed" : ""}`,
                iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--lp-color-text-secondary)] z-10",
                arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--lp-color-text-secondary)] z-10",
                select: `w-full bg-transparent border-none outline-none text-sm font-light text-[var(--lp-color-text)] py-2 appearance-none ${icon ? 'pl-10' : 'pl-3'} pr-10 ${props.disabled ? "cursor-not-allowed" : ""}`,
                option: "text-[var(--lp-color-text)] font-light bg-white",
                placeholderOption: "text-[var(--lp-color-text-secondary)] font-light",
                error: "mt-1 text-sm text-[var(--error-400)]",
                helpText: "mt-1 text-sm text-[var(--lp-color-text-secondary)]",
            };
        }

        // Sobre superficies de marca (--lp-gradient-brand): glass translúcido,
        // no el tinte violeta pensado para fondo blanco (ver variant 'input').
        if (variant === 'onBrand') {
            return {
                container: "flex w-full flex-col gap-1",
                label: "text-xs font-medium text-white/80",
                selectWrapper: "relative w-full",
                iconContainer: "absolute inset-y-0 left-0 z-10 flex items-center pl-2.5 pointer-events-none text-white/70",
                arrowContainer: "absolute inset-y-0 right-0 z-10 flex items-center pr-2 pointer-events-none text-white/70",
                select: `w-full appearance-none rounded-md border bg-white/12 text-sm font-light text-white backdrop-blur-sm transition-all duration-200 focus:outline-none focus:ring-2 ${icon ? "pl-8" : "pl-2.5"} pr-8 py-2 ${error
                    ? "border-[var(--rose)] focus:ring-[var(--rose)]"
                    : "border-white/25 hover:border-white/40 focus:border-white/40 focus:ring-white/30"
                    } ${props.disabled ? "cursor-not-allowed opacity-50" : ""}`,
                option: "text-[var(--gray-700)] font-light",
                placeholderOption: "text-[var(--gray-500)]",
                error: "mt-1 text-xs text-[var(--rose)]",
                helpText: "mt-1 text-xs text-white/60",
            };
        }

        if (variant === 'desktop') {
            if (compact) {
                return {
                    container: "flex w-full flex-col gap-1",
                    label: "text-xs font-medium text-[var(--lp-color-text-secondary)]",
                    selectWrapper: "relative w-full",
                    iconContainer: "absolute inset-y-0 left-0 z-10 flex items-center pl-2.5 pointer-events-none text-[var(--lp-color-text-secondary)]",
                    arrowContainer: "absolute inset-y-0 right-0 z-10 flex items-center pr-2 pointer-events-none text-[var(--lp-color-text-secondary)]",
                    // h-9 + py-0: alineado con TOOLBAR_CONTROL_SELECT_CLASS.
                    // py-2 + h-9 clippea descendentes (p. ej. "categoría").
                    // PANEL_CONTROL_RADIUS: mismo radio que search / tabs / botones de toolbar.
                    select: `h-9 w-full appearance-none ${PANEL_CONTROL_RADIUS} border bg-[var(--lp-color-surface)] py-0 text-sm font-light leading-normal text-[var(--lp-color-text)] transition-all duration-200 focus:border-[var(--lp-color-action-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--lp-color-action-primary)]/25 ${icon ? "pl-8" : "pl-2.5"} pr-8 ${error
                        ? "border-[var(--rose)] focus:ring-[var(--rose)] focus:border-[var(--rose)]"
                        : "border-[var(--lp-color-border)] hover:border-[var(--lp-color-border-strong)]"
                        } ${props.disabled ? "cursor-not-allowed bg-[var(--gray-100)] opacity-50" : ""}`,
                    option: "text-[var(--lp-color-text)] font-light",
                    placeholderOption: "text-[var(--lp-color-text-secondary)]",
                    error: "mt-1 text-xs text-[var(--rose)]",
                    helpText: "mt-1 text-xs text-[var(--lp-color-text-secondary)]",
                };
            }
            return {
                container: "flex w-full flex-col gap-2",
                label: "text-sm font-medium text-[var(--lp-color-text-secondary)]",
                selectWrapper: "relative w-full",
                iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--lp-color-text-secondary)] z-10",
                arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--lp-color-text-secondary)] z-10",
                select: `w-full rounded-lg text-sm font-light bg-[var(--lp-color-surface)] border text-[var(--lp-color-text)] focus:outline-none focus:ring-2 appearance-none py-3 transition-all duration-200 ${icon ? "pl-10" : "pl-3"} pr-10 ${error
                    ? "border-[var(--rose)] focus:ring-[var(--rose)] focus:border-[var(--rose)]"
                    : "border-[var(--lp-color-border)] focus:ring-[var(--lp-color-action-primary)]/25 focus:border-[var(--lp-color-action-primary)] hover:border-[var(--lp-color-border-strong)]"
                    } ${props.disabled ? "opacity-50 cursor-not-allowed bg-[var(--gray-100)]" : ""}`,
                option: "text-[var(--lp-color-text)] font-light",
                placeholderOption: "text-[var(--lp-color-text-secondary)]",
                error: "text-sm text-[var(--rose)] mt-1",
                helpText: "text-sm text-[var(--lp-color-text-secondary)] mt-1",
            };
        }

        // Default styles
        return {
            container: "flex w-full flex-col gap-2",
            label: "text-sm font-medium text-[var(--lp-color-text)]",
            selectWrapper: "relative w-full",
            iconContainer: "absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-[var(--lp-color-text-secondary)] z-10",
            arrowContainer: "absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-[var(--lp-color-text-secondary)] z-10",
            select: `w-full rounded-lg text-sm font-light bg-[var(--lp-color-surface)] border text-[var(--lp-color-text)] focus:outline-none focus:ring-2 appearance-none py-3 transition-all duration-200 ${icon ? 'pl-10' : 'pl-3'} pr-10 ${error
                ? 'border-[var(--rose)] focus:ring-[var(--rose)] focus:border-[var(--rose)]'
                : 'border-[var(--lp-color-border)] focus:ring-[var(--lp-color-action-primary)]/25 focus:border-[var(--lp-color-action-primary)] hover:border-[var(--lp-color-border-strong)]'
                } ${props.disabled ? 'opacity-50 cursor-not-allowed bg-[var(--gray-100)]' : ''}`,
            option: "text-[var(--lp-color-text)] font-light",
            placeholderOption: "text-[var(--lp-color-text-secondary)]",
            error: "text-sm text-[var(--rose)] mt-1",
            helpText: "text-sm text-[var(--lp-color-text-secondary)] mt-1"
        };
    };

    const styles = getStyles();
    const arrowSize = compact ? "h-3.5 w-3.5" : "h-4 w-4";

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
                    onMouseDown={(event) => {
                        if (!props.disabled) setIsOpen(true);
                        onMouseDown?.(event);
                    }}
                    onFocus={(event) => {
                        if (!props.disabled) setIsOpen(true);
                        onFocus?.(event);
                    }}
                    onBlur={(event) => {
                        setIsOpen(false);
                        onBlur?.(event);
                    }}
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
                    <ArrowDown
                        className={`${arrowSize} transition-transform duration-200 ease-out ${
                            isOpen ? "rotate-180" : "rotate-0"
                        }`}
                        aria-hidden
                    />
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
