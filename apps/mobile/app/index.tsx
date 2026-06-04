import { swapuPlaceholder } from "@swapu/shared";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";

export default function IndexScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.locale}>{swapuPlaceholder.locale}</Text>
      <Text style={styles.title}>SwapU</Text>
      <Text style={styles.subtitle}>台灣大學生二手交易與校園資源交換平台 scaffold。</Text>
      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: "#020617",
    flex: 1,
    justifyContent: "center",
    padding: 24
  },
  locale: {
    color: "#7dd3fc",
    letterSpacing: 4,
    textTransform: "uppercase"
  },
  subtitle: {
    color: "#cbd5e1",
    marginTop: 16,
    textAlign: "center"
  },
  title: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "700",
    marginTop: 16
  }
});
