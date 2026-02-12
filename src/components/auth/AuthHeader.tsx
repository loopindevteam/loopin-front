"use client";

import Image from "next/image";
import React from "react";

interface AuthHeaderProps {
    title: string;
    subtitle?: string;
    showLogo?: boolean;
}

export function AuthHeader({ title, subtitle, showLogo = true }: AuthHeaderProps) {
    return (
        <div className="flex flex-col items-center gap-3 mb-6">
            {showLogo && (
                <div className="flex items-center justify-center mb-2">
                    <Image
                        src="/logos/logo.svg"
                        alt="Logo Loopin"
                        className="h-6 w-auto"
                        width={100}
                        height={30}
                    />
                </div>
            )}
            <div className="text-center">
                <h2 className="text-lg font-semibold text-[var(--black)]">
                    {title}
                </h2>
                {subtitle && (
                    <p className="text-sm text-gray-500 mt-1">
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}

