'use client';

import { CheckCircle, Key, XCircle } from 'lucide-react';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import type { AuthFlowStatus } from './authFlowTypes';

export default function AuthStatusIcon({ status }: { status: AuthFlowStatus }) {
    switch (status) {
        case 'processing':
            return (
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--violet-50)]">
                    <SpinnerLoader color="text-[var(--violet)]" size="h-6 w-6" />
                </div>
            );
        case 'done':
            return (
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--violet-50)]">
                    <CheckCircle className="h-7 w-7 text-[var(--violet)]" />
                </div>
            );
        case 'error':
            return (
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[var(--error-100,#fecaca)] bg-[var(--error-50,#fef2f2)]">
                    <XCircle className="h-7 w-7 text-[var(--error)]" />
                </div>
            );
        default:
            return (
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--violet-50)]">
                    <Key className="h-7 w-7 text-[var(--violet)]" />
                </div>
            );
    }
}
