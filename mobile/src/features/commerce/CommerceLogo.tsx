import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { EntityAvatar } from '@/components/ui/EntityAvatar';
import { normalizeImageUrl } from '@/utils/imageUrl';
import { colors, radius } from '@/theme/tokens';

type CommerceLogoProps = {
  imageUrl?: string | null;
  name: string;
  initials?: string;
  /** Square side length in px. */
  size?: number;
  selected?: boolean;
  /** @deprecated Ignorado: el fallback usa fondo blanco + iniciales violetas. */
  fallbackColor?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * Logo de comercio unificado (hero, explorar, credencial, top bar encargado).
 * Foto válida o iniciales vía `EntityAvatar` — siempre cuadrado redondeado.
 */
export function CommerceLogo({
  imageUrl,
  name,
  initials,
  size = 56,
  selected = false,
  fallbackColor: _fallbackColor,
  style,
}: CommerceLogoProps) {
  const logoUrl = normalizeImageUrl(imageUrl);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [logoUrl]);

  const showImage = Boolean(logoUrl) && !imageError;
  const borderWidth = 3;
  const inset = showImage ? 4 : 0;
  const innerSize = size - borderWidth * 2 - inset * 2;

  return (
    <View
      accessibilityLabel={`Logo de ${name}`}
      style={[
        styles.frame,
        {
          width: size,
          height: size,
          borderWidth,
          backgroundColor: showImage ? colors.surface : 'transparent',
          borderColor: selected ? '#FFCF5C' : 'transparent',
          padding: inset,
        },
        style,
      ]}
    >
      {showImage ? (
        <Image
          accessibilityLabel={`Imagen de ${name}`}
          contentFit="contain"
          onError={() => setImageError(true)}
          source={{ uri: logoUrl! }}
          style={{ width: innerSize, height: innerSize }}
          transition={140}
        />
      ) : (
        <EntityAvatar
          name={name}
          initials={initials}
          shape="rounded"
          size={innerSize}
          label={`Logo de ${name}`}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    alignItems: 'center',
    borderRadius: radius.md,
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
