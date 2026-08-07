'use client';

import { Download, QrCode } from 'lucide-react';

const QR_CARTEL_HREF = '/qr-gen.pdf';
const QR_CARTEL_FILENAME = 'cartel-qr-loopin.pdf';

export default function QrCartelDownloadChip() {
    return (
        <a
            href={QR_CARTEL_HREF}
            download={QR_CARTEL_FILENAME}
            aria-label="Descargar cartel QR para tu comercio"
            className="fixed right-(--encargado-gutter) bottom-[max(1rem,env(safe-area-inset-bottom))] z-9899 inline-flex max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-(--lp-color-border) bg-(--lp-color-surface) px-3 py-1.5 text-sm text-(--lp-color-text) shadow-(--lp-shadow-md) hover:opacity-90"
        >
            <QrCode className="h-3.5 w-3.5 shrink-0" aria-hidden />
            <span className="hidden min-w-0 truncate font-medium sm:inline">
                Cartel para tu comercio
            </span>
            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden />
        </a>
    );
}
