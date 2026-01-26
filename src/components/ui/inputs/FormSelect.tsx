import { ArrowDown } from 'lucide-react';
import React, { forwardRef, ReactElement, useId } from 'react';

interface SelectOption {
    value: string | number;
    label: string;
}

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    helpText?: string;
    options: SelectOption[];
    placeholder?: string;
    icon?: ReactElement;
    onCustomChange?: (value: string | number) => void;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(({
    label,
    error,
    helpText,
    options,
    placeholder,
    icon,
    className = '',
    id,
    onChange,
    onCustomChange,
    disabled = false,
    ...props
}, ref) => {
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

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={selectId} className="block text-xs font-medium text-[var(--violet)] mb-1">
                    {label}
                </label>
            )}

            <div className={`
                relative flex items-center rounded-md w-full h-12
                border transition-all duration-200
                ${error 
                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-200' 
                    : 'border-[var(--violet-200)] focus-within:border-[var(--violet)] focus-within:ring-2 focus-within:ring-[var(--violet-200)]'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'bg-transparent'}
            `}>
                {icon && (
                    <div className={`
                        absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none z-20
                        ${error ? 'text-red-500' : 'text-[var(--violet)]'}
                    `}>
                        {icon}
                    </div>
                )}

                <select
                    ref={ref}
                    id={selectId}
                    className={`
                        w-full bg-transparent border-none outline-none 
                        text-sm font-light appearance-none
                        text-[var(--violet)] 
                        py-2
                        ${icon ? 'pl-10' : 'pl-3'} 
                        pr-10
                        ${disabled ? 'cursor-not-allowed' : ''}
                        ${className}
                    `}
                    onChange={handleChange}
                    disabled={disabled}
                    {...props}
                >
                    {placeholder && (
                        <option value={0} className="text-[var(--violet-200)]">
                            {placeholder}
                        </option>
                    )}
                    {options.map((option) => (
                        <option
                            key={option.value}
                            value={option.value}
                            className="text-gray-700 bg-white"
                        >
                            {option.label}
                        </option>
                    ))}
                </select>

                <div className={`
                    absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none z-10
                    ${error ? 'text-red-500' : 'text-[var(--violet)]'}
                `}>
                    <ArrowDown className="w-4 h-4" />
                </div>
            </div>

            {error && !disabled && (
                <p className="mt-1 text-xs text-red-500">{error}</p>
            )}
            {helpText && !error && (
                <p className="mt-1 text-xs text-[var(--violet-200)]">{helpText}</p>
            )}
        </div>
    );
});

FormSelect.displayName = 'FormSelect';

