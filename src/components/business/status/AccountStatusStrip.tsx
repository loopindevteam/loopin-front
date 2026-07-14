'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { useSidebar } from '@/context/SideBarContext';
import { useAccountStatusStrip } from '@/hooks/business/useAccountStatusStrip';
import { ACCOUNT_STATUS_STRIP_HEIGHT } from '@/lib/business/accountStatus';
import type { AccountStatusVariant } from '@/lib/business/accountStatus';

const VARIANT_STYLES: Record<AccountStatusVariant, string> = {
    info: 'bg-sky-50 border-b border-sky-200 text-sky-900',
    warning: 'bg-amber-50 border-b border-amber-200 text-amber-900',
    critical: 'bg-red-50 border-b border-red-200 text-red-900',
    success: 'bg-emerald-50 border-b border-emerald-200 text-emerald-900',
};

const CTA_STYLES: Record<AccountStatusVariant, string> = {
    info: 'bg-sky-700 text-white hover:bg-sky-800',
    warning: 'bg-amber-700 text-white hover:bg-amber-800',
    critical: 'bg-red-700 text-white hover:bg-red-800',
    success: 'bg-emerald-700 text-white hover:bg-emerald-800',
};

interface AccountStatusStripProps {
    onRepublishCommerce?: () => void;
}

export default function AccountStatusStrip({
    onRepublishCommerce,
}: AccountStatusStripProps) {
    const { isExpanded } = useSidebar();
    const { primary } = useAccountStatusStrip();

    useEffect(() => {
        const root = document.documentElement;
        if (primary) {
            root.style.setProperty(
                '--account-status-h',
                ACCOUNT_STATUS_STRIP_HEIGHT
            );
        } else {
            root.style.setProperty('--account-status-h', '0px');
        }
        return () => {
            root.style.setProperty('--account-status-h', '0px');
        };
    }, [primary]);

    if (!primary) return null;

    const handleCta = () => {
        if (primary.cta?.action === 'republish_commerce' && onRepublishCommerce) {
            onRepublishCommerce();
        }
    };

    return (
        <div
            className={`fixed top-0 right-0 left-0 z-9902 min-h-[var(--account-status-h,2.75rem)] min-w-0 shrink-0 transition-[padding-left] duration-300 ${
                isExpanded ? 'md:pl-80' : 'md:pl-20'
            }`}
        >
            <div
                className={`flex w-full items-center justify-between gap-3 px-4 py-2 ${VARIANT_STYLES[primary.variant]}`}
                role="status"
            >
                <p className="min-w-0 truncate text-sm font-medium">{primary.label}</p>
                {primary.cta ? (
                    primary.cta.action === 'republish_commerce' &&
                    onRepublishCommerce ? (
                        <button
                            type="button"
                            onClick={handleCta}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${CTA_STYLES[primary.variant]}`}
                        >
                            {primary.cta.label}
                            <ArrowRight size={14} aria-hidden />
                        </button>
                    ) : (
                        <Link
                            href={primary.cta.href}
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${CTA_STYLES[primary.variant]}`}
                        >
                            {primary.cta.label}
                            <ArrowRight size={14} aria-hidden />
                        </Link>
                    )
                ) : null}
            </div>
        </div>
    );
}
