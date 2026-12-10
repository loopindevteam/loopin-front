// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { ApiDomainError } from '@loopin/api-client';
import { createClienteApi } from '@/api/client';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { getFirebaseIdToken } from '@/auth/authService';
import { AuthLayout, AuthMessage } from '@/components/auth';
import { AppIcon, AppText, Button } from '@/components/ui';
import { colors, spacing } from '@/theme/tokens';

const ACCEPT_COPY =
  'Acepto los Términos y Condiciones y confirmo que he leído la Política de Privacidad';

export default function TerminosScreen() {
  const router = useRouter();
  const { status, showBrandLoader, refreshSession, signOut } = useMobileAuthSession();
  const api = useMemo(() => createClienteApi(() => getFirebaseIdToken()), []);

  const [version, setVersion] = useState<string | null>(null);
  const [termsUrl, setTermsUrl] = useState<string | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadEstado = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getTerminosEstado();
      setVersion(response.data.version_actual);
      setTermsUrl(response.data.url_documento);
      if (!response.data.requiere_aceptacion) {
        await refreshSession();
        router.replace('/(cliente)/(tabs)/home');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron cargar los términos.'
      );
    } finally {
      setLoading(false);
    }
  }, [api, refreshSession, router]);

  useEffect(() => {
    if (status === 'needs_tyc') {
      void loadEstado();
    }
  }, [status, loadEstado]);

  if (status === 'cliente') {
    if (showBrandLoader) return <View style={styles.blank} />;
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'signed_out') {
    return <Redirect href="/(auth)/login" />;
  }

  if (status === 'checking' || status === 'validating') {
    return <View style={styles.blank} />;
  }

  if (status !== 'needs_tyc') {
    return <Redirect href="/(auth)/login" />;
  }

  async function openUrl(url: string | null, fallbackMessage: string) {
    if (!url) {
      setError(fallbackMessage);
      return;
    }
    try {
      await Linking.openURL(url);
    } catch {
      setError('No pudimos abrir el documento. Intentá de nuevo.');
    }
  }

  async function handleAccept() {
    if (!accepted || !version) {
      setError(
        'Debés aceptar los Términos y Condiciones y la Política de Privacidad para continuar.'
      );
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await api.aceptarTerminos({ tyc_version: version });
      await refreshSession();
      router.replace('/(cliente)/(tabs)/home');
    } catch (err) {
      if (err instanceof ApiDomainError && err.code === 'TYC_VERSION_OUTDATED') {
        setAccepted(false);
        await loadEstado();
        setError('Los términos se actualizaron. Revisá la nueva versión y volvé a aceptar.');
      } else {
        setError(
          err instanceof Error ? err.message : 'No se pudo registrar la aceptación.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Actualizamos nuestros términos"
      subtitle="Para seguir usando Loopin, revisá y aceptá los documentos vigentes."
    >
      {loading ? (
        <ActivityIndicator color={colors.brand} />
      ) : (
        <>
          {version ? (
            <AppText muted style={styles.version}>
              Versión {version}
            </AppText>
          ) : null}

          <Pressable
            accessibilityRole="button"
            onPress={() =>
              void openUrl(termsUrl, 'Los términos no están disponibles temporalmente.')
            }
            style={styles.linkRow}
          >
            <AppIcon color={colors.brand} name="document-text-outline" size={18} />
            <AppText style={styles.linkText}>
              Ver Términos y Política de Privacidad
              {version ? ` (v${version})` : ''}
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: accepted }}
            onPress={() => setAccepted((value) => !value)}
            style={styles.checkboxRow}
          >
            <View style={[styles.checkbox, accepted && styles.checkboxChecked]}>
              {accepted ? (
                <AppIcon color={colors.surface} name="checkmark" size={14} />
              ) : null}
            </View>
            <AppText style={styles.checkboxLabel}>{ACCEPT_COPY}</AppText>
          </Pressable>

          {error ? <AuthMessage>{error}</AuthMessage> : null}

          <Button loading={submitting} onPress={() => void handleAccept()}>
            Aceptar y continuar
          </Button>
          <Button
            variant="secondary"
            onPress={() => {
              void signOut().then(() => router.replace('/(auth)/login'));
            }}
          >
            Cerrar sesión
          </Button>
        </>
      )}
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  blank: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  version: {
    marginBottom: spacing.sm,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  linkText: {
    color: colors.brand,
    fontWeight: '600',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginVertical: spacing.md,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: colors.brand,
    borderColor: colors.brand,
  },
  checkboxLabel: {
    flex: 1,
    lineHeight: 20,
  },
});
