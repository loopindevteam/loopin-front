// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-07, C-10, D-04, D-10).
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ApiDomainError } from '@loopin/api-client';
import { AppIcon, AppText, Button, Screen, ScreenHeader, Stack, TextField } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { HomeProductCard, PRODUCT_CARD_WIDTH } from '@/features/home/HomeCards';
import {
  useProductos,
  useUpdateProductoData,
  useUpdateProducto,
  useDeleteProducto,
} from '@/hooks/encargado/useProductos';
import { colors, radius, spacing } from '@/theme/tokens';
import { normalizeImageUrl } from '@/utils/imageUrl';
import { useEncargadoTabBarInset } from '@/navigation/EncargadoTabBarInset';

export default function EditarProductoScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const tabBarInset = useEncargadoTabBarInset();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useProductos();
  const updateProductoData = useUpdateProductoData();
  const updateProducto = useUpdateProducto();
  const deleteProducto = useDeleteProducto();

  const producto = data?.productos.find((item) => String(item.pro_id) === id);

  const [nombre, setNombre] = useState('');
  const [puntos, setPuntos] = useState('');
  const [cantidad, setCantidad] = useState('');
  const [activo, setActivo] = useState(true);
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!producto) return;
    setNombre(producto.pro_nom);
    setPuntos(String(producto.pro_puntos_canje));
    setCantidad(String(producto.pro_cantidad_disp));
    setActivo(producto.pro_activo !== 0);
    setPhotoUri(null);
  }, [producto]);

  const previewImageUrl = photoUri ?? normalizeImageUrl(producto?.pro_url_foto) ?? null;

  const previewProduct = useMemo((): ProductListItemViewModel => {
    const pts = Number(puntos);
    return {
      id: String(producto?.pro_id ?? 'preview'),
      name: nombre.trim() || 'Nombre del producto',
      points: Number.isFinite(pts) && pts > 0 ? pts : 0,
      available: Number(cantidad) || 0,
      imageUrl: previewImageUrl,
      category: null,
      type: null,
      terms: producto?.pro_tyc?.trim() || null,
      negocioId: producto?.neg_id ?? 0,
      sucursalId: producto?.suc_id ?? 0,
      branchName: null,
    };
  }, [producto, nombre, puntos, cantidad, previewImageUrl]);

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
    if (!producto) return;
    setError(null);

    const payload = {
      pro_nom: nombre,
      pro_puntos_canje: Number(puntos),
      pro_cantidad_disp: Number(cantidad),
      cat_tip_id: producto.cat_tip_id ?? 1,
      pro_activo: activo,
      pro_tyc: (producto.pro_tyc as string | undefined) ?? '',
    };

    try {
      if (photoUri) {
        const formData = new FormData();
        formData.append('pro_nom', payload.pro_nom);
        formData.append('pro_puntos_canje', String(payload.pro_puntos_canje));
        formData.append('pro_cantidad_disp', String(payload.pro_cantidad_disp));
        formData.append('cat_tip_id', String(payload.cat_tip_id));
        formData.append('pro_activo', String(payload.pro_activo));
        formData.append('pro_tyc', payload.pro_tyc);
        formData.append('foto', { uri: photoUri, name: 'foto.jpg', type: 'image/jpeg' } as never);
        await updateProducto.mutateAsync({ id: producto.pro_id, formData });
      } else {
        await updateProductoData.mutateAsync({ id: producto.pro_id, data: payload });
      }
      router.back();
    } catch (mutationError) {
      if (mutationError instanceof ApiDomainError) {
        setError(mutationError.message);
        return;
      }
      overlay.toast({ message: 'No pudimos actualizar el producto.', variant: 'error' });
    }
  }

  function handleDelete() {
    if (!producto) return;
    overlay.confirm({
      title: 'Eliminar producto',
      message: '¿Confirmás que querés eliminar este producto?',
      confirmLabel: 'Eliminar',
      variant: 'danger',
      onConfirm: async () => {
        await deleteProducto.mutateAsync(producto.pro_id);
        router.back();
      },
    });
  }

  if (!producto) {
    return (
      <Screen edges={['left', 'right']} tabBarInset={tabBarInset}>
        <ScreenHeader showBack title="Producto" onBack={() => router.back()} />
        <AppText muted>No encontramos este producto.</AppText>
      </Screen>
    );
  }

  const saving = updateProducto.isPending || updateProductoData.isPending;

  return (
    <Screen scroll edges={['left', 'right']} tabBarInset={tabBarInset}>
      <ScreenHeader showBack title="Editar producto" onBack={() => router.back()} />
      <Stack gap="md">
        <AppText muted variant="caption">
          Vista previa — tocá para cambiar la foto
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
              {photoUri ? 'Foto nueva' : 'Cambiar foto'}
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
        <Button
          icon={activo ? 'pause-circle-outline' : 'play-circle-outline'}
          onPress={() => setActivo((prev) => !prev)}
          variant="secondary"
        >
          {activo ? 'Marcar como inactivo' : 'Marcar como activo'}
        </Button>
        {error ? <AppText style={{ color: colors.danger }}>{error}</AppText> : null}
        <Button icon="save-outline" loading={saving} onPress={handleSubmit}>
          Guardar cambios
        </Button>
        <Button icon="trash-outline" loading={deleteProducto.isPending} onPress={handleDelete} variant="danger">
          Eliminar producto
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
