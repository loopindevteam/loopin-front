'use client';

import { useCallback, useState } from 'react';
import Image from 'next/image';
import { AlertCircle, RefreshCcw, Store } from 'lucide-react';
import Product from '@/components/Product';
import Section from '@/components/Section';
import Button from '@/components/ui/buttons/Button';
import ProductPromocionalSkeleton from '@/components/skeletons/ProductPromocionalSkeleton';
import { promoSlideClass, promoSliderTrackClass } from '@/components/promoSliderClasses';
import ModalConfirmation from '@/components/modals/ModalConfirmation';
import ModalAgregarRestBody from '@/components/modals/templates/BodyAgregarRestaurante';
import { useHomeFeed } from '@/hooks/useHomeFeed';
import { useModalStore } from '@/stores/useModalStore';
import { useRestaurantStore } from '@/stores/useRestaurantStore';
import { IMAGE_SIZES } from '@/lib/next-image/imageSizes';
import { isValidImageSrc } from '@/utils/imageUrl';
import type {
  HomeFeedProductItem,
  HomeFeedPromotionItem,
  HomeFeedSection,
} from '@/types/domain/home-feed';
import type { CodigoPromocional } from '@/types/codigos';
import type { Product as ProductType } from '@/types/product';

function mapFeedProductToCatalogProduct(item: HomeFeedProductItem): ProductType {
  const hasEnoughPoints =
    item.puntos_usuario != null && item.puntos_usuario >= item.pro_puntos_canje;
  // Orientative stock: if can_redeem is false despite enough points, treat as no stock
  // so ProductCanje shows the stock toast instead of opening generate.
  const available = item.can_redeem ? 1 : hasEnoughPoints ? 0 : 1;

  return {
    pro_id: item.pro_id,
    neg_id: item.neg_id,
    suc_id: item.suc_id,
    pro_nom: item.pro_nom,
    pro_puntos_canje: item.pro_puntos_canje,
    pro_cantidad_disp: available,
    pro_url_foto: item.pro_url_foto ?? '',
    pro_activo: 1,
    suc_nom: item.suc_nom ?? '',
    pro_tip_nom: '',
    cat_tip_nom: '',
    public_url: '',
  };
}

function mapFeedPromotionToCodigo(item: HomeFeedPromotionItem): CodigoPromocional {
  return {
    cod_prom_publico: item.cod_prom_publico,
    cod_prom_nom: item.cod_prom_nom,
    cod_prom_desc: item.cod_prom_desc ?? null,
    cod_prom_fecha_emision: item.cod_prom_fecha_emision ?? '',
    cod_prom_fecha_expiracion: item.cod_prom_fecha_expiracion ?? '',
    cod_prom_uso_max: item.cod_prom_uso_max,
    est_cod_nom: 'Activo',
    pro_url_foto: item.pro_url_foto ?? '',
    suc_nom: item.suc_nom ?? '',
    cod_prom_tyc: item.cod_prom_tyc ?? null,
    neg_id: item.neg_id,
    suc_id: item.suc_id,
  };
}

function DiscoveryCard({
  item,
  onJoin,
}: {
  item: HomeFeedProductItem;
  onJoin: () => void;
}) {
  const [imageError, setImageError] = useState(false);
  const hasValidImage = !imageError && isValidImageSrc(item.pro_url_foto);

  return (
    <div className="relative aspect-[3/4] h-full w-full overflow-hidden rounded-2xl shadow-md">
      {item.suc_nom ? (
        <div className="absolute left-2 top-2 z-10">
          <span className="max-w-full truncate rounded-full bg-black/45 px-2.5 py-1 text-[9px] font-semibold text-white shadow-sm ring-1 ring-white/20 backdrop-blur-md sm:text-[10px]">
            {item.suc_nom}
          </span>
        </div>
      ) : null}

      {hasValidImage ? (
        <Image
          src={item.pro_url_foto!}
          alt={item.pro_nom}
          className="h-full w-full object-cover"
          width={640}
          height={480}
          sizes={IMAGE_SIZES.productGrid}
          unoptimized={item.pro_url_foto?.includes('firebasestorage.googleapis.com')}
          onError={() => setImageError(true)}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gray-200">
          <Store className="size-8 text-gray-400" aria-hidden />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-1 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2.5 pb-2.5 pt-10">
        <h3 className="line-clamp-2 text-sm font-bold leading-tight text-white drop-shadow-sm sm:text-base">
          {item.pro_nom}
        </h3>
        <p className="text-[11px] text-white/80">
          {item.pro_puntos_canje.toLocaleString('es-AR')} pts · Adherite para canjear
        </p>
        <Button
          variant="primary"
          fullWidth
          size="sm"
          rounded="full"
          className="!min-h-9 !h-9 !min-w-0 !w-full !border-0 !px-3 !py-0 !text-[11px] font-semibold shadow-sm sm:!text-xs"
          onClick={onJoin}
        >
          Sumarme
        </Button>
      </div>
    </div>
  );
}

function FeedSectionView({
  section,
  onJoin,
}: {
  section: HomeFeedSection;
  onJoin: (item: HomeFeedProductItem) => void;
}) {
  if (section.items.length === 0) return null;

  if (section.tipo === 'promociones') {
    return (
      <Section title={section.titulo}>
        <div className="w-full min-w-0">
          <div className={promoSliderTrackClass}>
            {section.items.map((item) => {
              const promo = mapFeedPromotionToCodigo(item);
              return (
                <div
                  key={`${item.neg_id}:${item.suc_id}:${item.cod_prom_publico}`}
                  className={promoSlideClass}
                >
                  <Product variant="promocional" codigoPromocional={promo} />
                </div>
              );
            })}
          </div>
        </div>
      </Section>
    );
  }

  const isDiscovery = section.scope === 'no_adheridos';

  return (
    <Section title={section.titulo}>
      <div className="w-full min-w-0">
        <div className={promoSliderTrackClass}>
          {section.items.map((item) => {
            const key = `${item.neg_id}:${item.suc_id}:${item.pro_id}`;
            return (
              <div key={key} className="shrink-0 snap-start w-[10.5rem] sm:w-[12rem]">
                {isDiscovery ? (
                  <DiscoveryCard item={item} onJoin={() => onJoin(item)} />
                ) : (
                  <Product
                    product={mapFeedProductToCatalogProduct(item)}
                    puntos={item.puntos_usuario ?? 0}
                    hasRestaurantSelected
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
}

/**
 * Renders `GET /cliente/home/feed` sections.
 * - Titles always from backend `titulo`
 * - Empty sections hidden (items.length === 0)
 * - Fatal errors show a single retry UI (never five empty sections)
 */
export default function HomeFeedSections() {
  const feed = useHomeFeed();
  const openModal = useModalStore((state) => state.openModal);
  const modalType = useModalStore((state) => state.modalType);
  const setIdRestaurantSelected = useRestaurantStore(
    (state) => state.setIdRestaurantSelected
  );

  const handleJoin = useCallback(
    (item: HomeFeedProductItem) => {
      setIdRestaurantSelected(
        item.suc_id,
        item.neg_id,
        item.suc_nom ?? undefined,
        item.pro_id
      );
      openModal('addRest');
    },
    [openModal, setIdRestaurantSelected]
  );

  if (feed.hasFatalError) {
    return (
      <div className="flex w-full flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] px-4 py-10 text-center">
        <div className="rounded-full bg-[var(--rose)]/10 p-4">
          <AlertCircle className="size-8 text-[var(--rose)]" aria-hidden />
        </div>
        <h3 className="text-base font-semibold text-[var(--lp-color-text)]">
          No pudimos cargar tu inicio
        </h3>
        <p className="max-w-sm text-sm text-[var(--lp-color-text-secondary)]">
          {feed.errorMessage}
        </p>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => void feed.refetch()}
          className="inline-flex items-center gap-2"
        >
          <RefreshCcw size={14} aria-hidden />
          Reintentar
        </Button>
      </div>
    );
  }

  if (feed.isInitialLoading) {
    return (
      <div className="flex w-full flex-col gap-6">
        {[0, 1].map((row) => (
          <div key={row} className="w-full min-w-0">
            <div className="mb-3 h-5 w-40 animate-pulse rounded bg-[var(--lp-color-surface-subtle)]" />
            <div className={promoSliderTrackClass}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={promoSlideClass}>
                  <ProductPromocionalSkeleton />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <>
      {feed.sections.map((section) => (
        <FeedSectionView key={section.id} section={section} onJoin={handleJoin} />
      ))}

      <ModalConfirmation>
        {(handleClose) => {
          if (modalType === 'addRest') {
            return <ModalAgregarRestBody handleClose={handleClose} />;
          }
          return null;
        }}
      </ModalConfirmation>
    </>
  );
}
