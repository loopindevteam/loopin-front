"use client";

import React from "react";

export function AuthDivider({ label = "O continuá con" }: { label?: string }) {
    return (
        <div className="relative my-2">
            <div className="absolute left-0 top-1/2 w-[calc(50%-4.5rem)] border-t border-gray-200" />
            <div className="relative flex justify-center text-xs">
                <span className="px-2 text-gray-400">{label}</span>
            </div>
            <div className="absolute right-0 top-1/2 w-[calc(50%-4.5rem)] border-t border-gray-200" />
        </div>
    );
}
