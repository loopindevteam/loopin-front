import { StyleSheet } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Stack } from '@/components/ui/Stack';
import { useClosingSnapshot } from '@/hooks/useClosingSnapshot';
import { colors, spacing } from '@/theme/tokens';
import { ModalShell } from './ModalShell';

export type ConfirmVariant = 'default' | 'danger';

export type ConfirmModalProps = {
  visible: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmVariant;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
};

export function ConfirmModal({
  visible,
  onClose,
  title,
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'default',
  loading = false,
  onConfirm,
}: ConfirmModalProps) {
  const display = useClosingSnapshot(visible, {
    title,
    message,
    confirmLabel,
    cancelLabel,
    variant,
  });
  const isDanger = display.variant === 'danger';

  return (
    <ModalShell
      visible={visible}
      onClose={loading ? () => undefined : onClose}
      closeOnBackdrop={!loading}
      swipeToDismiss={!loading}
      placement="bottom"
    >
      <Stack gap="lg" style={styles.content}>
        <Stack gap="sm" style={styles.copy}>
          <AppIcon
            color={isDanger ? colors.danger : colors.primary}
            name={isDanger ? 'warning-outline' : 'help-circle-outline'}
            size={44}
          />
          <AppText variant="title" style={styles.title}>
            {display.title}
          </AppText>
          <AppText muted style={styles.message}>
            {display.message}
          </AppText>
        </Stack>

        <Stack gap="sm" style={styles.actions}>
          {/* Orden deliberado: la acción segura (Cancelar) va primero cuando
              variant es "danger" — DESIGN.md §10.10 exige que una
              confirmación destructiva priorice la acción segura, no la
              peligrosa, para quien navega con lector de pantalla o llega al
              modal sin haber leído el mensaje todavía. */}
          {isDanger ? (
            <>
              <Button variant="secondary" disabled={loading} onPress={onClose}>
                {display.cancelLabel}
              </Button>
              <Button variant="danger" loading={loading} onPress={() => void onConfirm()}>
                {display.confirmLabel}
              </Button>
            </>
          ) : (
            <>
              <Button variant="primary" loading={loading} onPress={() => void onConfirm()}>
                {display.confirmLabel}
              </Button>
              <Button variant="secondary" disabled={loading} onPress={onClose}>
                {display.cancelLabel}
              </Button>
            </>
          )}
        </Stack>
      </Stack>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  copy: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  actions: {
    width: '100%',
  },
});
