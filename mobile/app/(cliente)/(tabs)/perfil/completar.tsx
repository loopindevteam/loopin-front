import { RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AsyncSection,
  Button,
  ProfileHeaderSkeleton,
  Screen,
  ScreenHeader,
  SectionEmptyCard,
  SkeletonBox,
  Stack,
} from '@/components/ui';
import { ProfileCompletion } from '@/features/profile/ProfileCompletion';
import { useClienteProfile } from '@/hooks/cliente';
import { useNavigateBack } from '@/navigation/useNavigateBack';
import { useNetworkStatus } from '@/network';
import { colors, radius } from '@/theme/tokens';

const PERFIL_FALLBACK = '/(cliente)/(tabs)/perfil' as const;

export default function PerfilCompletarScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const goBack = useNavigateBack(PERFIL_FALLBACK);
  const profileQuery = useClienteProfile();
  const profile = profileQuery.profile;
  const incomplete =
    profile?.completionItems.some((item) => !item.completed) ?? false;

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      edges={['left', 'right', 'bottom']}
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void profileQuery.refetch()}
        />
      }
    >
      <ScreenHeader
        sticky
        showBack
        onBack={goBack}
        title="Datos del perfil"
        description="Qué falta completar en tu cuenta."
      />

      <Stack gap="lg" style={{ marginTop: 12 }}>
        <AsyncSection
          isLoading={profileQuery.isInitialLoading}
          isEmpty={!profile && !profileQuery.errorMessage}
          errorMessage={
            profileQuery.errorMessage && !profile ? profileQuery.errorMessage : null
          }
          errorTitle="No pudimos cargar el estado del perfil"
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
            <Stack gap="md">
              <ProfileCompletion items={profile.completionItems} />
              {incomplete ? (
                <Button onPress={() => router.push('/(cliente)/(tabs)/perfil/datos')}>
                  Completar en datos personales
                </Button>
              ) : null}
            </Stack>
          ) : null}
        </AsyncSection>
      </Stack>
    </Screen>
  );
}
