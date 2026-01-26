"use client";

import React from "react";

export function AuthDivider() {
    return (
        <div className="relative my-2">
            {/* Left line segment */}
            <div className="absolute left-0 top-1/2 w-[calc(50%-60px)] border-t border-gray-200"></div>
            
            {/* Text */}
            <div className="relative flex justify-center text-xs">
                <span className="px-2 bg-white lg:bg-transparent text-gray-400">O continuá con</span>
            </div>
            
            {/* Right line segment */}
            <div className="absolute right-0 top-1/2 w-[calc(50%-60px)] border-t border-gray-200"></div>
        </div>
    );
}

