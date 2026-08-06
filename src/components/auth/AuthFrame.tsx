"use client";

import React, {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState,
} from "react";
import Image from "next/image";
import { IMAGE_SIZES } from "@/lib/next-image/imageSizes";
import { ArrowLeft } from "lucide-react";
import {
    BrandHeadline,
    DEFAULT_BRAND_EYEBROW,
    DEFAULT_BRAND_HEADLINE,
    type BrandHeadlineSegment,
} from "@/components/auth/authBrandCopy";

export type AuthFrameMeta = {
    mobileTitle: string;
    mobileSubtitle?: string;
    desktopTitle: string;
    desktopSubtitle?: string;
    brandEyebrow?: string;
    brandHeadline?: BrandHeadlineSegment[];
    onBackToHome?: () => void;
};

type AuthFrameContextValue = {
    /** True once any AuthLayout inside this tree has registered. */
    activated: boolean;
    setMeta: (meta: AuthFrameMeta) => void;
};

const AuthFrameContext = createContext<AuthFrameContextValue | null>(null);

export function useAuthFrame(): AuthFrameContextValue | null {
    return useContext(AuthFrameContext);
}

function BrandGlow() {
    return (
        <>
            <div
                className="pointer-events-none absolute -top-32 -left-24 h-[26rem] w-[26rem] rounded-full opacity-50 blur-3xl"
                style={{ background: "var(--lp-brand-400)" }}
                aria-hidden
            />
            <div
                className="pointer-events-none absolute top-1/3 -right-20 h-[30rem] w-[30rem] rounded-full opacity-40 blur-3xl"
                style={{ background: "var(--lp-coral-500)" }}
                aria-hidden
            />
            <div
                className="pointer-events-none absolute top-1/2 left-[8%] h-72 w-72 -translate-y-1/2 rounded-full opacity-25 blur-3xl"
                style={{ background: "var(--lp-brand-200)" }}
                aria-hidden
            />
        </>
    );
}

function BackToHomeButton({
    onClick,
    className = "",
}: {
    onClick: () => void;
    className?: string;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`inline-flex items-center gap-1 text-[var(--gray-500)] transition-colors hover:text-[var(--violet)] ${className}`}
        >
            <ArrowLeft size={14} />
            Volver al inicio
        </button>
    );
}

/**
 * Chrome visual compartido: logo/fondo + panel brand.
 * El form (`children`) se monta una sola vez.
 */
export function AuthShell({
    meta,
    children,
}: {
    meta: AuthFrameMeta;
    children: React.ReactNode;
}) {
    const brandEyebrow = meta.brandEyebrow ?? DEFAULT_BRAND_EYEBROW;
    const brandHeadline = meta.brandHeadline ?? DEFAULT_BRAND_HEADLINE;
    const handleBack = meta.onBackToHome ?? (() => undefined);

    const title = meta.mobileTitle || meta.desktopTitle;
    const subtitle = meta.mobileSubtitle || meta.desktopSubtitle;

    return (
        <div className="flex min-h-screen flex-col bg-[var(--lp-color-canvas)] lg:h-screen lg:flex-row lg:overflow-hidden lg:bg-[var(--lp-color-surface-raised)]">
            {/* Mobile: franja del logo */}
            <div className="relative flex h-48 shrink-0 items-center justify-center overflow-hidden bg-[var(--lp-color-surface-elevated,#F1EFF6)] sm:h-56 lg:hidden">
                <Image
                    src="/logos/logo-violet.svg"
                    alt="Logo Loopin"
                    className="relative z-10 h-9 w-auto"
                    width={132}
                    height={44}
                    sizes={IMAGE_SIZES.logo}
                    priority
                />
            </div>

            {/* Desktop: panel de marca (persistente) */}
            <div
                className="relative hidden w-[46%] shrink-0 flex-col justify-between overflow-hidden p-16 lg:flex xl:p-20"
                style={{ background: "var(--lp-gradient-brand)" }}
            >
                <BrandGlow />

                <Image
                    src="/logos/logo-white.svg"
                    alt="Logo Loopin"
                    className="relative z-10 h-9 w-auto self-start"
                    width={140}
                    height={46}
                    sizes={IMAGE_SIZES.logo}
                    priority
                />

                <div className="relative z-10">
                    <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-white/70">
                        {brandEyebrow}
                    </p>
                    <BrandHeadline segments={brandHeadline} size="lg" />
                </div>
            </div>

            {/* Contenido del form — un solo mount */}
            <div className="relative z-10 -mt-4 flex min-h-0 flex-1 flex-col items-start rounded-t-[2.5rem] bg-[var(--lp-color-surface-raised,#FFFFFF)] px-6 pb-6 pt-9 shadow-[0_-12px_32px_rgb(27_24_32_/_10%)] sm:px-8 lg:mt-0 lg:items-center lg:justify-center lg:overflow-y-auto lg:rounded-none lg:px-10 lg:py-16 lg:shadow-none xl:px-16">
                <div className="flex w-full max-w-lg flex-1 flex-col lg:flex-none">
                    {title ? (
                        <h1 className="mb-2 text-left text-2xl font-semibold text-[var(--violet)] lg:mb-3 lg:text-center xl:text-3xl">
                            {title}
                        </h1>
                    ) : null}

                    {subtitle ? (
                        <p className="mb-8 text-left text-sm text-[var(--gray-600)] lg:mb-10 lg:text-center lg:text-base">
                            {subtitle}
                        </p>
                    ) : title ? (
                        <div className="mb-8 lg:mb-10" />
                    ) : null}

                    <div className="w-full text-base">{children}</div>

                    <div className="mt-auto flex w-full justify-center pt-6 lg:mt-8 lg:pt-0">
                        <BackToHomeButton
                            onClick={handleBack}
                            className="text-xs lg:text-sm"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * Provider para layouts de auth: el chrome (logo/fondo/panel) se monta una vez
 * y solo el meta + children cambian entre steps.
 */
export function AuthFrameProvider({ children }: { children: React.ReactNode }) {
    const [activated, setActivated] = useState(false);
    const [meta, setMetaState] = useState<AuthFrameMeta>({
        mobileTitle: "",
        desktopTitle: "",
        brandEyebrow: DEFAULT_BRAND_EYEBROW,
        brandHeadline: DEFAULT_BRAND_HEADLINE,
    });

    const setMeta = useCallback((next: AuthFrameMeta) => {
        setActivated(true);
        setMetaState(next);
    }, []);

    const value = useMemo(
        () => ({ activated, setMeta }),
        [activated, setMeta],
    );

    return (
        <AuthFrameContext.Provider value={value}>
            {activated ? (
                <AuthShell meta={meta}>{children}</AuthShell>
            ) : (
                children
            )}
        </AuthFrameContext.Provider>
    );
}
