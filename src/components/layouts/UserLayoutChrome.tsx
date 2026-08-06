"use client";

import dynamic from "next/dynamic";
import LayoutContent from "@/components/layouts/LayoutContent";
import ScrollToTopOnNavigate from "@/components/ScrollToTopOnNavigate";

const BirthdayGiftModal = dynamic(
    () => import("@/components/modals/BirthdayGiftModal"),
    { ssr: false }
);
const CodigoPromocionalModal = dynamic(
    () => import("@/components/modals/CodigoPromocionalModal"),
    { ssr: false }
);
const CodigoClienteModal = dynamic(
    () => import("@/components/modals/CodigoClienteModal"),
    { ssr: false }
);
const ConfirmacionCuponModal = dynamic(
    () => import("@/components/modals/ConfirmacionCuponModal"),
    { ssr: false }
);
const CuponModal = dynamic(() => import("@/components/modals/CuponModal"), {
    ssr: false,
});
const CuponPuntosModal = dynamic(
    () => import("@/components/CuponPuntosComponent"),
    { ssr: false }
);

export default function UserLayoutChrome({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <>
            <ScrollToTopOnNavigate />
            <LayoutContent>{children}</LayoutContent>
            <BirthdayGiftModal />
            <CodigoPromocionalModal />
            <CodigoClienteModal />
            <ConfirmacionCuponModal />
            <CuponModal />
            <CuponPuntosModal />
        </>
    );
}
