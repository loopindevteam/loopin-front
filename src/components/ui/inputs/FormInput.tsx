import { ReactElement, InputHTMLAttributes, useId, useRef, useCallback, type ReactNode, type Ref } from "react";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    ref?: Ref<HTMLInputElement>;
    icon?: ReactElement;
    suffix?: ReactNode;
    label?: string;
    error?: string;
    helpText?: string;
}

function FormInput({
    ref,
    name,
    type = "text",
    placeholder = "",
    icon,
    suffix,
    className = "",
    label,
    error,
    helpText,
    id,
    disabled = false,
    ...props
}: FormInputProps) {
    const generatedId = useId();
    const inputId = id || name || generatedId;
    const inputRef = useRef<HTMLInputElement>(null);

    const setRefs = useCallback(
        (el: HTMLInputElement | null) => {
            (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
        },
        [ref]
    );

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-xs font-medium text-[var(--violet)] mb-1">
                    {label}
                </label>
            )}

            <div
                className={`
                flex items-center rounded-md px-3 w-full h-12
                border transition-all duration-200
                ${error
                    ? 'border-[var(--error)] focus-within:border-[var(--error)] focus-within:ring-2 focus-within:ring-[var(--error-100)]'
                    : 'border-[var(--violet-200)] focus-within:border-[var(--violet)] focus-within:ring-2 focus-within:ring-[var(--violet-200)]'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed bg-[var(--gray-100)]' : 'bg-transparent'}
                ${type === "date" && !disabled ? "cursor-pointer" : ""}
                ${className}
            `}
            >
                {icon && (
                    <div className={`w-5 h-5 mr-2 flex items-center justify-center flex-shrink-0 pointer-events-none ${
                        error ? 'text-[var(--error)]' : 'text-[var(--violet)]'
                    }`}>
                        {icon}
                    </div>
                )}
                <input
                    ref={setRefs}
                    type={type}
                    name={name}
                    id={inputId}
                    placeholder={placeholder}
                    disabled={disabled}
                    aria-invalid={!!error && !disabled}
                    aria-describedby={
                        error && !disabled
                            ? `${inputId}-error`
                            : helpText
                              ? `${inputId}-help`
                              : undefined
                    }
                    className={`
                        bg-transparent border-none outline-none
                        text-sm font-light w-full min-w-0
                        text-[var(--violet)]
                        placeholder:text-[var(--violet-200)]
                        placeholder:opacity-45
                        input-form
                        ${type === "date" && icon ? "relative form-input-date-hide-native-icon cursor-pointer" : ""}
                        ${disabled ? 'cursor-not-allowed' : ''}
                    `}
                    {...props}
                />
                {suffix && (
                    <div className="ml-2 flex flex-shrink-0 items-center justify-center">
                        {suffix}
                    </div>
                )}
            </div>

            {error && !disabled && (
                <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs text-[var(--error)]">{error}</p>
            )}
            {helpText && !error && (
                <p id={`${inputId}-help`} className="mt-1 text-xs text-[var(--violet-200)]">{helpText}</p>
            )}
        </div>
    );
}

export default FormInput;
