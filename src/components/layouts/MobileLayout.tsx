"use client";

import { ReactNode } from 'react';

interface MobilePaddingProps {
    children: ReactNode;
    className?: string;
}

export default function MobileLayout({ children, className = '' }: MobilePaddingProps) {
    return (
        <div
            className={`md:contents space-y-6 px-5 pt-5 pb-24 md:flex md:flex-col md:gap-6 md:space-y-0 md:px-0 md:pt-0 md:pb-0 ${className}`}
        >
            {children}
        </div>
    );
}