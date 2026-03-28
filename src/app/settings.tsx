import { StyleSheet, Text, View, TouchableOpacity, Alert } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import Purchases from "react-native-purchases";
import { usePurchases } from "@/hooks/usePurchases";

export default function SettingsScreen() {
  const { isPro } = usePurchases();

  async function restorePurchases() {
    try {
      await Purchases.restorePurchases();
      Alert.alert("Done", "Purchases restored successfully.");
    } catch {
      Alert.alert("Error", "Could not restore purchases. Try again later.");
    }
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 50 }} />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <Text style={styles.statusText}>
          Status: {isPro ? "Pro" : "Free"}
        </Text>

        {!isPro && (
          <TouchableOpacity
            style={styles.button}
            onPress={() => router.push("/paywall")}
          >
            <Text style={styles.buttonText}>Upgrade to Pro</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={restorePurchases}
        >
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
            Restore Purchases
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  backText: {
    color: "#ff3264",
    fontSize: 16,
    fontWeight: "600",
  },
  title: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  section: {
    gap: 16,
  },
  sectionTitle: {
    color: "#888",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  statusText: {
    color: "#fff",
    fontSize: 16,
  },
  button: {
    backgroundColor: "#ff3264",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  buttonSecondary: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#444",
  },
  buttonTextSecondary: {
    color: "#aaa",
  },
});
