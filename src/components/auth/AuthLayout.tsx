"use client";

import React, { useLayoutEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
    AuthShell,
    useAuthFrame,
    type AuthFrameMeta,
} from "@/components/auth/AuthFrame";
import {
    DEFAULT_BRAND_EYEBROW,
    DEFAULT_BRAND_HEADLINE,
    type BrandHeadlineSegment,
} from "@/components/auth/authBrandCopy";

export type AuthLayoutProps = {
    children: React.ReactNode;
    mobileTitle: string;
    mobileSubtitle?: string;
    desktopTitle: string;
    desktopSubtitle?: string;
    /** Eyebrow del panel de marca (desktop). */
    brandEyebrow?: string;
    /** Headline del panel de marca (desktop), por segmentos light/bold. */
    brandHeadline?: BrandHeadlineSegment[];
    /** YouTube id for the left brand panel (desktop/tablet). */
    brandVideoId?: string;
    onBackToHome?: () => void;
};

/**
 * Cabecera + form de auth.
 * Si hay AuthFrameProvider (p.ej. layout de `(login)`), solo registra el meta
 * y renderiza el form: el chrome (logo/fondo/panel) no se remonta.
 * Fuera del frame (forgot-password, onboarding) monta AuthShell completo.
 */
export function AuthLayout({
    children,
    mobileTitle,
    mobileSubtitle,
    desktopTitle,
    desktopSubtitle,
    brandEyebrow = DEFAULT_BRAND_EYEBROW,
    brandHeadline = DEFAULT_BRAND_HEADLINE,
    brandVideoId,
    onBackToHome,
}: AuthLayoutProps) {
    const router = useRouter();
    const frame = useAuthFrame();

    const handleBackToHome = useMemo(
        () =>
            onBackToHome ??
            (() => {
                router.push("/");
            }),
        [onBackToHome, router],
    );

    const meta: AuthFrameMeta = useMemo(
        () => ({
            mobileTitle,
            mobileSubtitle,
            desktopTitle,
            desktopSubtitle,
            brandEyebrow,
            brandHeadline,
            brandVideoId,
            onBackToHome: handleBackToHome,
        }),
        [
            mobileTitle,
            mobileSubtitle,
            desktopTitle,
            desktopSubtitle,
            brandEyebrow,
            brandHeadline,
            brandVideoId,
            handleBackToHome,
        ],
    );

    useLayoutEffect(() => {
        if (!frame) return;
        frame.setMeta(meta);
    }, [frame, meta]);

    if (frame) {
        return <>{children}</>;
    }

    return <AuthShell meta={meta}>{children}</AuthShell>;
}
