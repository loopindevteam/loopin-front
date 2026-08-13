import type { Metadata } from "next";
import { requireAuth } from "@/lib/server/auth/requireAuth";
import OnboardingPageClient from "./OnboardingPageClient";

export const metadata: Metadata = {
    title: "Completá tu perfil | Loopin",
    description: "Configurá tu cuenta de cliente en Loopin",
};

export default async function OnboardingPage() {
    await requireAuth();
    return <OnboardingPageClient />;
}
