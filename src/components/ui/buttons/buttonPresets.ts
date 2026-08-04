type AuthButtonPreset = {
    variant?: "primary" | "secondary";
    fullWidth?: boolean;
    size?: "sm" | "md" | "lg";
    rounded?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
    className?: string;
};

export const authPrimary: AuthButtonPreset = {
    variant: "primary",
    fullWidth: true,
    size: "sm",
    rounded: "lg",
    className: "h-11 shadow-sm text-sm",
};

export const authOutline: AuthButtonPreset = {
    variant: "secondary",
    fullWidth: true,
    size: "sm",
    rounded: "lg",
    className: "h-11 text-sm",
};
