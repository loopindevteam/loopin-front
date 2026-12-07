import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, Button } from '@/components/ui';
import { useBusinessStatus } from '@/hooks/encargado/useBusinessStatus';
import { useRequestBusinessPublication } from '@/hooks/encargado/useRequestBusinessPublication';
import { colors, radius, spacing } from '@/theme/tokens';

const COPY = {
  not_published: {
    title: 'Comercio no publicado',
    message: 'Tu negocio no aparece en listados públicos hasta que lo envíes a revisión.',
    cta: 'Enviar a revisión',
  },
  rejected: {
    title: 'Comercio rechazado',
    message: 'Revisá los datos del negocio y volvé a enviarlo a moderación.',
    cta: 'Enviar a revisión',
  },
  under_review: {
    title: 'Comercio en revisión',
    message: 'Estamos evaluando tu negocio. Te avisamos cuando esté publicado.',
    cta: null,
  },
} as const;

export function CommercePublicationBanner() {
  const { sucursal, publicationState } = useBusinessStatus();
  const requestPublication = useRequestBusinessPublication();

  if (
    publicationState !== 'not_published' &&
    publicationState !== 'rejected' &&
    publicationState !== 'under_review'
  ) {
    return null;
  }

  const copy = COPY[publicationState];
  const tone =
    publicationState === 'rejected'
      ? styles.rejected
      : publicationState === 'under_review'
        ? styles.review
        : styles.warning;

  async function handleRequestPublication() {
    const businessName = sucursal?.suc_nom?.trim() || 'Solicitud de publicación del comercio';
    await requestPublication.mutateAsync(businessName);
  }

  return (
    <View style={[styles.root, tone]}>
      <View style={styles.header}>
        <AppIcon
          color={publicationState === 'under_review' ? colors.warning : colors.primary}
          name={
            publicationState === 'under_review'
              ? 'time-outline'
              : publicationState === 'rejected'
                ? 'alert-circle-outline'
                : 'storefront-outline'
          }
          size={18}
        />
        <AppText style={styles.title} variant="bodyMedium">
          {copy.title}
        </AppText>
      </View>
      <AppText muted style={styles.message} variant="caption">
        {copy.message}
      </AppText>
      {copy.cta ? (
        <Button
          loading={requestPublication.isPending}
          onPress={() => void handleRequestPublication()}
          size="sm"
          variant="secondary"
        >
          {copy.cta}
        </Button>
      ) : (
        <Pressable accessibilityRole="button" disabled style={styles.disabledCta}>
          <AppText muted variant="caption">
            Solicitud en curso
          </AppText>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.sm,
    padding: spacing.md,
  },
  warning: {
    backgroundColor: '#FFF8E8',
    borderColor: '#F5D78E',
  },
  review: {
    backgroundColor: '#F3F0FF',
    borderColor: '#D9D2F0',
  },
  rejected: {
    backgroundColor: '#FFF1F1',
    borderColor: '#FFB4B4',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    flex: 1,
    fontWeight: '600',
  },
  message: {
    lineHeight: 18,
  },
  disabledCta: {
    opacity: 0.8,
  },
});
