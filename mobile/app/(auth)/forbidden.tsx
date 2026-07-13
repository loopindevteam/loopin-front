import { Redirect } from 'expo-router';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';

export default function ForbiddenScreen() {
  const { status, errorMessage, signOut, refreshSession } = useMobileAuthSession();

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/home" />;
  }

  if (status === 'signed_out') {
    return <Redirect href="/(auth)/login" />;
  }

  if (status === 'checking' || status === 'validating') {
    return (
      <Screen>
        <LoadingState message="Validando acceso..." />
      </Screen>
    );
  }

  return (
    <Screen>
      <ErrorState
        title="Acceso no disponible"
        message={
          errorMessage ??
          'Esta app inicial es solo para usuarios cliente. Si tu cuenta es de negocio, usá el panel web.'
        }
        actionLabel="Cerrar sesión"
        onAction={signOut}
      />
      <ErrorState
        title="¿Ya cambió tu acceso?"
        message="Podés revalidar la sesión contra la API."
        actionLabel="Reintentar"
        onAction={refreshSession}
      />
    </Screen>
  );
}
