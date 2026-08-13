import { AuthFrameProvider } from "@/components/auth/AuthFrame";

/**
 * Layout del grupo `(login)`: chrome de auth persistente entre login / register / steps.
 * El logo, fondo y panel de marca no se remontan al cambiar de ruta.
 */
export default function LoginGroupLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <AuthFrameProvider>{children}</AuthFrameProvider>;
}
