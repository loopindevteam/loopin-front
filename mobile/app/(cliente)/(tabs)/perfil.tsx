import {
  Animated,
  LayoutAnimation,
  Linking,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  findNodeHandle,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  getLegalResources,
  type LegalResource,
} from '@/config/legalResources';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  AsyncSection,
  Button,
  Card,
  ClienteHeroHeader,
  CouponTicketSkeleton,
  CredentialCardSkeleton,
  ProfileHeaderSkeleton,
  Screen,
  SectionEmptyCard,
  SkeletonBox,
  Stack,
  AppText,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { ActivityStatsCard } from '@/features/profile/ActivityStatsCard';
import { getBirthdayCountdown } from '@/features/profile/birthdayCountdown';
import { ProfileCompletion } from '@/features/profile/ProfileCompletion';
import { ProfileDataCard } from '@/features/profile/ProfileEditCard';
import { LegalSupportCard } from '@/features/profile/LegalSupportCard';
import { BirthdayCouponCard } from '@/features/coupons/BirthdayCouponCard';
import { useBirthdayCoupons, useClienteCredentials, useClienteProfile, useProfileLookups, useUpdateClienteProfile } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors, radius } from '@/theme/tokens';

export default function PerfilScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const { signOut, user, deactivateAccount } = useMobileAuthSession();
  const [isEditing, setIsEditing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeactivating, setIsDeactivating] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const scrollY = useRef(new Animated.Value(0)).current;
  const scrollRef = useRef<ScrollView>(null);
  const profileDataRef = useRef<View>(null);
  const network = useNetworkStatus();
  const profileQuery = useClienteProfile();
  const lookupsQuery = useProfileLookups();
  const updateProfile = useUpdateClienteProfile();
  const birthdayCoupons = useBirthdayCoupons();
  const credentials = useClienteCredentials();
  const profile = profileQuery.profile;
  const birthdayCountdown = getBirthdayCountdown(profile?.birthDate, now);
  const hasBirthdayGifts = birthdayCoupons.coupons.length > 0;
  const legalResources = getLegalResources();
  const countdownDays = birthdayCountdown.status === 'countdown' ? birthdayCountdown.days : null;

  useEffect(() => {
    const tickMs = countdownDays !== null && countdownDays <= 1 ? 1_000 : 60_000;
    const id = setInterval(() => setNow(new Date()), tickMs);
    return () => clearInterval(id);
  }, [countdownDays]);

  function confirmSignOut() {
    overlay.confirm({
      title: 'Cerrar sesión',
      message: '¿Querés cerrar tu sesión en este dispositivo?',
      confirmLabel: 'Cerrar sesión',
      variant: 'danger',
      onConfirm: async () => {
        setIsSigningOut(true);
        try {
          await signOut();
          router.replace('/(auth)/login');
        } catch {
          router.replace('/(auth)/login');
          overlay.toast({
            message: 'Sesión local cerrada. Firebase no confirmó el cierre remoto.',
            variant: 'info',
          });
        } finally {
          setIsSigningOut(false);
        }
      },
    });
  }

  function confirmDarDeBaja() {
    overlay.confirm({
      title: 'Dar de baja',
      message:
        'Vas a dar de baja tu cuenta. Es reversible: podés reactivarla más adelante. No se borran tus tarjetas, puntos ni cupones.',
      confirmLabel: 'Dar de baja',
      cancelLabel: 'Cancelar',
      variant: 'danger',
      onConfirm: async () => {
        setIsDeactivating(true);
        try {
          await deactivateAccount();
          await signOut();
          router.replace('/(auth)/login');
          overlay.toast({
            message: 'Cuenta dada de baja correctamente.',
            variant: 'success',
          });
        } catch (error) {
          const status =
            typeof error === 'object' && error !== null && 'status' in error
              ? Number(error.status)
              : null;
          if (status === 503) {
            overlay.toast({
              message:
                'El estado se actualizó, pero hubo un problema de sincronización. Reintentá dar de baja.',
              variant: 'info',
            });
            throw error;
          }
          overlay.toast({
            message:
              error instanceof Error
                ? error.message
                : 'No pudimos dar de baja la cuenta. Intentá de nuevo.',
            variant: 'error',
          });
          throw error;
        } finally {
          setIsDeactivating(false);
        }
      },
    });
  }

  function openLegalResource(resource: LegalResource) {
    if (!resource.url) {
      overlay.toast({
        message: 'Este contenido estará disponible próximamente.',
        variant: 'info',
      });
      return;
    }

    void Linking.openURL(resource.url).catch(() => {
      overlay.toast({
        message: 'No pudimos abrir este enlace. Intentá de nuevo.',
        variant: 'error',
      });
    });
  }

  function scrollToProfileData() {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const node = findNodeHandle(profileDataRef.current);
        if (node == null) return;
        scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(node, 20, true);
      });
    });
  }

  function startEditing() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsEditing(true);
    scrollToProfileData();
  }

  function stopEditing() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsEditing(false);
  }

  return (
    <Screen
      scroll
      scrollRef={scrollRef}
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      adjustContentInset={false}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={
        <RefreshControl
          refreshing={
            profileQuery.isRefreshing ||
            credentials.isRefreshing ||
            birthdayCoupons.isRefreshing ||
            lookupsQuery.isRefreshing
          }
          tintColor={colors.primary}
          progressViewOffset={96}
          onRefresh={() =>
            void Promise.all([
              profileQuery.refetch(),
              credentials.refetch(),
              birthdayCoupons.refetch(),
              lookupsQuery.refetch(),
            ])
          }
        />
      }
    >
      <ClienteHeroHeader
        scrollY={scrollY}
        eyebrow={profile ? `@${profile.username}` : 'Perfil'}
        title={profile?.displayName ?? 'Mi perfil'}
        subtitle={profile?.email}
        identityImage={profile?.photoUrl}
        fallbackIcon="person"
        rightIcon="card-outline"
        rightLabel="Tarjetas"
        onRightPress={() => router.push('/(cliente)/(tabs)/credenciales')}
        primaryAction={{
          icon: 'log-out-outline',
          label: isSigningOut ? 'Cerrando…' : 'Salir',
          onPress: confirmSignOut,
          danger: true,
        }}
        secondaryActions={[
          {
            icon: 'create-outline',
            label: isEditing ? 'Editando…' : 'Editar',
            onPress: startEditing,
          },
        ]}
      />

      <Stack gap="lg" style={{ paddingTop: 12 }}>
        <AsyncSection
          isLoading={profileQuery.isInitialLoading}
          isEmpty={!profile && !profileQuery.errorMessage}
          errorMessage={
            profileQuery.errorMessage && !profile ? profileQuery.errorMessage : null
          }
          errorTitle="No pudimos cargar tu perfil"
          errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
          onErrorAction={
            network.isOffline ? undefined : async () => { await profileQuery.refetch(); }
          }
          skeleton={
            <Stack gap="lg">
              <ProfileHeaderSkeleton />
              <SkeletonBox height={96} borderRadius={radius.xl} />
              <CouponTicketSkeleton />
              <CredentialCardSkeleton />
              <SkeletonBox height={160} borderRadius={radius.xl} />
            </Stack>
          }
          empty={
            <SectionEmptyCard
              fullWidth
              title="No encontramos tus datos. Tocá para reintentar"
              icon="person-outline"
              onPress={() => void profileQuery.refetch()}
            />
          }
        >
          {profile ? (
            <>
              <Card elevated style={styles.birthdayCard}>
                <Stack gap="sm">
                  <AppText variant="captionMedium" style={styles.birthdayEyebrow}>🎁 TU REGALO</AppText>
                  {hasBirthdayGifts ? (
                    <>
                      <AppText variant="subtitle">¡Tenés regalos de cumpleaños!</AppText>
                      <AppText muted>
                        {birthdayCoupons.coupons.length === 1
                          ? '1 beneficio disponible'
                          : `${birthdayCoupons.coupons.length} beneficios disponibles`}
                      </AppText>
                    </>
                  ) : null}
                  {!hasBirthdayGifts && birthdayCountdown.status === 'today' ? (
                    <>
                      <AppText variant="subtitle">{birthdayCountdown.label}</AppText>
                      <AppText muted>Revisá Cupones: tu regalo puede estar listo.</AppText>
                    </>
                  ) : null}
                  {!hasBirthdayGifts && birthdayCountdown.status === 'countdown' ? (
                    <>
                      <AppText variant="subtitle">{birthdayCountdown.headline}</AppText>
                      <AppText muted>{birthdayCountdown.detail}</AppText>
                    </>
                  ) : null}
                  {!hasBirthdayGifts && birthdayCountdown.status === 'missing' ? (
                    <>
                      <AppText variant="subtitle">Tu cumple también suma</AppText>
                      <AppText muted>Completá tu fecha de nacimiento para activar el conteo y tus regalos.</AppText>
                    </>
                  ) : null}
                </Stack>
              </Card>

              <AsyncSection
                isLoading={birthdayCoupons.isInitialLoading}
                isEmpty={false}
                skeleton={<CouponTicketSkeleton />}
              >
                {birthdayCoupons.coupons[0] ? (
                  <BirthdayCouponCard coupon={birthdayCoupons.coupons[0]} />
                ) : null}
              </AsyncSection>

              <AsyncSection
                isLoading={credentials.isInitialLoading}
                isEmpty={false}
                skeleton={<CredentialCardSkeleton />}
              >
                <ActivityStatsCard
                  userKey={user?.uid ?? profile?.email ?? ''}
                  totalPoints={credentials.totalPoints}
                  credentials={credentials.credentials}
                  onPressCredentials={() => router.push('/(cliente)/(tabs)/credenciales')}
                  onPressHistory={() => router.push('/(cliente)/historial-canjes')}
                />
              </AsyncSection>

              <View ref={profileDataRef} collapsable={false}>
                <ProfileDataCard
                  profile={profile}
                  isEditing={isEditing}
                  provincias={lookupsQuery.provincias}
                  localidades={lookupsQuery.localidades}
                  isSaving={updateProfile.isPending}
                  errorMessage={
                    updateProfile.error instanceof Error
                      ? updateProfile.error.message
                      : lookupsQuery.errorMessage
                  }
                  onCancel={stopEditing}
                  onSubmit={async (request) => {
                    await updateProfile.mutateAsync(request);
                    await profileQuery.refetch();
                    stopEditing();
                  }}
                />
              </View>

              <ProfileCompletion items={profile.completionItems} />

              <LegalSupportCard
                resources={legalResources}
                onPress={openLegalResource}
              />

              <Button
                variant="secondary"
                disabled={isDeactivating || isSigningOut}
                loading={isDeactivating}
                onPress={confirmDarDeBaja}
              >
                Dar de baja
              </Button>
            </>
          ) : null}
        </AsyncSection>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  birthdayCard: { backgroundColor: '#FFF4D6' },
  birthdayEyebrow: { color: '#8A5B00' },
});
