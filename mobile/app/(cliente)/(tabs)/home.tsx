import { useMemo, useRef, useState } from 'react';
import { Animated, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { NetworkNotice, Screen, Stack } from '@/components/ui';
import { HomeBirthdayCard, HomeCouponCard, HomeOfferCard, HomeProductCard } from '@/features/home/HomeCards';
import { HomeHero } from '@/features/home/HomeHero';
import { HomeFallbackCard, HomeSection } from '@/features/home/HomeSection';
import { buildCommerceRouteId } from '@/features/commerce/commerceRoute';
import {
  useClienteCoupons,
  useBirthdayCoupons,
  useClienteCredentials,
  useClienteProfile,
  useCommerceDetail,
  useExploreCommerces,
} from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function ClienteHomeScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const profile = useClienteProfile();
  const credentials = useClienteCredentials();
  const coupons = useClienteCoupons(1);
  const birthdayCoupons = useBirthdayCoupons();
  const explore = useExploreCommerces();
  const [selectedCommerceId, setSelectedCommerceId] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  const defaultCommerce = useMemo(() => {
    const firstCredential = credentials.credentials[0];
    return explore.commerces.find(
      (commerce) => commerce.negocioId === firstCredential?.negocioId && commerce.sucursalId === firstCredential?.sucursalId
    ) ?? explore.commerces[0] ?? null;
  }, [credentials.credentials, explore.commerces]);

  const selectedCommerce =
    explore.commerces.find((commerce) => commerce.id === selectedCommerceId) ??
    (selectedCommerceId ? null : defaultCommerce);
  const detail = useCommerceDetail({
    negocioId: selectedCommerce?.negocioId ?? 0,
    sucursalId: selectedCommerce?.sucursalId ?? 0,
  });

  const selectedCredentialPoints = useMemo(() => {
    if (!selectedCommerceId || !selectedCommerce) return null;
    const credential = credentials.credentials.find(
      (item) =>
        item.negocioId === selectedCommerce.negocioId &&
        item.sucursalId === selectedCommerce.sucursalId &&
        item.isActive
    );
    return credential?.points ?? null;
  }, [credentials.credentials, selectedCommerce, selectedCommerceId]);

  const isRefreshing = profile.isRefreshing || credentials.isRefreshing || coupons.isRefreshing || birthdayCoupons.isRefreshing || explore.isRefreshing || detail.isRefreshing;

  function openSelectedCommerce() {
    if (!selectedCommerce) {
      router.push('/(cliente)/(tabs)/explorar');
      return;
    }
    router.push({
      pathname: '/(cliente)/comercios/[commerceId]',
      params: { commerceId: buildCommerceRouteId({ negocioId: selectedCommerce.negocioId, sucursalId: selectedCommerce.sucursalId }) },
    });
  }

  async function refreshHome() {
    await Promise.allSettled([
      profile.refetch(),
      credentials.refetch(),
      coupons.refetch(),
      birthdayCoupons.refetch(),
      explore.refetch(),
      selectedCommerce ? detail.refetch() : Promise.resolve(),
    ]);
  }

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={<RefreshControl refreshing={isRefreshing} tintColor={colors.primary} onRefresh={() => void refreshHome()} />}
    >
      <HomeHero
          scrollY={scrollY}
          firstName={profile.profile?.firstName ?? ''}
          photoUrl={profile.profile?.photoUrl}
          commercePoints={selectedCredentialPoints}
          commerces={explore.commerces}
          selectedCommerceId={selectedCommerceId}
          onProfilePress={() => router.push('/(cliente)/(tabs)/perfil')}
          onCommercePress={(commerce) => setSelectedCommerceId(commerce.id)}
      />

      <Stack gap="xl" style={{ paddingTop: 24 }}>

        {network.isOffline && (profile.hasCachedData || explore.hasCachedData) ? <NetworkNotice mode="offline-cache" /> : null}

        <HomeSection title="Regalos de cumpleaños" actionLabel="Ver regalos" onAction={() => router.push('/(cliente)/(tabs)/cupones')}>
          {birthdayCoupons.coupons.length > 0 ? birthdayCoupons.coupons.slice(0, 6).map((coupon) => (
            <HomeBirthdayCard key={coupon.id} coupon={coupon} onPress={() => router.push('/(cliente)/(tabs)/cupones')} />
          )) : <HomeFallbackCard title="Guardamos algo especial para tu mes" icon="gift-outline" onPress={() => router.push('/(cliente)/(tabs)/perfil')} />}
        </HomeSection>

        <HomeSection title="Tus cupones" actionLabel="Ver todos" onAction={() => router.push('/(cliente)/(tabs)/cupones')}>
          {coupons.coupons.length > 0 ? coupons.coupons.slice(0, 6).map((coupon) => (
            <HomeCouponCard
              key={coupon.id}
              coupon={coupon}
              commerce={explore.commerces.find((commerce) => commerce.negocioId === coupon.negocioId && commerce.sucursalId === coupon.sucursalId)}
              onPress={() => router.push('/(cliente)/(tabs)/cupones')}
            />
          )) : <HomeFallbackCard title="Descubrí beneficios y generá tu primer cupón" icon="ticket-outline" onPress={() => router.push('/(cliente)/(tabs)/explorar')} />}
        </HomeSection>

        <HomeSection title="Productos" actionLabel="Ver comercio" onAction={openSelectedCommerce}>
          {detail.products.length > 0 ? detail.products.slice(0, 8).map((product) => (
            <HomeProductCard key={product.id} product={product} onPress={openSelectedCommerce} />
          )) : <HomeFallbackCard title="Explorá productos de comercios cerca tuyo" icon="compass-outline" onPress={() => router.push('/(cliente)/(tabs)/explorar')} />}
        </HomeSection>

        <HomeSection title="Ofertas para vos" actionLabel="Ver más" onAction={openSelectedCommerce}>
          {detail.promotions.length > 0 ? detail.promotions.slice(0, 8).map((offer) => (
            <HomeOfferCard key={offer.id} offer={offer} onPress={openSelectedCommerce} />
          )) : <HomeFallbackCard title="Nuevas ofertas aparecen todos los días" icon="sparkles-outline" onPress={() => router.push('/(cliente)/(tabs)/explorar')} />}
        </HomeSection>
      </Stack>
    </Screen>
  );
}
