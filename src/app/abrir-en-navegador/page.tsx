import type { Metadata } from "next";
import { redirect } from "next/navigation";
import OpenInBrowserPageClient from "./OpenInBrowserPageClient";
import { isInAppProvider } from "@/lib/inAppBrowser";

export const metadata: Metadata = {
    title: "Abrí Loopin en tu navegador",
    description: "Abrí Loopin desde Safari, Chrome u otro navegador para la mejor experiencia.",
    robots: {
        index: false,
        follow: false,
    },
};

interface OpenInBrowserPageProps {
    searchParams: Promise<{
        from?: string;
        provider?: string;
    }>;
}

export default async function OpenInBrowserPage({
    searchParams,
}: OpenInBrowserPageProps) {
    const params = await searchParams;

    if (!isInAppProvider(params.provider)) {
        redirect('/register/encargado/step1');
    }

    const rawFrom = params.from?.startsWith('/')
        ? params.from
        : '/register/encargado/step1';
    const from =
        rawFrom === '/' ? '/register/encargado/step1' : rawFrom;

    return (
        <OpenInBrowserPageClient
            provider={params.provider}
            from={from}
        />
    );
}
