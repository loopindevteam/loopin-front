import { Redirect, useRouter } from 'expo-router';
import { mapAuthIssue, type AuthRecoveryAction } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { REACTIVATE_HREF } from '@/auth/routes';
import { AuthLayout, AuthLink, AuthMessage } from '@/components/auth';
import {
  Button,
  LoadingState,
  Screen,
} from '@/components/ui';

export default function ForbiddenScreen() {
  const router = useRouter();
  const { status, errorMessage, signOut, refreshSession } = useMobileAuthSession();
  const issue = mapAuthIssue(errorMessage);

  if (status === 'cliente') {
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'inactive') {
    return <Redirect href={REACTIVATE_HREF} />;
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
    <AuthLayout
      title={issue.title}
      subtitle="Revisá el estado de tu cuenta para continuar."
      footer={<AuthLink label="Cerrar sesión" onPress={() => void signOut()} />}
    >
            <AuthMessage>{issue.message}</AuthMessage>
            <Button onPress={() => void runAuthAction(issue.primaryAction, { refreshSession, signOut, router })}>
              {labelForAction(issue.primaryAction)}
            </Button>
            {issue.secondaryAction ? (
              <AuthLink
                label={labelForAction(issue.secondaryAction)}
                onPress={() => void runAuthAction(issue.secondaryAction!, { refreshSession, signOut, router })}
              />
            ) : null}
    </AuthLayout>
  );
}

type ActionContext = {
  refreshSession: () => Promise<void>;
  signOut: () => Promise<void>;
  router: ReturnType<typeof useRouter>;
};

async function runAuthAction(action: AuthRecoveryAction, context: ActionContext) {
  if (action === 'retry') {
    await context.refreshSession();
    return;
  }

  if (action === 'verify_email') {
    context.router.replace('/(auth)/register?resume=verify');
    return;
  }

  if (action === 'register') {
    context.router.replace('/(auth)/register?resume=profile');
    return;
  }

  if (action === 'reactivate') {
    context.router.replace(REACTIVATE_HREF);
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
      return 'Completar registro';
    case 'reactivate':
      return 'Reactivar cuenta';
    case 'business_web':
      return 'Volver a login';
    case 'login':
      return 'Ir a login';
    default:
      return 'Continuar';
  }
}
