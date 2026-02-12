"use client";

import React from "react";

interface AuthBottomSheetProps {
    children: React.ReactNode;
}

export function AuthBottomSheet({ children }: AuthBottomSheetProps) {
    return (
        <div className="w-full h-full flex flex-col">
            <div className="p-6 pb-8 flex-1 overflow-y-auto">
                {children}
            </div>
        </div>
    );
}
