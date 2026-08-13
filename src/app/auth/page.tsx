import type { Metadata } from "next";
import AuthPageClient from "./AuthPageClient";

export const metadata: Metadata = {
    title: "Autenticación | Loopin",
    description: "Procesando autenticación en Loopin",
};

export default function AuthPage() {
    return <AuthPageClient />;
}
