import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme/tokens';
import { AppIcon } from './AppIcon';

type OsmMapPreviewProps = {
  lat: number | null | undefined;
  lng: number | null | undefined;
  height?: number;
  zoom?: number;
};

export function OsmMapPreview({ lat, lng, height = 160, zoom = 15 }: OsmMapPreviewProps) {
  if (lat == null || lng == null) {
    return (
      <View style={[styles.placeholder, { height }]}>
        <AppIcon color={colors.textMuted} name="location-outline" size={28} />
      </View>
    );
  }

  const uri = `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=600x${height}&markers=${lat},${lng},red-pushpin`;

  return (
    <View style={[styles.root, { height }]}>
      <Image contentFit="cover" source={{ uri }} style={StyleSheet.absoluteFill} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
});
