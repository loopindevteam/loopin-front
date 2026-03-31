"use client";

import { ReactNode } from 'react';

interface MobilePaddingProps {
    children: ReactNode;
    className?: string;
}

export default function MobileLayout({ children, className = '' }: MobilePaddingProps) {
    return (
        <div className={`md:contents space-y-4 px-5 pb-20 md:flex md:flex-col md:gap-4 md:space-y-0 md:p-0 ${className}`}>
            {children}
        </div>
    );
}