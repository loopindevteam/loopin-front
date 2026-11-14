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
import { YoutubeEmbedPlayer } from "@/components/media/YoutubeEmbedPlayer";

export type AuthFrameMeta = {
    mobileTitle: string;
    mobileSubtitle?: string;
    desktopTitle: string;
    desktopSubtitle?: string;
    brandEyebrow?: string;
    brandHeadline?: BrandHeadlineSegment[];
    /** YouTube id for the left brand panel (desktop/tablet). */
    brandVideoId?: string;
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
 *
 * Breakpoints:
 * - &lt; sm (640px): sheet mobile (logo strip + panel blanco)
 * - sm+: split tablet/desktop (panel brand + form)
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
    const brandVideoId = meta.brandVideoId;
    const handleBack = meta.onBackToHome ?? (() => undefined);

    const title = meta.mobileTitle || meta.desktopTitle;
    const subtitle = meta.mobileSubtitle || meta.desktopSubtitle;

    return (
        <div className="auth-shell flex min-h-dvh flex-col bg-[var(--lp-color-canvas)] sm:h-dvh sm:flex-row sm:overflow-hidden sm:bg-[var(--lp-color-surface-raised)]">
            {/* Phone only: franja del logo */}
            <div className="auth-shell__logo relative flex h-28 shrink-0 items-center justify-center overflow-hidden bg-[var(--lp-color-surface-elevated,#F1EFF6)] sm:hidden">
                <button
                    type="button"
                    onClick={handleBack}
                    className="relative z-10"
                    aria-label="Ir al inicio"
                >
                    <Image
                        src="/logos/logo-violet.svg"
                        alt="Logo Loopin"
                        className="h-9 w-auto"
                        width={132}
                        height={44}
                        sizes={IMAGE_SIZES.logo}
                        priority
                    />
                </button>
            </div>

            {/* Tablet + desktop: panel de marca */}
            <div
                className="auth-shell__brand relative hidden w-[38%] shrink-0 flex-col justify-between overflow-hidden p-8 sm:flex md:w-[40%] md:p-10 lg:w-[46%] lg:p-16 xl:p-20"
                style={{ background: "var(--lp-gradient-brand)" }}
            >
                <BrandGlow />

                <button
                    type="button"
                    onClick={handleBack}
                    className="relative z-10 self-start"
                    aria-label="Ir al inicio"
                >
                    <Image
                        src="/logos/logo-white.svg"
                        alt="Logo Loopin"
                        className="h-8 w-auto lg:h-9"
                        width={140}
                        height={46}
                        sizes={IMAGE_SIZES.logo}
                        priority
                    />
                </button>

                <div className="relative z-10 flex min-h-0 flex-1 flex-col justify-end gap-6 py-8">
                    <div>
                        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/70 lg:mb-4 lg:text-sm">
                            {brandEyebrow}
                        </p>
                        <BrandHeadline segments={brandHeadline} size="lg" />
                    </div>

                    {brandVideoId ? (
                        <YoutubeEmbedPlayer
                            videoId={brandVideoId}
                            title="Qué es Loopin"
                            className="w-full shrink-0 rounded-2xl shadow-2xl shadow-black/25 ring-1 ring-white/15"
                        />
                    ) : null}
                </div>
            </div>

            {/* Contenido del form — un solo mount. Se centra con my-auto y no con
                justify-center: con un form más alto que el panel (step 3 de
                encargado), justify-center saca el título por arriba del scroll. */}
            <div className="auth-shell__panel relative z-10 -mt-4 flex min-h-0 flex-1 flex-col items-stretch overflow-y-auto rounded-t-[2.5rem] bg-[var(--lp-color-surface-raised,#FFFFFF)] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 shadow-[0_-12px_32px_rgb(27_24_32_/_10%)] sm:mt-0 sm:items-center sm:rounded-none sm:px-8 sm:py-10 sm:shadow-none md:px-8 md:py-12 lg:px-10 lg:py-16 xl:px-16">
                <div className="auth-shell__content mx-auto flex w-full max-w-md flex-1 flex-col sm:my-auto sm:max-w-lg sm:flex-none">
                    {title ? (
                        <h1 className="mb-1.5 text-left text-xl font-semibold text-[var(--violet)] sm:mb-3 sm:text-center sm:text-2xl lg:text-2xl xl:text-3xl">
                            {title}
                        </h1>
                    ) : null}

                    {subtitle ? (
                        <p className="mb-4 text-left text-sm text-[var(--gray-600)] sm:mb-10 sm:text-center sm:text-base">
                            {subtitle}
                        </p>
                    ) : title ? (
                        <div className="mb-4 sm:mb-10" />
                    ) : null}

                    <div className="w-full text-base">{children}</div>

                    <div className="mt-auto flex w-full justify-center pt-4 sm:mt-8 sm:pt-0">
                        <BackToHomeButton
                            onClick={handleBack}
                            className="text-xs sm:text-sm"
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
