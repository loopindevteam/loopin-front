'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { AlertCircle, RefreshCcw, Store } from 'lucide-react';
import Product from '@/components/Product';
import Section from '@/components/Section';
import Button from '@/components/ui/buttons/Button';
import ProductPromocionalSkeleton from '@/components/skeletons/ProductPromocionalSkeleton';
import { promoSlideClass, promoSliderTrackClass } from '@/components/promoSliderClasses';
import { useHomeFeed } from '@/hooks/useHomeFeed';
import { useTarjetas } from '@/hooks/useTarjetas';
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
  joining,
  onJoin,
}: {
  item: HomeFeedProductItem;
  joining: boolean;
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
          loading={joining}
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
  joiningKey,
  onJoin,
  highlightKey,
}: {
  section: HomeFeedSection;
  joiningKey: string | null;
  onJoin: (item: HomeFeedProductItem, key: string) => void;
  highlightKey: string | null;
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
    <Section id={section.id} title={section.titulo}>
      <div className="w-full min-w-0">
        <div className={promoSliderTrackClass}>
          {section.items.map((item) => {
            const key = `${item.neg_id}:${item.suc_id}:${item.pro_id}`;
            const isHighlighted = highlightKey === key;
            return (
              <div
                key={key}
                data-feed-card={key}
                className={`shrink-0 snap-start w-[10.5rem] sm:w-[12rem] rounded-2xl${
                  isHighlighted ? ' animate-pulse-glow-highlight ring-2 ring-(--violet)' : ''
                }`}
              >
                {isDiscovery ? (
                  <DiscoveryCard
                    item={item}
                    joining={joiningKey === key}
                    onJoin={() => onJoin(item, key)}
                  />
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
  const { createTarjeta } = useTarjetas();
  const [joiningKey, setJoiningKey] = useState<string | null>(null);
  const [pendingJoinTarget, setPendingJoinTarget] = useState<{
    negId: number;
    sucId: number;
  } | null>(null);
  const [highlightKey, setHighlightKey] = useState<string | null>(null);

  const handleJoin = useCallback(
    async (item: HomeFeedProductItem, key: string) => {
      setJoiningKey(key);
      try {
        await createTarjeta(item.suc_id, item.neg_id);
        toast.success('Te sumaste al comercio');
        setPendingJoinTarget({ negId: item.neg_id, sucId: item.suc_id });
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'No pudimos sumarte. Intentá de nuevo.'
        );
      } finally {
        setJoiningKey(null);
      }
    },
    [createTarjeta]
  );

  // El feed ya está actualizado cuando createTarjeta resuelve (invalidación
  // esperada), así que este efecto corre con feed.sections fresco.
  useEffect(() => {
    if (!pendingJoinTarget) return;

    const adheredSection = feed.sections.find((s) => s.id === 'mas_llevados_adheridos');
    const match =
      adheredSection?.tipo === 'productos'
        ? adheredSection.items.find(
            (item) =>
              item.neg_id === pendingJoinTarget.negId && item.suc_id === pendingJoinTarget.sucId
          )
        : undefined;

    setPendingJoinTarget(null);

    const sectionEl = document.getElementById('mas_llevados_adheridos');
    if (!sectionEl) return;

    if (match) {
      const key = `${match.neg_id}:${match.suc_id}:${match.pro_id}`;
      const cardEl = sectionEl.querySelector(`[data-feed-card="${key}"]`);
      (cardEl ?? sectionEl).scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
      setHighlightKey(key);
    } else {
      sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [feed.sections, pendingJoinTarget]);

  useEffect(() => {
    if (!highlightKey) return;
    const timeout = setTimeout(() => setHighlightKey(null), 3000);
    return () => clearTimeout(timeout);
  }, [highlightKey]);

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
        <FeedSectionView
          key={section.id}
          section={section}
          joiningKey={joiningKey}
          onJoin={handleJoin}
          highlightKey={highlightKey}
        />
      ))}
    </>
  );
}
