import { FeaturePlaceholder } from '@/components/features/cliente/FeaturePlaceholder';
import { Screen } from '@/components/ui';

export default function ClienteHomeScreen() {
  return (
    <Screen scroll>
      <FeaturePlaceholder
        eyebrow="Cliente"
        title="Inicio"
        description="Punto de entrada para beneficios, actividad reciente y acciones rápidas del cliente."
        items={[
          'Preparado para hidratar queries críticas durante el splash.',
          'Espacio reservado para resumen de cupones, credenciales y novedades.',
          'Sin lógica visual final: sólo shell estable para integrar datos reales.',
        ]}
      />
    </Screen>
  );
}
