import { ReactElement, forwardRef, InputHTMLAttributes, useId, useRef, useCallback } from "react";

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
    const inputRef = useRef<HTMLInputElement>(null);
    const { ref: refFromProps, ...restProps } = props as FormInputProps & { ref?: React.Ref<HTMLInputElement> };

    const setRefs = useCallback(
        (el: HTMLInputElement | null) => {
            (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
            if (typeof refFromProps === "function") refFromProps(el);
            else if (refFromProps) (refFromProps as React.MutableRefObject<HTMLInputElement | null>).current = el;
        },
        [ref, refFromProps]
    );

    const handleWrapperClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled || !inputRef.current) return;
        // Si el clic fue directamente en el input, no hacer nada (dejar que el input maneje foco y tipeo)
        if (e.target === inputRef.current) return;
        if (type === "date" && typeof inputRef.current.showPicker === "function") {
            inputRef.current.showPicker();
        } else {
            inputRef.current.focus();
        }
    };

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-xs font-medium text-[var(--violet)] mb-1">
                    {label}
                </label>
            )}
            
            <div
                role={type === "date" ? "button" : undefined}
                tabIndex={type === "date" ? -1 : undefined}
                onClick={handleWrapperClick}
                className={`
                flex items-center rounded-md px-3 w-full h-12
                border transition-all duration-200
                ${error 
                    ? 'border-red-500 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-200' 
                    : 'border-[var(--violet-200)] focus-within:border-[var(--violet)] focus-within:ring-2 focus-within:ring-[var(--violet-200)]'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-50' : 'bg-transparent'}
                ${type === "date" && !disabled ? "cursor-pointer" : ""}
                ${className}
            `}
            >
                {icon && (
                    <div className={`w-5 h-5 mr-2 flex items-center justify-center flex-shrink-0 pointer-events-none ${
                        error ? 'text-red-500' : 'text-[var(--violet)]'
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
                    className={`
                        bg-transparent border-none outline-none 
                        text-sm font-light w-full min-w-0
                        text-[var(--violet)] 
                        placeholder:text-[var(--violet-200)] 
                        placeholder:opacity-60
                        input-form
                        ${type === "date" && icon ? "relative form-input-date-hide-native-icon cursor-pointer" : ""}
                        ${disabled ? 'cursor-not-allowed' : ''}
                    `}
                    {...restProps}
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

