import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { spacing } from '@/theme/tokens';

type Gap = keyof typeof spacing;

type StackProps = PropsWithChildren<
  ViewProps & {
    gap?: Gap;
    align?: 'stretch' | 'flex-start' | 'center' | 'flex-end';
    justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between';
  }
>;

export function Stack({
  children,
  gap = 'md',
  align = 'stretch',
  justify = 'flex-start',
  style,
  ...props
}: StackProps) {
  return (
    <View
      {...props}
      style={[
        styles.root,
        { gap: spacing[gap], alignItems: align, justifyContent: justify },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: '100%',
  },
});
