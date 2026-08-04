import { SpikeProbe } from "@joapozzo/ui-client";

// Página temporal, solo para el spike de la Fase 1 (react-native-web +
// Turbopack). Se borra una vez validado — no es una ruta real de la app.
export default function SpikeRnwPage() {
  return (
    <div style={{ padding: 40 }}>
      <SpikeProbe />
    </div>
  );
}
