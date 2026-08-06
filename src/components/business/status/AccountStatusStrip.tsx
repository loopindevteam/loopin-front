'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { useSidebar } from '@/context/SideBarContext';
import { useAccountStatusStrip } from '@/hooks/business/useAccountStatusStrip';
import {
    ACCOUNT_STATUS_STRIP_HEIGHT,
    COMMERCE_PUBLICATION_STATUS_HREF,
    COMMERCE_PUBLICATION_STATUS_ID,
    scrollToCommercePublicationStatus,
} from '@/lib/business/accountStatus';
import type { AccountStatusVariant } from '@/lib/business/accountStatus';
import { panelStripCtaClass } from '@/lib/ui/panelChrome';

const VARIANT_STYLES: Record<AccountStatusVariant, string> = {
    info: 'bg-[var(--lp-color-info-surface)] border-b border-[var(--lp-color-info-border)] text-[var(--lp-color-info)]',
    warning: 'bg-[var(--lp-color-warning-surface)] border-b border-[var(--lp-color-warning-border)] text-[var(--lp-color-warning)]',
    critical: 'bg-[var(--lp-color-danger-surface)] border-b border-[var(--lp-color-danger-border)] text-[var(--lp-color-danger)]',
    success: 'bg-[var(--lp-color-success-surface)] border-b border-[var(--lp-color-success-border)] text-[var(--lp-color-success)]',
};

const CTA_STYLES: Record<AccountStatusVariant, string> = {
    info: panelStripCtaClass('info'),
    warning: panelStripCtaClass('warning'),
    critical: panelStripCtaClass('danger'),
    success: panelStripCtaClass('success'),
};

interface AccountStatusStripProps {
    onRepublishCommerce?: () => void;
}

function isConfigPath(pathname: string): boolean {
    return pathname === '/res/config' || pathname.startsWith('/res/config/');
}

export default function AccountStatusStrip({
    onRepublishCommerce,
}: AccountStatusStripProps) {
    const { isExpanded } = useSidebar();
    const { primary } = useAccountStatusStrip();
    const pathname = usePathname();
    const router = useRouter();
    const searchParams = useSearchParams();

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

    const handleViewRequestClick = (
        event: React.MouseEvent<HTMLAnchorElement>
    ) => {
        if (!isConfigPath(pathname)) return;

        event.preventDefault();
        const tab = searchParams.get('tab');
        const needsNegocioTab = Boolean(tab && tab !== 'negocio');

        if (needsNegocioTab) {
            const next = new URLSearchParams(searchParams.toString());
            next.delete('tab');
            const query = next.toString();
            const url = query
                ? `/res/config?${query}#${COMMERCE_PUBLICATION_STATUS_ID}`
                : COMMERCE_PUBLICATION_STATUS_HREF;
            router.replace(url, { scroll: false });
            window.setTimeout(() => scrollToCommercePublicationStatus(), 80);
            return;
        }

        scrollToCommercePublicationStatus();
    };

    return (
        <div
            className={`fixed top-0 right-0 left-0 z-9902 min-h-[var(--account-status-h,3rem)] min-w-0 shrink-0 transition-[padding-left] duration-300 ${
                isExpanded ? 'md:pl-80' : 'md:pl-20'
            }`}
        >
            <div
                className={`flex min-h-[var(--account-status-h,3rem)] w-full items-center justify-between gap-3 px-[var(--encargado-gutter)] py-2 ${VARIANT_STYLES[primary.variant]}`}
                role="status"
            >
                <p className="min-w-0 truncate text-sm font-medium">{primary.label}</p>
                {primary.cta ? (
                    primary.cta.action === 'republish_commerce' &&
                    onRepublishCommerce ? (
                        <button
                            type="button"
                            onClick={handleCta}
                            className={CTA_STYLES[primary.variant]}
                        >
                            {primary.cta.label}
                            <ArrowRight size={14} aria-hidden />
                        </button>
                    ) : (
                        <Link
                            href={primary.cta.href}
                            onClick={
                                primary.cta.href.includes(
                                    COMMERCE_PUBLICATION_STATUS_ID
                                )
                                    ? handleViewRequestClick
                                    : undefined
                            }
                            className={CTA_STYLES[primary.variant]}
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
