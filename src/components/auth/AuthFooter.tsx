"use client";

import React from "react";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

interface AuthFooterProps {
    // Register/Login toggle
    showToggle?: boolean;
    toggleText?: string;
    toggleLinkText?: string;
    onToggleClick?: () => void;
    
    // Back to home
    showBackToHome?: boolean;
    onBackToHome?: () => void;
}

export function AuthFooter({
    showToggle = true,
    toggleText,
    toggleLinkText,
    onToggleClick,
    showBackToHome = true,
    onBackToHome,
}: AuthFooterProps) {
    return (
        <div className="flex flex-col items-center gap-3 mt-6">
            {showToggle && (toggleText || toggleLinkText) && (
                <p className="text-xs text-gray-500">
                    {toggleText}
                    {onToggleClick ? (
                        <button
                            onClick={onToggleClick}
                            className="ml-1 text-[var(--violet)] hover:text-[var(--violet-200)] font-medium transition-colors"
                        >
                            {toggleLinkText}
                        </button>
                    ) : (
                        <span className="ml-1 text-[var(--violet)] font-medium">
                            {toggleLinkText}
                        </span>
                    )}
                </p>
            )}
            
            {showBackToHome && onBackToHome && (
                <button
                    onClick={onBackToHome}
                    className="inline-flex items-center text-gray-500 hover:text-[var(--violet)] transition-colors text-xs gap-1"
                >
                    <ArrowLeft size={14} />
                    Volver al inicio
                </button>
            )}
        </div>
    );
}

