"use client";

import React from "react";

interface AuthCardProps {
    children: React.ReactNode;
}

export function AuthCard({ children }: AuthCardProps) {
    return (
        <div className="w-full max-w-md mx-auto bg-white rounded-2xl shadow-xl p-6">
            {children}
        </div>
    );
}

