import { Redirect, useRouter } from 'expo-router';
import { mapAuthIssue, type AuthRecoveryAction } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  AppText,
  Button,
  Card,
  ErrorState,
  LoadingState,
  Screen,
  ScreenHeader,
  Stack,
} from '@/components/ui';

export default function ForbiddenScreen() {
  const router = useRouter();
  const { status, errorMessage, signOut, refreshSession } = useMobileAuthSession();
  const issue = mapAuthIssue(errorMessage);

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
    <Screen scroll>
      <Stack gap="lg">
        <ScreenHeader
          eyebrow="Acceso"
          title={issue.title}
          description="Te guiamos según el estado real de Firebase y FastAPI."
        />

        <ErrorState title={issue.title} message={issue.message} />

        <Card>
          <Stack gap="md">
            <AppText muted>
              Firebase autentica la cuenta. FastAPI decide si esa cuenta tiene perfil cliente habilitado.
            </AppText>
            <Button onPress={() => void runAuthAction(issue.primaryAction, { refreshSession, signOut, router })}>
              {labelForAction(issue.primaryAction)}
            </Button>
            {issue.secondaryAction ? (
              <Button
                variant="secondary"
                onPress={() => void runAuthAction(issue.secondaryAction!, { refreshSession, signOut, router })}
              >
                {labelForAction(issue.secondaryAction)}
              </Button>
            ) : null}
            <Button variant="secondary" onPress={() => void signOut()}>
              Cerrar sesión
            </Button>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}

type ActionContext = {
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
  router: ReturnType<typeof useRouter>;
};

async function runAuthAction(action: AuthRecoveryAction, context: ActionContext) {
  if (action === 'retry' || action === 'verify_email') {
    await context.refreshSession();
    return;
  }

  if (action === 'register') {
    await context.signOut();
    context.router.replace('/(auth)/register');
    return;
  }

  await context.signOut();
  context.router.replace('/(auth)/login');
}

function labelForAction(action: AuthRecoveryAction) {
  switch (action) {
    case 'retry':
    case 'verify_email':
      return 'Revalidar acceso';
    case 'register':
      return 'Completar registro cliente';
    case 'business_web':
      return 'Volver a login';
    case 'login':
      return 'Ir a login';
    default:
      return 'Continuar';
  }
}
