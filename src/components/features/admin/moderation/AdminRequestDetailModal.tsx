'use client';

import { usePublicationRequestDetail } from '@/hooks/business/usePublication';
import { ADMIN_MODERATION_COPY } from '@/lib/business/adminModeration';
import Button from '@/components/ui/buttons/Button';
import { useAnimatedModal } from '@/hooks/useAnimatedModal';

interface AdminRequestDetailModalProps {
    requestId: number | null;
    onClose: () => void;
}

export default function AdminRequestDetailModal({
    requestId,
    onClose,
}: AdminRequestDetailModalProps) {
    const isOpen = requestId != null;
    const { isMounted, isClosing, handleClose, isVisible } = useAnimatedModal(
        isOpen,
        onClose
    );
    const detailQuery = usePublicationRequestDetail(requestId);
    const detail = detailQuery.data?.data;

    if (!isOpen && !isMounted) return null;

    return (
        <div
            className={`fixed inset-0 z-9999 flex items-center justify-center backdrop-blur-sm bg-black/60 transition-opacity duration-300 ease-out ${isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        >
            <button
                type="button"
                aria-label="Cerrar"
                className="absolute inset-0 w-full h-full border-0 p-0 cursor-default"
                onClick={handleClose}
            />
            <div
                className={`relative bg-[var(--white)] rounded-2xl p-4 sm:p-6 w-[95%] max-w-lg max-h-[90dvh] overflow-y-auto shadow-xl transition-all duration-300 ease-out ${
                    isMounted && !isClosing
                        ? 'opacity-100 scale-100 translate-y-0'
                        : 'opacity-0 scale-95 translate-y-8'
                }`}
            >
                <h3 className="text-lg font-bold text-[var(--black)] mb-4">
                    {ADMIN_MODERATION_COPY.detail.title}
                </h3>

                {detailQuery.isLoading ? (
                    <p className="text-sm text-gray-500">Cargando…</p>
                ) : detailQuery.isError || !detail ? (
                    <p className="text-sm text-red-600">
                        No se pudo cargar el detalle.
                    </p>
                ) : (
                    <div className="space-y-3 text-sm text-gray-700">
                        <p>
                            <span className="font-medium text-gray-500">ID:</span>{' '}
                            {detail.id_sol_pub}
                        </p>
                        {detail.neg_nom ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    Negocio:
                                </span>{' '}
                                {detail.neg_nom}
                            </p>
                        ) : null}
                        {detail.suc_nom ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    Sucursal:
                                </span>{' '}
                                {detail.suc_nom}
                            </p>
                        ) : null}
                        {detail.pro_nom ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    Producto:
                                </span>{' '}
                                {detail.pro_nom}
                            </p>
                        ) : null}
                        {detail.suc_dir ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    {ADMIN_MODERATION_COPY.detail.address}:
                                </span>{' '}
                                {detail.suc_dir}
                            </p>
                        ) : null}
                        {detail.suc_cel ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    {ADMIN_MODERATION_COPY.detail.phone}:
                                </span>{' '}
                                {detail.suc_cel}
                            </p>
                        ) : null}
                        {detail.loc_nom ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    {ADMIN_MODERATION_COPY.detail.locality}:
                                </span>{' '}
                                {detail.loc_nom}
                            </p>
                        ) : null}
                        {detail.rub_nom ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    {ADMIN_MODERATION_COPY.detail.category}:
                                </span>{' '}
                                {detail.rub_nom}
                            </p>
                        ) : null}
                        {detail.pro_puntos_canje != null ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    {ADMIN_MODERATION_COPY.detail.points}:
                                </span>{' '}
                                {detail.pro_puntos_canje}
                            </p>
                        ) : null}
                        {detail.pro_cantidad_disp != null ? (
                            <p>
                                <span className="font-medium text-gray-500">
                                    {ADMIN_MODERATION_COPY.detail.stock}:
                                </span>{' '}
                                {detail.pro_cantidad_disp}
                            </p>
                        ) : null}
                        {detail.requiere_revision_manual ? (
                            <p className="text-amber-700 font-medium">
                                {ADMIN_MODERATION_COPY.badges.manualReview}
                            </p>
                        ) : null}
                        {detail.sol_pub_com_review_manual ? (
                            <p className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-amber-900">
                                {detail.sol_pub_com_review_manual}
                            </p>
                        ) : null}
                        {detail.sol_pub_content ? (
                            <div>
                                <p className="font-medium text-gray-500 mb-1">
                                    {ADMIN_MODERATION_COPY.detail.content}
                                </p>
                                <pre className="whitespace-pre-wrap rounded-lg bg-gray-50 border border-gray-200 p-3 text-xs text-gray-700">
                                    {detail.sol_pub_content}
                                </pre>
                            </div>
                        ) : null}
                    </div>
                )}

                <div className="mt-6 flex justify-end">
                    <Button type="button" variant="outline" onClick={handleClose}>
                        {ADMIN_MODERATION_COPY.detail.close}
                    </Button>
                </div>
            </div>
        </div>
    );
}
