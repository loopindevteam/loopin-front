import { ReactElement, forwardRef, InputHTMLAttributes, useId, useRef, useCallback } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    icon?: ReactElement;
    variant?: "default" | "error" | "success" | "outline" | "minimal" | "modal";
    allowOnlyLetters?: boolean;
    allowOnlyNumbers?: boolean;
    label?: string;
    error?: string;
    helpText?: string;
}

const variantStyles = {
    default: "bg-[var(--violet-50)] focus-within:ring-[var(--violet-200)] border-[var(--violet-200)] hover:border-[var(--violet)] transition-all duration-200",
    error: "bg-[var(--violet-50)] focus-within:ring-red-300 border-red-500",
    success: "bg-[var(--violet-50)] focus-within:ring-green-300 border-green-500",
    outline: "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet)] hover:bg-[var(--violet)] hover:border-[var(--violet)] transition-all duration-200",
    minimal: "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet-200)] hover:border-[var(--violet)] transition-all duration-200",
    modal: "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet-200)] transition-all duration-200",
};

const disabledStyles = {
    default: "bg-gray-100 border-gray-300 cursor-not-allowed",
    error: "bg-gray-100 border-gray-300 cursor-not-allowed",
    success: "bg-gray-100 border-gray-300 cursor-not-allowed",
    outline: "bg-gray-100 border-gray-300 cursor-not-allowed",
    minimal: "bg-gray-100 border-gray-300 cursor-not-allowed",
    modal: "bg-gray-100 border-gray-300 cursor-not-allowed",
};

const labelColorStyles = {
    default: "text-[var(--black)]",
    outline: "text-[var(--violet-100)]",
    modal: "text-[var(--violet-100)]",
    disabled: "text-gray-400",
};

const inputTextStyles = {
    default: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-50",
    error: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-50",
    success: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-50",
    outline: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-50 group-hover:text-white group-hover:placeholder:text-white",
    minimal: "text-[var(--black)] placeholder:text-gray-400 placeholder:opacity-50",
    modal: "text-white placeholder:text-[var(--violet-200)] placeholder:opacity-50",
    disabled: "text-gray-400 placeholder:text-gray-400 cursor-not-allowed",
};

const iconStyles = {
    default: "text-[var(--violet)]",
    outline: "text-[var(--violet)] group-hover:text-white",
    minimal: "text-[var(--violet)]",
    modal: "text-[var(--violet-200)]",
    disabled: "text-gray-400",
};

const Input = forwardRef<HTMLInputElement, InputProps>(({
    name,
    type = "text",
    placeholder = "",
    icon,
    variant = "default",
    className = "",
    allowOnlyLetters = false,
    allowOnlyNumbers = false,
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

    const setRefs = useCallback(
        (el: HTMLInputElement | null) => {
            (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) (ref as React.MutableRefObject<HTMLInputElement | null>).current = el;
        },
        [ref]
    );

    const handleWrapperClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (disabled || !inputRef.current) return;
        if (e.target === inputRef.current) return;
        if (type === "date" && typeof inputRef.current.showPicker === "function") {
            inputRef.current.showPicker();
        } else {
            inputRef.current.focus();
        }
    };

    // Si hay error, usar variant error automáticamente (pero solo si no está disabled)
    const finalVariant = disabled ? "disabled" : (error ? "error" : variant);
    
    // Auto-detectar labelColor basado en variant y disabled state
    const finalLabelColor = disabled ? "disabled" : (variant === "outline" || variant === "modal" ? variant : "default");
    
    // Determinar estilos del contenedor basado en disabled state
    const containerStyles = disabled ? disabledStyles[variant] : variantStyles[finalVariant === "disabled" ? variant : finalVariant];
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (disabled) return;
        
        if (allowOnlyLetters && !/^[a-zA-ZáéíóúüÁÉÍÓÚÜñÑ\s\b]$/.test(e.key) && e.key.length === 1) {
            e.preventDefault();
        }
        if (allowOnlyNumbers && !/[0-9]/.test(e.key) && e.key.length === 1) {
            e.preventDefault();
        }
        if (props.onKeyDown) props.onKeyDown(e);
    };

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className={`block text-sm font-light mb-2 ${labelColorStyles[finalLabelColor]}`}>
                    {label}
                </label>
            )}
            
            <div
                role={type === "date" ? "button" : undefined}
                tabIndex={type === "date" ? -1 : undefined}
                onClick={handleWrapperClick}
                className={`flex items-center rounded-md px-3 py-2 w-full 
                ${!disabled ? 'focus-within:ring-2' : ''} border 
                ${variant === 'outline' ? 'group' : ''}
                ${type === "date" && !disabled ? "cursor-pointer" : ""}
                ${containerStyles} 
                ${className}`}
            >
                {icon && (
                    <div className={`w-5 h-5 mr-2 flex items-center justify-center flex-shrink-0 pointer-events-none ${iconStyles[disabled ? 'disabled' : (variant === 'outline' ? 'outline' : variant === 'modal' ? 'modal' : 'default')]}`}>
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
                    onKeyDown={handleKeyDown}
                    className={`bg-transparent border-none outline-none text-md font-light placeholder:font-normal w-full min-w-0 ${inputTextStyles[disabled ? 'disabled' : finalVariant]} input-${variant} ${type === "date" && icon ? "form-input-date-hide-native-icon cursor-pointer" : ""}`}
                    {...props}
                />
            </div>
            
            {error && !disabled && (
                <p className="mt-1 text-sm text-red-300">{error}</p>
            )}
            {helpText && !error && (
                <p className={`mt-1 text-sm ${disabled ? 'text-gray-400' : (variant === 'outline' || variant === 'modal' ? 'text-[var(--violet-200)]' : 'text-gray-500')}`}>{helpText}</p>
            )}
        </div>
    );
});

Input.displayName = "Input";
export default Input;