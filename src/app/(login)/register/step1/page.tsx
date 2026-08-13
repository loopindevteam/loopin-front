import type { Metadata } from "next";
import { RegisterStep1Container } from "./RegisterStep1Container";
import { redirectIfAuthenticated } from "@/lib/server/auth/redirectIfAuthenticated";

export const metadata: Metadata = {
    title: "Registro | Loopin",
    description: "Creá tu cuenta en Loopin",
};

export default async function RegisterStep1() {
    await redirectIfAuthenticated();
    return <RegisterStep1Container />;
}
