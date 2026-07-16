import { Alert, Animated, Linking, RefreshControl, StyleSheet } from 'react-native';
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
  Divider,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  Stack,
  AppText,
} from '@/components/ui';
import { ActivityStatsCard } from '@/features/profile/ActivityStatsCard';
import { getBirthdayCountdown } from '@/features/profile/birthdayCountdown';
import { ProfileCompletion } from '@/features/profile/ProfileCompletion';
import { ProfileEditCard } from '@/features/profile/ProfileEditCard';
import { ProfileInfoRow } from '@/features/profile/ProfileInfoRow';
import { BirthdayCouponCard } from '@/features/coupons/BirthdayCouponCard';
import { useBirthdayCoupons, useClienteCredentials, useClienteProfile, useProfileLookups, useUpdateClienteProfile } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function PerfilScreen() {
  const router = useRouter();
  const { signOut } = useMobileAuthSession();
  const [isEditing, setIsEditing] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const scrollY = useRef(new Animated.Value(0)).current;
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
    Alert.alert(
      'Cerrar sesión',
      '¿Querés cerrar tu sesión en este dispositivo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar sesión',
          style: 'destructive',
          onPress: () => {
            setIsSigningOut(true);
            void signOut()
              .then(() => router.replace('/(auth)/login'))
              .catch(() => {
                router.replace('/(auth)/login');
                Alert.alert(
                  'Sesión cerrada',
                  'La sesión local se cerró, aunque Firebase no pudo confirmar el cierre remoto.'
                );
              })
              .finally(() => setIsSigningOut(false));
          },
        },
      ]
    );
  }

  function openSupport() {
    void Linking.openURL(buildWhatsAppUrl(LOOPIN_SUPPORT_WHATSAPP_CLIENT_MESSAGE));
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
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void profileQuery.refetch()}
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
            onPress: () => setIsEditing(true),
          },
        ]}
      />

      <Stack gap="lg" style={{ paddingTop: 24 }}>

        {network.isOffline && profileQuery.hasCachedData ? (
          <NetworkNotice mode="offline-cache" />
        ) : null}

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
          <EmptyState
            title="Perfil sin datos"
            message="No encontramos tus datos. Probá actualizar la pantalla."
          />
        ) : null}

        {profile ? (
          <>
            {isEditing ? (
              <ProfileEditCard
                profile={profile}
                provincias={lookupsQuery.provincias}
                localidades={lookupsQuery.localidades}
                isSaving={updateProfile.isPending}
                errorMessage={updateProfile.error instanceof Error ? updateProfile.error.message : lookupsQuery.errorMessage}
                onCancel={() => setIsEditing(false)}
                onSubmit={async (request) => {
                  await updateProfile.mutateAsync(request);
                  await profileQuery.refetch();
                  setIsEditing(false);
                }}
              />
            ) : null}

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
              totalPoints={credentials.totalPoints}
              credentials={credentials.credentials}
              onPressCredentials={() => router.push('/(cliente)/(tabs)/credenciales')}
              onPressHistory={() => router.push('/(cliente)/historial-canjes')}
            />

            <Button variant="secondary" onPress={openSupport}>
              Contactá soporte
            </Button>

            <Card>
              <Stack gap="md">
                <ProfileInfoRow icon="mail-outline" label="Email" value={profile.email} />
                <Divider />
                <ProfileInfoRow icon="call-outline" label="Teléfono" value={profile.phone} />
                <Divider />
                <ProfileInfoRow icon="id-card-outline" label="DNI" value={profile.dni} />
                <Divider />
                <ProfileInfoRow icon="calendar-outline" label="Fecha de nacimiento" value={profile.birthDate} />
                <Divider />
                <ProfileInfoRow icon="location-outline" label="Localidad" value={profile.location} />
              </Stack>
            </Card>

            <ProfileCompletion items={profile.completionItems} />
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
