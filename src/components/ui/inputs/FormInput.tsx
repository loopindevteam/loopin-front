import { ReactElement, forwardRef, InputHTMLAttributes, useId } from "react";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    icon?: ReactElement;
    label?: string;
    error?: string;
    helpText?: string;
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(({
    name,
    type = "text",
    placeholder = "",
    icon,
    className = "",
    label,
    error,
    helpText,
    id,
    disabled = false,
    ...props
}, ref) => {
    const generatedId = useId();
    const inputId = id || name || generatedId;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-xs font-medium text-[var(--violet)] mb-1">
                    {label}
                </label>
            )}
            
            <div className={`
                flex items-center rounded-md px-3 w-full h-12
                border transition-all duration-200
                ${error 
                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-200' 
                    : 'border-[var(--violet-200)] focus-within:border-[var(--violet)] focus-within:ring-2 focus-within:ring-[var(--violet-200)]'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'bg-transparent'}
                ${className}
            `}>
                {icon && (
                    <div className={`w-5 h-5 mr-2 flex items-center justify-center ${
                        error ? 'text-red-500' : 'text-[var(--violet)]'
                    }`}>
                        {icon}
                    </div>
                )}
                <input
                    ref={ref}
                    type={type}
                    name={name}
                    id={inputId}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`
                        bg-transparent border-none outline-none 
                        text-sm font-light w-full
                        text-[var(--violet)] 
                        placeholder:text-[var(--violet-200)] 
                        placeholder:opacity-60
                        input-form
                        ${type === "date" && icon ? "relative form-input-date-hide-native-icon" : ""}
                        ${disabled ? 'cursor-not-allowed' : ''}
                    `}
                    {...props}
                />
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

FormInput.displayName = "FormInput";
export default FormInput;

