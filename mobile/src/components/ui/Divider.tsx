import { StyleSheet, View } from 'react-native';
import { colors } from '@/theme/tokens';

export function Divider() {
  return <View style={styles.root} />;
}

const styles = StyleSheet.create({
  root: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
    backgroundColor: colors.border,
  },
});
