import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import { usePurchases } from "@/hooks/usePurchases";

export default function HomeScreen() {
  const { isPro } = usePurchases();

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <TouchableOpacity
        style={styles.settingsButton}
        onPress={() => router.push("/settings")}
      >
        <Text style={styles.settingsIcon}>⚙</Text>
      </TouchableOpacity>

      <Text style={styles.emoji}>🚀</Text>
      <Text style={styles.title}>AppPlate</Text>
      <Text style={styles.subtitle}>Your app starts here</Text>

      {isPro ? (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Pro</Text>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.upgradeButton}
          onPress={() => router.push("/paywall")}
          activeOpacity={0.7}
        >
          <Text style={styles.upgradeButtonText}>Upgrade to Pro</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  emoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: "#aaa",
    marginBottom: 32,
  },
  upgradeButton: {
    backgroundColor: "#ff3264",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  upgradeButtonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  badge: {
    backgroundColor: "rgba(255, 50, 100, 0.15)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  badgeText: {
    color: "#ff3264",
    fontSize: 14,
    fontWeight: "600",
  },
  settingsButton: {
    position: "absolute",
    top: 56,
    right: 20,
    zIndex: 10,
  },
  settingsIcon: {
    fontSize: 24,
    color: "#666",
  },
});
