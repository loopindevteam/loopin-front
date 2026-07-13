import type { Metadata } from 'next';
import { Suspense } from 'react';
import SpinnerLoader from '@/components/ui/SpinerLoader';
import { EncargadoRegisterStep1Container } from './EncargadoRegisterStep1Container';

export const metadata: Metadata = {
    title: 'Registro encargado | Loopin',
    description: 'Registrá tu negocio en Loopin.',
};

function EncargadoRegisterStep1Fallback() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <SpinnerLoader color="text-[var(--violet)]" size="h-8 w-8" />
        </div>
    );
}

export default function EncargadoRegisterStep1Page() {
    return (
        <Suspense fallback={<EncargadoRegisterStep1Fallback />}>
            <EncargadoRegisterStep1Container />
        </Suspense>
    );
}
