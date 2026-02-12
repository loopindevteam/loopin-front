"use client";

import React from "react";
import Button from "@/components/ui/buttons/Button";
import GmailIcon from "@/components/icons/Gmail";

interface SocialButtonProps {
    onClick: () => void;
    isLoading?: boolean;
    disabled?: boolean;
    label?: string;
}

export function SocialButton({ 
    onClick, 
    isLoading = false, 
    disabled = false,
    label = "Continuar con Google"
}: SocialButtonProps) {
    return (
        <Button
            onClick={onClick}
            variant="primary"
            className="h-12 text-sm flex items-center justify-center gap-2 font-medium shadow-sm"
            rounded="lg"
            disabled={isLoading || disabled}
            fullWidth
        >
            {isLoading ? (
                <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Conectando...</span>
                </div>
            ) : (
                <>
                    <GmailIcon className="w-5 h-5" />
                    {label}
                </>
            )}
        </Button>
    );
}

