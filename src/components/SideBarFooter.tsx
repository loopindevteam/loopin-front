"use client";

import Image from "next/image";

export default function SideBarFooter() {
    return (
        <div className="p-6 border-t border-white/20">
            <div className="text-center">
                <Image
                    src="/logos/logo-white.svg"
                    alt="Logo"
                    width={80}
                    height={32}
                    sizes="80px"
                    className="w-20 h-8 mx-auto opacity-70 hover:opacity-90 transition-opacity duration-200"
                />
                <p className="text-white/60 text-xs mt-2">© {new Date().getFullYear()} Loopin</p>
            </div>
        </div>
    );
}
