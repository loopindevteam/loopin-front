// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-03, C-10, D-03, D-10).
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import { productoCreateFormSchema, PRODUCTO_TIPO_FISICO } from '@loopin/api-contracts';
import { AppIcon, AppText, Button, Screen, ScreenHeader, Stack, TextField } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { HomeProductCard, PRODUCT_CARD_WIDTH } from '@/features/home/HomeCards';
import { useCreateProducto } from '@/hooks/encargado/useProductos';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';
import { colors, radius, spacing } from '@/theme/tokens';
import { resolvePlanLimitMutationMessage } from '@/utils/planLimitError';

export default function NuevoProductoScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const createProducto = useCreateProducto();
  const [nombre, setNombre] = useState('');
  const [puntos, setPuntos] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [tyc, setTyc] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const previewProduct = useMemo((): ProductListItemViewModel => {
    const pts = Number(puntos);
    return {
      id: 'preview',
      name: nombre.trim() || 'Nombre del producto',
      points: Number.isFinite(pts) && pts > 0 ? pts : 0,
      available: Number(cantidad) || 0,
      imageUrl: photoUri,
      category: null,
      type: null,
      terms: tyc.trim() || null,
      negocioId: 0,
      sucursalId: 0,
      branchName: null,
    };
  }, [nombre, puntos, cantidad, tyc, photoUri]);

  async function pickPhoto() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      allowsEditing: true,
      aspect: [3, 4],
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function handleSubmit() {
    setError(null);

    const parsed = productoCreateFormSchema.safeParse({
      pro_nom: nombre,
      pro_puntos_canje: puntos,
      pro_cantidad_disp: cantidad,
      pro_tyc: tyc,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Revisá los datos ingresados.');
      return;
    }

    if (!photoUri) {
      setError('Agregá una foto del producto.');
      return;
    }

    const formData = new FormData();
    formData.append('pro_nom', parsed.data.pro_nom);
    formData.append('pro_puntos_canje', String(parsed.data.pro_puntos_canje));
    formData.append('pro_cantidad_disp', String(parsed.data.pro_cantidad_disp));
    formData.append('pro_tip_id', String(PRODUCTO_TIPO_FISICO));
    formData.append('cat_tip_id', '1');
    formData.append('pro_activo', 'true');
    if (parsed.data.pro_tyc) formData.append('pro_tyc', parsed.data.pro_tyc);
    formData.append('foto', { uri: photoUri, name: 'foto.jpg', type: 'image/jpeg' } as never);

    try {
      await createProducto.mutateAsync(formData);
      router.back();
    } catch (mutationError) {
      const planMessage = resolvePlanLimitMutationMessage(mutationError, 'producto');
      if (planMessage) {
        setError(planMessage);
        return;
      }
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos crear el producto.', variant: 'error' });
    }
  }

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Nuevo producto" onBack={() => router.back()} />
      <Stack gap="md">
        <AppText muted variant="caption">
          Vista previa (misma card que ve el cliente)
        </AppText>
        <Pressable accessibilityRole="button" onPress={pickPhoto} style={styles.previewWrap}>
          <HomeProductCard
            credential={null}
            isOffline={false}
            product={previewProduct}
            showBranchBadge={false}
            width={PRODUCT_CARD_WIDTH}
          />
          <View style={styles.photoHint}>
            <AppIcon color={colors.surface} name="camera-outline" size={14} />
            <AppText style={styles.photoHintText} variant="caption">
              {photoUri ? 'Cambiar foto' : 'Agregar foto'}
            </AppText>
          </View>
        </Pressable>

        <TextField
          label="Nombre"
          onChangeText={setNombre}
          placeholder="Ej. Hamburguesa Smoke"
          value={nombre}
        />
        <TextField
          keyboardType="numeric"
          label="Puntos de canje"
          onChangeText={setPuntos}
          placeholder="100"
          value={puntos}
        />
        <TextField
          keyboardType="numeric"
          label="Cantidad disponible"
          onChangeText={setCantidad}
          placeholder="20"
          value={cantidad}
        />
        <TextField
          label="Términos y condiciones (opcional)"
          multiline
          onChangeText={setTyc}
          placeholder="Válido en local, no acumulable…"
          value={tyc}
        />
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="checkmark-circle" loading={createProducto.isPending} onPress={handleSubmit}>
          Crear producto
        </Button>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  previewWrap: {
    alignSelf: 'center',
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
  photoHint: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  photoHintText: {
    color: colors.surface,
    fontWeight: '600',
  },
});
