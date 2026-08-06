'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';

interface AuthActionShellProps {
    title: string;
    children: ReactNode;
}

/** Cromo visual compartido por los flujos de /auth (logo, tarjeta, volver al inicio). */
export default function AuthActionShell({ title, children }: AuthActionShellProps) {
    const router = useRouter();

    return (
        <div className="h-screen bg-gradient-to-br from-[var(--violet-50)] to-white flex items-center justify-center p-6">

            <div className="absolute top-20 left-10 w-20 h-20 bg-[var(--rose)]/20 rounded-full animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-32 h-32 bg-[var(--violet)]/20 rounded-full animate-pulse delay-1000"></div>

            <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden z-10">
                <div className="p-8">
                    <div className="text-center mb-8">
                        <div className="flex items-center justify-center mb-4">
                            <Image
                                src="/logos/logo.svg"
                                alt="Logo Loopin"
                                className="h-8 w-auto"
                                width={120}
                                height={40}
                                sizes={IMAGE_SIZES.logo}
                            />
                        </div>
                        <h2 className="text-3xl font-bold text-[var(--violet)] mb-2">
                            {title}
                        </h2>
                    </div>

                    {children}

                    <div className="flex flex-col space-y-4 mt-4">
                        <button type="button"
                            className="inline-flex items-center justify-center text-gray-500 hover:text-[var(--violet)] transition-colors text-sm"
                            onClick={() => router.push('/')}
                        >
                            <ArrowLeft size={16} className="mr-1" />
                            Volver al inicio
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
