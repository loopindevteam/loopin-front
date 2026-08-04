import { View, Text, StyleSheet } from "react-native";

// Componente trivial solo para el spike de la Fase 1: probar que
// react-native-web renderiza de verdad dentro de este Next.js con
// Turbopack antes de portar componentes reales (Button, etc.). Se borra
// una vez validado el spike.
export function SpikeProbe() {
  return (
    <View style={styles.box}>
      <Text style={styles.text}>react-native-web funciona en Turbopack</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#7b61ff",
  },
  text: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
