import { EncargadoRegisterProvider } from '@/context/EncargadoRegisterContext';

export default function EncargadoRegisterLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <EncargadoRegisterProvider>{children}</EncargadoRegisterProvider>;
}
