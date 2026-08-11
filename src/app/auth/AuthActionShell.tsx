'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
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
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[var(--violet-50)] to-white p-4 sm:p-6 md:p-8">

            <div className="absolute top-20 left-10 hidden h-20 w-20 animate-pulse rounded-full bg-[var(--rose)]/20 md:block"></div>
            <div className="absolute bottom-20 right-10 hidden h-32 w-32 animate-pulse rounded-full bg-[var(--violet)]/20 delay-1000 md:block"></div>

            <div className="z-10 mx-auto w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl md:max-w-2xl">
                <div className="p-6 sm:p-8 md:p-10">
                    <div className="mb-6 text-center sm:mb-8">
                        <div className="mb-4 flex items-center justify-center">
                            <Link href="/" aria-label="Ir al inicio">
                                <Image
                                    src="/logos/logo.svg"
                                    alt="Logo Loopin"
                                    className="h-8 w-auto"
                                    width={120}
                                    height={40}
                                    sizes={IMAGE_SIZES.logo}
                                />
                            </Link>
                        </div>
                        <h2 className="mb-2 text-2xl font-bold text-[var(--violet)] md:text-3xl">
                            {title}
                        </h2>
                    </div>

                    {children}

                    <div className="mt-4 flex flex-col space-y-4">
                        <button type="button"
                            className="inline-flex items-center justify-center text-sm text-gray-500 transition-colors hover:text-[var(--violet)]"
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
