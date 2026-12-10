// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { Pressable, StyleSheet, View } from 'react-native';
import {
  sanitizeNx1Digits,
  sanitizePercentDigits,
  type BenefitFormState,
  type BenefitKind,
  type BundlePreset,
  type PercentPreset,
} from '@loopin/api-contracts';
import { AppIcon, AppText, Inline, Stack, TextField } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

const PERCENT_PRESETS = [10, 20, 30, 50] as const;
const BUNDLE_PRESETS = ['2x1', '3x2'] as const;

type CuponBenefitSectionProps = {
  state: Pick<
    BenefitFormState,
    'benefitKind' | 'percentChoice' | 'percentOtherStr' | 'bundleChoice' | 'bundleNx1Str'
  >;
  benefitError?: string | null;
  onBenefitKindChange: (kind: BenefitKind) => void;
  onPercentChoiceChange: (choice: PercentPreset) => void;
  onPercentOtherStrChange: (value: string) => void;
  onBundleChoiceChange: (choice: BundlePreset) => void;
  onBundleNx1StrChange: (value: string) => void;
  onBenefitErrorClear: () => void;
};

export function CuponBenefitSection({
  state,
  benefitError,
  onBenefitKindChange,
  onPercentChoiceChange,
  onPercentOtherStrChange,
  onBundleChoiceChange,
  onBundleNx1StrChange,
  onBenefitErrorClear,
}: CuponBenefitSectionProps) {
  return (
    <Stack gap="md">
      <Stack gap="xs">
        <AppText muted variant="caption">
          Tipo de beneficio
        </AppText>
        <Inline gap="sm">
          <KindButton
            icon="pricetag-outline"
            label="Descuento %"
            selected={state.benefitKind === 'percent'}
            onPress={() => {
              onBenefitKindChange('percent');
              onBenefitErrorClear();
            }}
          />
          <KindButton
            icon="gift-outline"
            label="Por cantidad"
            selected={state.benefitKind === 'bundle'}
            onPress={() => {
              onBenefitKindChange('bundle');
              onBenefitErrorClear();
            }}
          />
        </Inline>
      </Stack>

      {state.benefitKind === 'percent' ? (
        <Stack gap="xs">
          <AppText muted variant="caption">
            Porcentaje de descuento
          </AppText>
          <View style={styles.tileGrid5}>
            {PERCENT_PRESETS.map((preset) => (
              <BenefitTile
                key={preset}
                label={`${preset}%`}
                selected={state.percentChoice === String(preset)}
                onPress={() => {
                  onPercentChoiceChange(String(preset) as PercentPreset);
                  onBenefitErrorClear();
                }}
              />
            ))}
            <BenefitTile
              label="Otro"
              selected={state.percentChoice === 'other'}
              onPress={() => {
                onPercentChoiceChange('other');
                onBenefitErrorClear();
              }}
            />
          </View>
          {state.percentChoice === 'other' ? (
            <TextField
              keyboardType="numeric"
              label="Porcentaje (5–100)"
              leftAccessory={<AppIcon color={colors.textMuted} name="pricetag-outline" size={16} />}
              onChangeText={(value) => {
                onPercentOtherStrChange(sanitizePercentDigits(value));
                onBenefitErrorClear();
              }}
              placeholder="15"
              value={state.percentOtherStr}
            />
          ) : null}
        </Stack>
      ) : (
        <Stack gap="xs">
          <AppText muted variant="caption">
            Promoción por cantidad
          </AppText>
          <View style={styles.tileGrid3}>
            {BUNDLE_PRESETS.map((preset) => (
              <BenefitTile
                key={preset}
                label={preset}
                selected={state.bundleChoice === preset}
                onPress={() => {
                  onBundleChoiceChange(preset);
                  onBenefitErrorClear();
                }}
              />
            ))}
            <BenefitTile
              label="Otro N×1"
              selected={state.bundleChoice === 'other'}
              onPress={() => {
                onBundleChoiceChange('other');
                onBenefitErrorClear();
              }}
            />
          </View>
          {state.bundleChoice === 'other' ? (
            <Inline align="flex-end" gap="sm">
              <View style={styles.nx1Input}>
                <TextField
                  keyboardType="numeric"
                  label="N en N×1 (2 a 5)"
                  onChangeText={(value) => {
                    onBundleNx1StrChange(sanitizeNx1Digits(value));
                    onBenefitErrorClear();
                  }}
                  placeholder="4"
                  value={state.bundleNx1Str}
                />
              </View>
              <AppText muted style={styles.nx1Suffix} variant="caption">
                ×1
              </AppText>
            </Inline>
          ) : null}
        </Stack>
      )}

      {benefitError ? <AppText style={{ color: colors.danger }}>{benefitError}</AppText> : null}
    </Stack>
  );
}

function KindButton({
  icon,
  label,
  selected,
  onPress,
}: {
  icon: 'pricetag-outline' | 'gift-outline';
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.kindButton, selected ? styles.kindButtonSelected : null]}
    >
      <AppIcon color={selected ? colors.primary : colors.textMuted} name={icon} size={16} />
      <AppText style={selected ? styles.kindLabelSelected : styles.kindLabel} variant="captionMedium">
        {label}
      </AppText>
    </Pressable>
  );
}

function BenefitTile({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.tile, selected ? styles.tileSelected : null]}
    >
      <AppText
        style={selected ? styles.tileLabelSelected : styles.tileLabel}
        variant="captionMedium"
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kindButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  kindButtonSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  kindLabel: {
    color: colors.textMuted,
  },
  kindLabelSelected: {
    color: colors.primary,
  },
  tileGrid5: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tileGrid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tile: {
    minWidth: '18%',
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  tileSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  tileLabel: {
    color: colors.textMuted,
  },
  tileLabelSelected: {
    color: colors.primary,
  },
  nx1Input: {
    flex: 1,
    minWidth: 0,
  },
  nx1Suffix: {
    marginBottom: spacing.sm,
  },
});
