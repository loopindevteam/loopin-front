"use client";

import React from 'react';

interface TableFilterFieldProps {
    children: React.ReactNode;
    className?: string;
}

export function TableFilterField({
    children,
    className = 'w-full sm:min-w-[12rem] sm:w-auto',
}: TableFilterFieldProps) {
    return <div className={className}>{children}</div>;
}
