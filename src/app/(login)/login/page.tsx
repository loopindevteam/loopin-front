import type { Metadata } from "next";
import LoginPageContainer from "@/components/login/LoginPageContainer";
import { redirectIfAuthenticated } from "@/lib/server/auth/redirectIfAuthenticated";

export const metadata: Metadata = {
    title: "Iniciar sesión | Loopin",
    description: "Accedé a tu cuenta de Loopin",
};

export default async function LoginPage() {
    await redirectIfAuthenticated();
    return <LoginPageContainer />;
}
