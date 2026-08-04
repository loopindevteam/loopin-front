"use client";

import Image from "next/image";
import { useCallback, type ComponentType } from "react";
import { FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa";
import toast from "react-hot-toast";
import Button from "@/components/ui/buttons/Button";
import type { InAppProvider } from "@/lib/inAppBrowser";

const PROVIDER_ICONS: Record<
    InAppProvider,
    ComponentType<{ className?: string }>
> = {
    Instagram: FaInstagram,
    TikTok: FaTiktok,
    Facebook: FaFacebook,
};

interface OpenInBrowserPageClientProps {
    provider: InAppProvider;
    from: string;
}

export default function OpenInBrowserPageClient({
    provider,
    from,
}: OpenInBrowserPageClientProps) {
    const ProviderIcon = PROVIDER_ICONS[provider];

    const handleCopyLink = useCallback(async () => {
        const url = `${window.location.origin}${from.startsWith('/') ? from : `/${from}`}`;

        try {
            await navigator.clipboard.writeText(url);
            toast.success("Enlace copiado");
        } catch {
            toast.error("No pudimos copiar el enlace");
        }
    }, [from]);

    return (
        <div className="fixed inset-0 z-[9999] overflow-hidden bg-gradient-to-br from-[var(--violet-50)] via-white to-[var(--violet-0)]">
            <div
                className="pointer-events-none fixed top-3 right-3 z-20 flex size-11 items-center justify-center"
                aria-hidden
            >
                <span className="absolute inset-0 animate-ping rounded-full bg-[var(--violet)]/25" />
                <span className="relative flex size-10 items-center justify-center rounded-full border-2 border-[var(--violet)] bg-white text-xl font-bold leading-none text-[var(--violet)] shadow-md">
                    ⋮
                </span>
            </div>

            <svg
                className="pointer-events-none fixed top-14 right-16 z-10 h-28 w-28 text-[var(--violet)] motion-safe:animate-bounce"
                viewBox="0 0 120 120"
                fill="none"
                aria-hidden
            >
                <path
                    d="M15 95 C 45 55, 70 35, 95 18"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray="6 4"
                />
                <path
                    d="M88 12 L98 18 L88 24"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>

            <main className="relative z-0 flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
                <Image
                    src="/logos/logo-violet.svg"
                    alt="Loopin"
                    width={140}
                    height={48}
                    priority
                    className="mb-8 h-auto w-36"
                />

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--violet-100)] bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm">
                    <ProviderIcon className="size-5 text-[var(--violet)]" />
                    <span className="text-sm font-medium text-[var(--gray-600)]">
                        {provider}
                    </span>
                </div>

                <h1 className="max-w-md text-2xl font-bold leading-tight text-[var(--black)] sm:text-3xl">
                    ¡Hola! Estás ingresando desde{" "}
                    <span className="text-[var(--violet)]">{provider}</span>
                </h1>

                <p className="mt-4 max-w-sm text-base leading-relaxed text-[var(--gray-500)] sm:text-lg">
                    Para vivir la experiencia Loopin, tocá los{" "}
                    <strong className="font-semibold text-[var(--black)]">
                        tres puntitos
                    </strong>{" "}
                    de arriba a la derecha y elegí tu navegador preferido.
                </p>

                <p className="mt-2 text-sm text-[var(--gray-400)]">
                    Safari, Chrome o el que uses todos los días.
                </p>

                <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    rounded="lg"
                    className="mt-8 min-w-[10rem]"
                    onClick={handleCopyLink}
                >
                    Copiar enlace
                </Button>
            </main>
        </div>
    );
}
