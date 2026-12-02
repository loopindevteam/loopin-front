import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';
import { Button } from './Button';
import { Inline } from './Inline';

type ListPaginationProps = {
  page: number;
  totalPages: number;
  totalItems: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  /** Oculta el control si hay 1 página o menos. Default true. */
  hideWhenSinglePage?: boolean;
};

export function ListPagination({
  page,
  totalPages,
  totalItems,
  canPrev,
  canNext,
  onPrev,
  onNext,
  hideWhenSinglePage = true,
}: ListPaginationProps) {
  if (hideWhenSinglePage && totalPages <= 1) return null;

  return (
    <View style={styles.root}>
      <AppText muted variant="caption">
        {totalItems} · pág. {page}/{totalPages}
      </AppText>
      <Inline gap="sm">
        <Button disabled={!canPrev} icon="chevron-back" onPress={onPrev} size="sm" variant="secondary">
          Ant.
        </Button>
        <Button disabled={!canNext} icon="chevron-forward" onPress={onNext} size="sm" variant="secondary">
          Sig.
        </Button>
      </Inline>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
});
