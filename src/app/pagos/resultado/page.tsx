import type { Metadata } from 'next';
import Image from 'next/image';
import { PAYMENT_RETURN } from '@/lib/business/plan/subscriptionCopy';

export const metadata: Metadata = {
    title: 'Resultado del pago | Loopin',
    description: 'Cerrá esta ventana y volvé a Loopin',
    robots: {
        index: false,
        follow: false,
    },
};

export default function PaymentResultPage() {
    return (
        <main className="flex min-h-dvh flex-col items-center justify-center bg-gradient-to-br from-[var(--violet-50)] via-white to-[var(--violet-0)] px-6 py-16 text-center">
            <Image
                src="/logos/logo-violet.svg"
                alt="Loopin"
                width={140}
                height={48}
                priority
                className="mb-8 h-auto w-36"
            />
            <h1 className="text-2xl font-bold text-[var(--lp-color-text)]">
                {PAYMENT_RETURN.title}
            </h1>
            <p className="mt-3 max-w-md text-sm text-[var(--lp-color-text-secondary)]">
                {PAYMENT_RETURN.message}
            </p>
        </main>
    );
}
