'use client';

import type { ReactNode } from 'react';
import {
    Boxes,
    Building2,
    Coins,
    FileText,
    Hash,
    MapPin,
    MapPinned,
    MessageSquareText,
    Package,
    Phone,
    Store,
    Tag,
} from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import Button from '@/components/ui/buttons/Button';
import { usePublicationRequestDetail } from '@/hooks/business/usePublication';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';
import { useModalA11y } from '@/hooks/useModalA11y';
import {
    ADMIN_MODERATION_COPY,
    adminRequestStatusBadgeClass,
    adminRequestStatusLabel,
    canAdminDecideRequest,
} from '@/lib/business/adminModeration';

interface AdminRequestDetailModalProps {
    requestId: number | null;
    onClose: () => void;
    onApprove?: (requestId: number) => void;
    onReject?: (requestId: number) => void;
    isBusy?: boolean;
}

function Field({
    icon,
    label,
    value,
}: {
    icon: ReactNode;
    label: string;
    value: ReactNode;
}) {
    if (value == null || value === '') return null;
    return (
        <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-xs text-[var(--gray-400)]">
                <span className="shrink-0 text-[var(--violet)]">{icon}</span>
                {label}
            </p>
            <p className="break-words text-sm font-medium text-[var(--black)]">
                {value}
            </p>
        </div>
    );
}

export default function AdminRequestDetailModal({
    requestId,
    onClose,
    onApprove,
    onReject,
    isBusy = false,
}: AdminRequestDetailModalProps) {
    const isOpen = requestId != null;
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(
        isOpen,
        onClose
    );
    const detailQuery = usePublicationRequestDetail(requestId);
    const detail = detailQuery.data?.data;
    const canDecide = detail ? canAdminDecideRequest(detail) : false;
    const photoUrl = detail?.pro_url_foto || detail?.suc_url_foto || null;

    const { containerRef } = useModalA11y({
        isOpen: isOpen && isMounted,
        onClose: handleClose,
    });

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center transition-opacity duration-300 ease-out ${
                isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
            }`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 bg-[var(--lp-color-overlay)] cursor-default"
                onClick={handleClose}
            />
            <div
                ref={containerRef}
                role="dialog"
                aria-modal="true"
                aria-label={ADMIN_MODERATION_COPY.detail.title}
                tabIndex={-1}
                className={`relative w-[95%] max-w-2xl max-h-[90dvh] overflow-y-auto rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] p-4 shadow-[var(--lp-shadow-lg)] transition-all duration-300 ease-out sm:p-6 ${
                    isMounted && !isClosing
                        ? 'translate-y-0 scale-100 opacity-100'
                        : 'translate-y-8 scale-95 opacity-0'
                }`}
            >
                <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                        <h3 className="text-lg font-bold text-[var(--lp-color-text)]">
                            {ADMIN_MODERATION_COPY.detail.title}
                        </h3>
                        {detail ? (
                            <div className="mt-2 flex flex-wrap items-center gap-2">
                                <span
                                    className={adminRequestStatusBadgeClass(
                                        detail
                                    )}
                                >
                                    {adminRequestStatusLabel(detail)}
                                </span>
                                {detail.requiere_revision_manual ? (
                                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                                        {
                                            ADMIN_MODERATION_COPY.badges
                                                .manualReview
                                        }
                                    </span>
                                ) : null}
                            </div>
                        ) : null}
                    </div>
                    <button
                        type="button"
                        aria-label="Cerrar"
                        className="shrink-0 p-1 text-[var(--gray-400)] hover:text-[var(--black)]"
                        onClick={handleClose}
                    >
                        <svg
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>

                {detailQuery.isLoading ? (
                    <p className="py-8 text-center text-sm text-[var(--gray-400)]">
                        Cargando…
                    </p>
                ) : detailQuery.isError || !detail ? (
                    <p className="py-8 text-center text-sm text-red-600">
                        No se pudo cargar el detalle.
                    </p>
                ) : (
                    <div className="space-y-4">
                        {photoUrl ? (
                            <div className="flex h-40 w-full items-center justify-center overflow-hidden rounded-xl bg-[var(--white-100)] p-4">
                                <SafeImage
                                    src={photoUrl}
                                    alt={
                                        detail.pro_nom ||
                                        detail.suc_nom ||
                                        'Contenido de la solicitud'
                                    }
                                    width={720}
                                    height={160}
                                    className="h-full w-full object-contain"
                                />
                            </div>
                        ) : null}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Field
                                icon={<Hash className="h-3.5 w-3.5" aria-hidden />}
                                label="ID"
                                value={detail.id_sol_pub}
                            />
                            <Field
                                icon={<Building2 className="h-3.5 w-3.5" aria-hidden />}
                                label="Negocio"
                                value={detail.neg_nom}
                            />
                            <Field
                                icon={<Store className="h-3.5 w-3.5" aria-hidden />}
                                label="Sucursal"
                                value={detail.suc_nom}
                            />
                            <Field
                                icon={<Package className="h-3.5 w-3.5" aria-hidden />}
                                label="Producto"
                                value={detail.pro_nom}
                            />
                            <Field
                                icon={<MapPin className="h-3.5 w-3.5" aria-hidden />}
                                label={ADMIN_MODERATION_COPY.detail.address}
                                value={detail.suc_dir}
                            />
                            <Field
                                icon={<Phone className="h-3.5 w-3.5" aria-hidden />}
                                label={ADMIN_MODERATION_COPY.detail.phone}
                                value={detail.suc_cel}
                            />
                            <Field
                                icon={<MapPinned className="h-3.5 w-3.5" aria-hidden />}
                                label={ADMIN_MODERATION_COPY.detail.locality}
                                value={detail.loc_nom}
                            />
                            <Field
                                icon={<Tag className="h-3.5 w-3.5" aria-hidden />}
                                label={ADMIN_MODERATION_COPY.detail.category}
                                value={detail.rub_nom}
                            />
                            <Field
                                icon={<Coins className="h-3.5 w-3.5" aria-hidden />}
                                label={ADMIN_MODERATION_COPY.detail.points}
                                value={detail.pro_puntos_canje}
                            />
                            <Field
                                icon={<Boxes className="h-3.5 w-3.5" aria-hidden />}
                                label={ADMIN_MODERATION_COPY.detail.stock}
                                value={detail.pro_cantidad_disp}
                            />
                        </div>

                        {detail.sol_pub_com_review_manual ? (
                            <div>
                                <p className="mb-1 flex items-center gap-1.5 text-xs text-[var(--gray-400)]">
                                    <MessageSquareText className="h-3.5 w-3.5 text-[var(--violet)]" aria-hidden />
                                    Revisión manual
                                </p>
                                <p className="break-words text-sm text-[var(--black)]">
                                    {detail.sol_pub_com_review_manual}
                                </p>
                            </div>
                        ) : null}

                        {detail.sol_pub_content ? (
                            <div>
                                <p className="mb-1 flex items-center gap-1.5 text-xs text-[var(--gray-400)]">
                                    <FileText className="h-3.5 w-3.5 text-[var(--violet)]" aria-hidden />
                                    {ADMIN_MODERATION_COPY.detail.content}
                                </p>
                                <pre className="whitespace-pre-wrap break-words rounded-xl bg-[var(--white-100)] p-3 text-xs text-[var(--black)]">
                                    {detail.sol_pub_content}
                                </pre>
                            </div>
                        ) : null}
                    </div>
                )}

                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleClose}
                        fullWidth
                        className="sm:w-auto sm:min-w-[7rem]"
                    >
                        {ADMIN_MODERATION_COPY.detail.close}
                    </Button>
                    {canDecide && requestId != null && onApprove && onReject ? (
                        <>
                            <Button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onApprove(requestId)}
                                fullWidth
                                className="sm:w-auto sm:min-w-[7rem]"
                            >
                                {ADMIN_MODERATION_COPY.actions.approve}
                            </Button>
                            <Button
                                type="button"
                                variant="danger"
                                disabled={isBusy}
                                onClick={() => onReject(requestId)}
                                fullWidth
                                className="sm:w-auto sm:min-w-[7rem]"
                            >
                                {ADMIN_MODERATION_COPY.actions.reject}
                            </Button>
                        </>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
