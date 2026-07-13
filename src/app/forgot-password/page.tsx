import type { Metadata } from "next";
import ForgotPasswordPageClient from "./ForgotPasswordPageClient";
import { redirectIfAuthenticated } from "@/lib/server/auth/redirectIfAuthenticated";

export const metadata: Metadata = {
    title: "Recuperar contraseña | Loopin",
    description: "Restablecé el acceso a tu cuenta de Loopin",
};

export default async function ForgotPasswordPage() {
    await redirectIfAuthenticated();
    return <ForgotPasswordPageClient />;
}
