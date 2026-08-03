import { ReactElement, InputHTMLAttributes, useId, useRef, useCallback, type Ref } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    ref?: Ref<HTMLInputElement>;    icon?: ReactElement;
    variant?: "default" | "error" | "success" | "outline" | "minimal" | "modal" | "desktop";
    allowOnlyLetters?: boolean;
    allowOnlyNumbers?: boolean;
    label?: string;
    error?: string;
    helpText?: string;
    /** Altura y texto más chicos (p. ej. barra de búsqueda en filtros) */
    compact?: boolean;
}

const variantStyles = {
    default: "bg-[var(--violet-50)] focus-within:ring-[var(--violet-200)] border-[var(--violet-200)] hover:border-[var(--violet)] transition-all duration-200",
    error: "bg-[var(--violet-50)] focus-within:ring-[var(--error-400)] border-[var(--error)]",
    success: "bg-[var(--violet-50)] focus-within:ring-[var(--success-400)] border-[var(--success)]",
    outline: "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet)] hover:bg-[var(--violet)] hover:border-[var(--violet)] transition-all duration-200",
    minimal: "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet-200)] hover:border-[var(--violet)] transition-all duration-200",
    modal: "bg-transparent focus-within:ring-[var(--violet-200)] border-[var(--violet-200)] transition-all duration-200",
    desktop: "bg-white focus-within:ring-[var(--violet-200)] focus-within:border-[var(--violet-200)] border-[var(--violet-100)] hover:border-[var(--violet-200)] transition-all duration-200 rounded-lg",
};

const disabledStyles = {
    default: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed",
    error: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed",
    success: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed",
    outline: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed",
    minimal: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed",
    modal: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed",
    desktop: "bg-[var(--gray-100)] border-[var(--gray-300)] cursor-not-allowed opacity-50",
};

const labelColorStyles = {
    default: "text-[var(--black)]",
    outline: "text-[var(--violet-100)]",
    modal: "text-[var(--violet-100)]",
    desktop: "text-[var(--gray-600)]",
    disabled: "text-[var(--gray-400)]",
};

const inputTextStyles = {
    default: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-[0.68]",
    error: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-[0.68]",
    success: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-[0.68]",
    outline: "text-[var(--violet)] placeholder:text-[var(--violet)] placeholder:opacity-[0.68] group-hover:text-white group-hover:placeholder:text-white group-hover:placeholder:opacity-90",
    minimal: "text-[var(--black)] placeholder:text-[var(--gray-500)] placeholder:opacity-80",
    modal: "text-white placeholder:text-[var(--violet-100)] placeholder:opacity-[0.82]",
    disabled: "text-[var(--gray-400)] placeholder:text-[var(--gray-400)] cursor-not-allowed",
    desktop: "text-sm text-[var(--gray-700)] placeholder:text-[var(--gray-500)] placeholder:opacity-100",
};

const iconStyles = {
    default: "text-[var(--violet)]",
    outline: "text-[var(--violet)] group-hover:text-white",
    minimal: "text-[var(--violet)]",
    /** Modal violeta: icono claro y un poco más grande para buen contraste */
    modal: "text-white opacity-95 [&_svg]:size-[18px] [&_svg]:shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.15)]",
    desktop: "text-[var(--violet-200)]",
    disabled: "text-[var(--gray-400)]",
};

function Input({
    ref,
    name,    type = "text",
    placeholder = "",
    icon,
    variant = "default",
    className = "",
    compact = false,
    allowOnlyLetters = false,
    allowOnlyNumbers = false,
    label,
    error,
    helpText,
    id,
    disabled = false,
    ...props
}: InputProps) {    const generatedId = useId();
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

    // Si hay error, usar variant error automáticamente (pero solo si no está disabled)
    const finalVariant = disabled ? "disabled" : (error ? "error" : variant);
    
    // Auto-detectar labelColor basado en variant y disabled state
    const finalLabelColor = disabled
        ? "disabled"
        : variant === "desktop"
          ? "desktop"
          : variant === "outline" || variant === "modal"
            ? variant
            : "default";

    const isDesktop = variant === "desktop";

    // Determinar estilos del contenedor basado en disabled state
    const containerStyles = disabled
        ? disabledStyles[variant]
        : variantStyles[finalVariant === "disabled" ? variant : finalVariant];

    const resolvedInputTextStyle = disabled
        ? "disabled"
        : isDesktop && !error
          ? "desktop"
          : finalVariant;

    const resolvedIconStyle = disabled
        ? "disabled"
        : isDesktop
          ? "desktop"
          : variant === "outline"
            ? "outline"
            : variant === "modal"
              ? "modal"
              : "default";
    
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
        <div className={`w-full ${isDesktop && label ? "flex flex-col gap-2" : ""}`}>
            {label && (
                <label
                    htmlFor={inputId}
                    className={
                        isDesktop
                            ? `block text-sm font-medium ${labelColorStyles[finalLabelColor]}`
                            : `mb-2 block font-light ${compact ? "text-xs" : "text-sm"} ${labelColorStyles[finalLabelColor]}`
                    }
                >
                    {label}
                </label>
            )}

            <div
                className={`flex w-full items-center border ${isDesktop ? "rounded-lg" : "rounded-md"} ${compact ? "px-2.5 py-1.5" : isDesktop ? "px-3 py-3" : "px-3 py-2"}
                ${!disabled ? 'focus-within:ring-2' : ''} 
                ${variant === 'outline' ? 'group' : ''}
                ${type === "date" && !disabled ? "cursor-pointer" : ""}
                ${containerStyles} 
                ${className}`}
            >
                {icon && (
                    <div
                        className={`${variant === "modal" ? "mr-2.5 h-6 w-6" : compact ? "mr-1.5 h-4 w-4 [&_svg]:size-4" : "mr-2 h-5 w-5"} flex flex-shrink-0 items-center justify-center pointer-events-none ${iconStyles[resolvedIconStyle]}`}
                    >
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
                    aria-invalid={!!error && !disabled}
                    aria-describedby={
                        error && !disabled
                            ? `${inputId}-error`
                            : helpText
                              ? `${inputId}-help`
                              : undefined
                    }
                    className={`min-w-0 w-full border-none bg-transparent font-light outline-none placeholder:font-normal ${compact || isDesktop ? "text-sm" : "text-md"} ${inputTextStyles[resolvedInputTextStyle]} input-${variant} ${type === "date" && icon ? "form-input-date-hide-native-icon cursor-pointer" : ""}`}
                    {...props}
                />
            </div>

            {error && !disabled && (
                <p id={`${inputId}-error`} role="alert" className="mt-1 text-sm text-[var(--error-400)]">{error}</p>
            )}
            {helpText && !error && (
                <p id={`${inputId}-help`} className={`mt-1 text-sm ${disabled ? 'text-[var(--gray-400)]' : (variant === 'outline' || variant === 'modal' ? 'text-[var(--violet-200)]' : 'text-[var(--gray-500)]')}`}>{helpText}</p>
            )}
        </div>
    );
}

export default Input;