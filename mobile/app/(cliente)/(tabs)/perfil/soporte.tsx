// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-04, C-09).
import { useState } from 'react';
import { Linking, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  getLegalResources,
  type LegalResource,
} from '@/config/legalResources';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  AsyncSection,
  CredentialCardSkeleton,
  Screen,
  ScreenHeader,
  SkeletonBox,
  Stack,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { AccountSupportCard } from '@/features/profile/AccountSupportCard';
import { useClienteCredentials, useClienteProfile } from '@/hooks/cliente';
import { useNavigateBack } from '@/navigation/useNavigateBack';
import { colors, radius } from '@/theme/tokens';

const PERFIL_FALLBACK = '/(cliente)/(tabs)/perfil' as const;

export default function PerfilSoporteScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const goBack = useNavigateBack(PERFIL_FALLBACK);
  const { signOut, user, deactivateAccount } = useMobileAuthSession();
  const [isDeactivating, setIsDeactivating] = useState(false);
  const profileQuery = useClienteProfile();
  const credentials = useClienteCredentials();
  const profile = profileQuery.profile;
  const legalResources = getLegalResources().filter(
    (resource) => resource.key !== 'accountDeletion'
  );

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

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      edges={['left', 'right', 'bottom']}
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefreshing || credentials.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() =>
            void Promise.all([profileQuery.refetch(), credentials.refetch()])
          }
        />
      }
    >
      <ScreenHeader
        sticky
        showBack
        onBack={goBack}
        title="Cuenta y soporte"
        description="Actividad, ayuda legal y opciones de cuenta."
      />

      <Stack gap="lg" style={{ marginTop: 12 }}>
        <AsyncSection
          isLoading={credentials.isInitialLoading}
          skeleton={
            <Stack gap="lg">
              <CredentialCardSkeleton />
              <SkeletonBox height={200} borderRadius={radius.xl} />
            </Stack>
          }
        >
          <AccountSupportCard
            userKey={user?.uid ?? profile?.email ?? ''}
            totalPoints={credentials.totalPoints}
            credentialsCount={credentials.credentials.length}
            resources={legalResources}
            isDeactivating={isDeactivating}
            onPressActivity={() => router.push('/(cliente)/(tabs)/credenciales')}
            onPressHistory={() => router.push('/(cliente)/historial-canjes')}
            onPressResource={openLegalResource}
            onPressDarDeBaja={confirmDarDeBaja}
          />
        </AsyncSection>
      </Stack>
    </Screen>
  );
}
