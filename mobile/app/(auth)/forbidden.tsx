// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-07).
import { Redirect, useRouter } from 'expo-router';
import { mapAuthIssue, type AuthRecoveryAction } from '@/auth/authErrors';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { REACTIVATE_HREF } from '@/auth/routes';
import { resolveRegisterRecoveryHref } from '@/features/register-encargado/postAuthNavigation';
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

  if (status === 'encargado') {
    return <Redirect href="/(encargado)/dashboard" />;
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
    const href = await resolveRegisterRecoveryHref('verify_email');
    context.router.replace(href as never);
    return;
  }

  if (action === 'register') {
    const href = await resolveRegisterRecoveryHref('register');
    context.router.replace(href as never);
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
      return 'Revalidar acceso';
    case 'verify_email':
      return 'Verificar email';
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
