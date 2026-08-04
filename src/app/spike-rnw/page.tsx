"use client";

import { SpikeProbe, Button } from "@joapozzo/ui-client";

// Página temporal, solo para el spike de la Fase 1 (react-native-web +
// Turbopack). Se borra una vez validado — no es una ruta real de la app.
export default function SpikeRnwPage() {
  return (
    <div style={{ padding: 40, display: "flex", flexDirection: "column", gap: 16 }}>
      <SpikeProbe />
      <Button variant="primary" onPress={() => {}}>
        Primary
      </Button>
      <Button variant="secondary" onPress={() => {}}>
        Secondary
      </Button>
      <Button variant="danger" onPress={() => {}}>
        Danger
      </Button>
      <Button variant="primary" loading onPress={() => {}}>
        Cargando
      </Button>
    </div>
  );
}
