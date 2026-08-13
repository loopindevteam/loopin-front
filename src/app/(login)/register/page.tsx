import type { Metadata } from "next";
import { redirectIfAuthenticated } from "@/lib/server/auth/redirectIfAuthenticated";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
    title: "Registro | Loopin",
    description: "Creá tu cuenta en Loopin y empezá a sumar puntos en comercios locales.",
};

export default async function RegisterPage() {
    await redirectIfAuthenticated();
    redirect("/register/step1");
}
