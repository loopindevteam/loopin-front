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
  LOOPIN_SUPPORT_WHATSAPP_CLIENT_MESSAGE,
  buildWhatsAppUrl,
} from '@loopin/app-constants';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  Button,
  Card,
  ClienteHeroHeader,
  ErrorState,
  LoadingState,
  Screen,
  SectionEmptyCard,
  Stack,
  AppText,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { ActivityStatsCard } from '@/features/profile/ActivityStatsCard';
import { getBirthdayCountdown } from '@/features/profile/birthdayCountdown';
import { ProfileCompletion } from '@/features/profile/ProfileCompletion';
import { ProfileDataCard } from '@/features/profile/ProfileEditCard';
import { BirthdayCouponCard } from '@/features/coupons/BirthdayCouponCard';
import { useBirthdayCoupons, useClienteCredentials, useClienteProfile, useProfileLookups, useUpdateClienteProfile } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function PerfilScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const { signOut, user } = useMobileAuthSession();
  const [isEditing, setIsEditing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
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

  function openSupport() {
    void Linking.openURL(buildWhatsAppUrl(LOOPIN_SUPPORT_WHATSAPP_CLIENT_MESSAGE));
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

  if (profileQuery.isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando tu perfil..." />
      </Screen>
    );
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

        {profileQuery.errorMessage && !profile ? (
          <ErrorState
            title="No pudimos cargar tu perfil"
            message={profileQuery.errorMessage}
            actionLabel={network.isOffline ? undefined : 'Reintentar'}
            onAction={
              network.isOffline
                ? undefined
                : async () => {
                    await profileQuery.refetch();
                  }
            }
          />
        ) : null}

        {!profile && !profileQuery.errorMessage ? (
          <SectionEmptyCard
            fullWidth
            title="No encontramos tus datos. Tocá para reintentar"
            icon="person-outline"
            onPress={() => void profileQuery.refetch()}
          />
        ) : null}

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

            {birthdayCoupons.coupons[0] ? <BirthdayCouponCard coupon={birthdayCoupons.coupons[0]} /> : null}

            <ActivityStatsCard
              userKey={user?.uid ?? profile?.email ?? ''}
              totalPoints={credentials.totalPoints}
              credentials={credentials.credentials}
              onPressCredentials={() => router.push('/(cliente)/(tabs)/credenciales')}
              onPressHistory={() => router.push('/(cliente)/historial-canjes')}
            />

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

            <Button variant="secondary" onPress={openSupport}>
              Contactá soporte
            </Button>
          </>
        ) : null}

      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  birthdayCard: { backgroundColor: '#FFF4D6' },
  birthdayEyebrow: { color: '#8A5B00' },
});
