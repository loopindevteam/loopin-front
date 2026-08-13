"use client";

import { Suspense } from 'react';
import AuthContent from './AuthContent';
import SpinnerLoader from "@/components/ui/SpinerLoader";

function AuthLoading() {
    return (
        <div className="flex h-screen items-center justify-center bg-[var(--lp-color-canvas)] p-6">
            <div className="flex flex-col items-center gap-4">
                <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
                <p className="font-semibold text-[var(--violet)]">Cargando...</p>
            </div>
        </div>
    );
}

export default function AuthPageClient() {
    return (
        <Suspense fallback={<AuthLoading />}>
            <AuthContent />
        </Suspense>
    );
}
