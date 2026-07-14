import { RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  ScreenHeader,
  Stack,
  AppText,
} from '@/components/ui';
import { ProfileAvatar } from '@/features/profile/ProfileAvatar';
import { ProfileCompletion } from '@/features/profile/ProfileCompletion';
import { ProfileEditCard } from '@/features/profile/ProfileEditCard';
import { ProfileInfoRow } from '@/features/profile/ProfileInfoRow';
import { useClienteProfile, useProfileLookups, useUpdateClienteProfile } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function PerfilScreen() {
  const router = useRouter();
  const { signOut, refreshSession } = useMobileAuthSession();
  const [isEditing, setIsEditing] = useState(false);
  const network = useNetworkStatus();
  const profileQuery = useClienteProfile();
  const lookupsQuery = useProfileLookups();
  const updateProfile = useUpdateClienteProfile();
  const profile = profileQuery.profile;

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
      refreshControl={
        <RefreshControl
          refreshing={profileQuery.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void profileQuery.refetch()}
        />
      }
    >
      <Stack gap="lg">
        <ScreenHeader
          eyebrow="Cuenta"
          title="Perfil"
          description="Datos de tu cuenta cliente validados contra la API."
        />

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
            message="Tu sesión está activa, pero la API no devolvió datos de perfil."
          />
        ) : null}

        {profile ? (
          <>
            <Card elevated>
              <Stack gap="md" align="center">
                <ProfileAvatar initials={profile.initials} />
                <Badge tone="success">Cliente validado</Badge>
                <Stack gap="xs" align="center">
                  <AppText variant="subtitle">{profile.displayName}</AppText>
                  <AppText muted>@{profile.username}</AppText>
                </Stack>
              </Stack>
            </Card>

            <Card>
              <Stack gap="md">
                <ProfileInfoRow label="Email" value={profile.email} />
                <Divider />
                <ProfileInfoRow label="Teléfono" value={profile.phone} />
                <Divider />
                <ProfileInfoRow label="DNI" value={profile.dni} />
                <Divider />
                <ProfileInfoRow label="Fecha de nacimiento" value={profile.birthDate} />
                <Divider />
                <ProfileInfoRow label="Localidad" value={profile.location} />
              </Stack>
            </Card>

            {isEditing ? (
              <ProfileEditCard
                profile={profile}
                provincias={lookupsQuery.provincias}
                localidades={lookupsQuery.localidades}
                isSaving={updateProfile.isPending}
                errorMessage={
                  updateProfile.error instanceof Error
                    ? updateProfile.error.message
                    : lookupsQuery.errorMessage
                }
                onCancel={() => setIsEditing(false)}
                onSubmit={async (request) => {
                  await updateProfile.mutateAsync(request);
                  await profileQuery.refetch();
                  setIsEditing(false);
                }}
              />
            ) : (
              <Card>
                <Stack gap="md">
                  <AppText muted>
                    Podés editar nombre, apellido, celular y ubicación. Esto actualiza FastAPI y refresca el perfil cacheado.
                  </AppText>
                  {lookupsQuery.errorMessage ? (
                    <AppText variant="caption" style={{ color: colors.danger }}>
                      {lookupsQuery.errorMessage}
                    </AppText>
                  ) : null}
                  <Button
                    variant="secondary"
                    disabled={network.isOffline || lookupsQuery.isLoading}
                    loading={lookupsQuery.isLoading}
                    onPress={() => setIsEditing(true)}
                  >
                    Editar perfil
                  </Button>
                  {network.isOffline ? (
                    <AppText variant="caption" muted>
                      Necesitás conexión para guardar cambios de perfil.
                    </AppText>
                  ) : null}
                </Stack>
              </Card>
            )}

            <ProfileCompletion items={profile.completionItems} />
          </>
        ) : null}

        <Card>
          <Stack gap="md">
            <AppText muted>
              La autorización final sigue estando en FastAPI. El guard mobile sólo
              ordena navegación, sesión y experiencia.
            </AppText>
            <Divider />
            <Button variant="secondary" onPress={() => void refreshSession()}>
              Revalidar sesión
            </Button>
            <Button variant="secondary" onPress={() => router.push('/(cliente)/historial-canjes')}>
              Ver historial de canjes
            </Button>
            <Button variant="danger" onPress={() => void signOut()}>
              Cerrar sesión
            </Button>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
