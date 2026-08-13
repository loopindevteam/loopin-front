'use client';

import { CheckCircle, Key, XCircle } from 'lucide-react';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import type { AuthFlowStatus } from './authFlowTypes';

export default function AuthStatusIcon({ status }: { status: AuthFlowStatus }) {
    switch (status) {
        case 'processing':
            return <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />;
        case 'done':
            return <CheckCircle className="w-16 h-16 text-green-500" />;
        case 'error':
            return <XCircle className="w-16 h-16 text-red-500" />;
        default:
            return <Key className="w-16 h-16 text-[var(--violet)]" />;
    }
}
