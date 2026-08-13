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
        <>
            <style>{`
                @keyframes google-border-spin {
                    100% { transform: rotate(360deg); }
                }

                .google-border-animated {
                    position: relative;
                    background: white !important;
                    color: var(--violet) !important;
                    overflow: hidden;
                    z-index: 0;
                    border: none !important;
                    border-radius: 8px;
                }

                .google-border-animated::before {
                    content: '';
                    position: absolute;
                    z-index: -2;
                    left: -50%;
                    top: -50%;
                    width: 200%;
                    height: 200%;
                    background: conic-gradient(
                        from 0deg,
                        #4285F4 0deg,
                        #EA4335 90deg,
                        #FBBC05 180deg,
                        #34A853 270deg,
                        #4285F4 360deg
                    );
                    animation: google-border-spin 3s linear infinite;
                    filter: drop-shadow(0 0 4px rgba(66, 133, 244, 0.7))
                            drop-shadow(0 0 8px rgba(234, 67, 53, 0.4))
                            drop-shadow(0 0 6px rgba(251, 188, 5, 0.4))
                            drop-shadow(0 0 6px rgba(52, 168, 83, 0.4));
                }

                .google-border-animated::after {
                    content: '';
                    position: absolute;
                    z-index: -1;
                    inset: 2px;
                    background: white;
                    border-radius: 6px;
                }

                .google-border-animated:hover:not(:disabled) {
                    box-shadow: 0 1px 3px rgba(60,64,67,0.3), 0 4px 8px 3px rgba(60,64,67,0.15);
                }

                .google-border-animated:disabled {
                    opacity: 0.6;
                }

                .google-border-animated:disabled::before {
                    animation-play-state: paused;
                    filter: grayscale(0.8);
                }
            `}</style>
            
            <Button
                onClick={onClick}
                variant="secondary"
                size="sm"
                rounded="lg"
                className="google-border-animated h-11 text-sm flex items-center justify-center gap-3 font-medium"
                disabled={isLoading || disabled}
                fullWidth
            >
                {isLoading ? (
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-[var(--violet-100)] border-t-[var(--violet)] rounded-full animate-spin"></div>
                        <span>Conectando...</span>
                    </div>
                ) : (
                    <>
                        <GmailIcon className="w-5 h-5 shrink-0" />
                        <span className="tracking-tight">{label}</span>
                    </>
                )}
            </Button>
        </>
    );
}