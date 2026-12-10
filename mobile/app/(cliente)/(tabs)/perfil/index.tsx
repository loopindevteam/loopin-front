// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09, C-12).
import {
  Animated,
  Pressable,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  AppIcon,
  type AppIconName,
  AppText,
  AsyncSection,
  Card,
  ClienteHeroHeader,
  Divider,
  ProfileHeaderSkeleton,
  Screen,
  SectionEmptyCard,
  SkeletonBox,
  Stack,
} from '@/components/ui';
import { buildPointsAddedResult } from '@/components/modals/resultPresets';
import { useOverlay } from '@/context/OverlayContext';
import { PointsCodeRedemptionCard } from '@/features/coupons/PointsCodeRedemptionCard';
import { HomeSection } from '@/features/home/HomeSection';
import {
  useClienteCredentials,
  useClienteProfile,
  useRedeemPointsCode,
} from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors, radius, spacing } from '@/theme/tokens';

type QuickAccessItem = {
  key: string;
  label: string;
  icon: AppIconName;
  onPress: () => void;
};

type HubRow = {
  key: string;
  label: string;
  description: string;
  icon: AppIconName;
  href:
    | '/(cliente)/(tabs)/perfil/datos'
    | '/(cliente)/(tabs)/perfil/completar'
    | '/(cliente)/(tabs)/perfil/soporte';
  badge?: string;
};

export default function PerfilScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const { signOut } = useMobileAuthSession();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [pointsCodeError, setPointsCodeError] = useState<string | null>(null);
  const redeemPointsCode = useRedeemPointsCode();
  const scrollY = useRef(new Animated.Value(0)).current;
  const network = useNetworkStatus();
  const profileQuery = useClienteProfile();
  const credentials = useClienteCredentials();
  const profile = profileQuery.profile;

  const completionBadge = profile
    ? `${profile.completionItems.filter((item) => item.completed).length}/${profile.completionItems.length}`
    : undefined;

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

  const quickAccessItems: QuickAccessItem[] = [
    {
      key: 'cupones',
      label: 'Tus cupones',
      icon: 'ticket-outline',
      onPress: () => router.push('/(cliente)/(tabs)/cupones'),
    },
    {
      key: 'credenciales',
      label: 'Credenciales',
      icon: 'card-outline',
      onPress: () => router.push('/(cliente)/(tabs)/credenciales'),
    },
    {
      key: 'comercios',
      label: 'Tus comercios',
      icon: 'storefront-outline',
      onPress: () =>
        router.push({ pathname: '/(cliente)/(tabs)/explorar', params: { scope: 'adhered' } }),
    },
    {
      key: 'historial',
      label: 'Ver historial',
      icon: 'receipt-outline',
      onPress: () => router.push('/(cliente)/historial-canjes'),
    },
  ];

  const hubRows: HubRow[] = [
    {
      key: 'datos',
      label: 'Datos personales',
      description: 'Nombre, contacto y ubicación',
      icon: 'person-outline',
      href: '/(cliente)/(tabs)/perfil/datos',
    },
    {
      key: 'completar',
      label: 'Datos del perfil',
      description: 'Completá lo que falta en tu cuenta',
      icon: 'checkmark-circle-outline',
      href: '/(cliente)/(tabs)/perfil/completar',
      badge: completionBadge,
    },
    {
      key: 'soporte',
      label: 'Cuenta y soporte',
      description: 'Actividad, ayuda y dar de baja',
      icon: 'help-circle-outline',
      href: '/(cliente)/(tabs)/perfil/soporte',
    },
  ];

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      adjustContentInset={false}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
      })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefreshing || credentials.isRefreshing}
          tintColor={colors.primary}
          progressViewOffset={96}
          onRefresh={() =>
            void Promise.all([profileQuery.refetch(), credentials.refetch()])
          }
        />
      }
    >
      <ClienteHeroHeader
        scrollY={scrollY}
        eyebrow={profile ? `@${profile.username}` : 'Perfil'}
        title={profile?.displayName ?? 'Mi perfil'}
        subtitle={profile?.email}
        initials={profile?.initials}
        identityShape="circle"
        compactContent={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isSigningOut ? 'Cerrando sesión' : 'Cerrar sesión'}
            accessibilityState={{ disabled: isSigningOut }}
            disabled={isSigningOut}
            hitSlop={8}
            onPress={confirmSignOut}
            style={({ pressed }) => [
              styles.logoutButton,
              pressed || isSigningOut ? styles.logoutPressed : null,
            ]}
          >
            <AppIcon color={colors.surface} name="log-out-outline" size={17} />
          </Pressable>
        }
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
              <PointsCodeRedemptionCard
                isOffline={network.isOffline}
                isRedeeming={redeemPointsCode.isPending}
                errorMessage={
                  pointsCodeError ??
                  (redeemPointsCode.error instanceof Error
                    ? redeemPointsCode.error.message
                    : null)
                }
                onInputChange={() => {
                  setPointsCodeError(null);
                  redeemPointsCode.reset();
                }}
                onRedeem={async (code) => {
                  setPointsCodeError(null);
                  try {
                    const result = await redeemPointsCode.mutateAsync(code);
                    await credentials.refetch();
                    overlay.result({
                      ...buildPointsAddedResult(result),
                      onPrimary: () => router.push('/(cliente)/(tabs)/cupones'),
                    });
                  } catch (error) {
                    setPointsCodeError(
                      error instanceof Error
                        ? error.message
                        : 'No se pudo sumar puntos con este código.'
                    );
                  }
                }}
              />

              <HomeSection title="Accesos rápidos" horizontalScroll={false}>
                <View style={styles.quickAccessGrid}>
                  {quickAccessItems.map((item) => (
                    <Pressable
                      key={item.key}
                      accessibilityRole="button"
                      onPress={item.onPress}
                      style={styles.quickAccessItem}
                    >
                      <Card style={styles.quickAccessCard}>
                        <View style={styles.quickAccessIcon}>
                          <AppIcon color={colors.primary} name={item.icon} size={20} />
                        </View>
                        <AppText
                          numberOfLines={2}
                          variant="captionMedium"
                          style={styles.quickAccessLabel}
                        >
                          {item.label}
                        </AppText>
                      </Card>
                    </Pressable>
                  ))}
                </View>
              </HomeSection>

              <Stack gap="xs">
                <AppText variant="subtitle">Tu cuenta</AppText>
                <Card>
                  {hubRows.map((row, index) => (
                    <View key={row.key}>
                      {index > 0 ? <Divider /> : null}
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={row.label}
                        onPress={() => router.push(row.href)}
                        style={({ pressed }) => [
                          styles.hubRow,
                          pressed ? styles.hubRowPressed : null,
                        ]}
                      >
                        <View style={styles.hubIcon}>
                          <AppIcon color={colors.primary} name={row.icon} size={21} />
                        </View>
                        <View style={styles.hubCopy}>
                          <AppText variant="bodyMedium">{row.label}</AppText>
                          <AppText variant="caption" muted>
                            {row.description}
                          </AppText>
                        </View>
                        {row.badge ? (
                          <AppText variant="captionMedium" style={styles.hubBadge}>
                            {row.badge}
                          </AppText>
                        ) : null}
                        <AppIcon color={colors.textMuted} name="chevron-forward" size={20} />
                      </Pressable>
                    </View>
                  ))}
                </Card>
              </Stack>
            </>
          ) : null}
        </AsyncSection>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.pill,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  logoutPressed: {
    opacity: 0.72,
  },
  quickAccessGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  quickAccessItem: {
    width: '48%',
  },
  quickAccessCard: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
  },
  quickAccessIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  quickAccessLabel: {
    textAlign: 'center',
  },
  hubRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 64,
    paddingVertical: spacing.sm,
  },
  hubRowPressed: {
    opacity: 0.72,
  },
  hubIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  hubCopy: {
    flex: 1,
    gap: 2,
  },
  hubBadge: {
    color: colors.primary,
  },
});
