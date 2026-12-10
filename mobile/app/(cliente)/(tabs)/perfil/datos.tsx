// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09, C-10).
import { useState } from 'react';
import { RefreshControl, View } from 'react-native';
import {
  AsyncSection,
  ProfileHeaderSkeleton,
  Screen,
  ScreenHeader,
  SectionEmptyCard,
  SkeletonBox,
  Stack,
} from '@/components/ui';
import { ProfileDataCard } from '@/features/profile/ProfileEditCard';
import {
  useClienteProfile,
  useProfileLookups,
  useUpdateClienteProfile,
} from '@/hooks/cliente';
import { useNavigateBack } from '@/navigation/useNavigateBack';
import { useNetworkStatus } from '@/network';
import { colors, radius } from '@/theme/tokens';

const PERFIL_FALLBACK = '/(cliente)/(tabs)/perfil' as const;

export default function PerfilDatosScreen() {
  const network = useNetworkStatus();
  const goBack = useNavigateBack(PERFIL_FALLBACK);
  const [isEditing, setIsEditing] = useState(false);
  const profileQuery = useClienteProfile();
  const lookupsQuery = useProfileLookups();
  const updateProfile = useUpdateClienteProfile();
  const profile = profileQuery.profile;

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      edges={['left', 'right', 'bottom']}
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefreshing || lookupsQuery.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() =>
            void Promise.all([profileQuery.refetch(), lookupsQuery.refetch()])
          }
        />
      }
    >
      <ScreenHeader
        sticky
        showBack
        onBack={goBack}
        title="Datos personales"
        description="Nombre, contacto y ubicación de tu cuenta."
      />

      <Stack gap="lg" style={{ marginTop: 12 }}>
        <AsyncSection
          isLoading={profileQuery.isInitialLoading}
          isEmpty={!profile && !profileQuery.errorMessage}
          errorMessage={
            profileQuery.errorMessage && !profile ? profileQuery.errorMessage : null
          }
          errorTitle="No pudimos cargar tus datos"
          errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
          onErrorAction={
            network.isOffline ? undefined : async () => { await profileQuery.refetch(); }
          }
          skeleton={
            <Stack gap="lg">
              <ProfileHeaderSkeleton />
              <SkeletonBox height={220} borderRadius={radius.xl} />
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
            <View collapsable={false}>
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
                onEdit={() => setIsEditing(true)}
                onCancel={() => setIsEditing(false)}
                onSubmit={async (request) => {
                  await updateProfile.mutateAsync(request);
                  await profileQuery.refetch();
                  setIsEditing(false);
                }}
              />
            </View>
          ) : null}
        </AsyncSection>
      </Stack>
    </Screen>
  );
}
