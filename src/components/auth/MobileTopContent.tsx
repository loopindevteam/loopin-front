"use client";

import Image from "next/image";
import React from "react";

interface MobileTopContentProps {
    title: string;
    subtitle?: string;
    showLogo?: boolean;
}

export function MobileTopContent({ title, subtitle, showLogo = true }: MobileTopContentProps) {
    return (
        <div className="flex flex-col items-center justify-center px-6">
            {showLogo && (
                <div className="flex items-center justify-center mb-4">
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

