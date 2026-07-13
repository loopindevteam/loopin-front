import type { Metadata } from "next";
import { RegisterStep2Container } from "./RegisterStep2Container";
import { redirectIfAuthenticated } from "@/lib/server/auth/redirectIfAuthenticated";

export const metadata: Metadata = {
    title: "Completar registro | Loopin",
    description: "Finalizá tu registro en Loopin",
};

export default async function RegisterStep2() {
    await redirectIfAuthenticated();
    return <RegisterStep2Container />;
}
