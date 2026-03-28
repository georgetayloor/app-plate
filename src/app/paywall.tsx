import { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { router } from "expo-router";
import Purchases, { PurchasesPackage } from "react-native-purchases";
import { ENTITLEMENT_ID } from "@/hooks/usePurchases";

export default function PaywallScreen() {
  const [pkg, setPkg] = useState<PurchasesPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const offerings = await Purchases.getOfferings();
        // TODO: Change this to match your package type (monthly, annual, lifetime, etc.)
        // Available types: lifetime, annual, sixMonth, threeMonth, twoMonth, monthly, weekly
        if (offerings.current?.lifetime) {
          setPkg(offerings.current.lifetime);
        } else if (
          offerings.current?.availablePackages &&
          offerings.current.availablePackages.length > 0
        ) {
          setPkg(offerings.current.availablePackages[0]);
        }
      } catch {
        // Offerings not available
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handlePurchase() {
    if (!pkg) return;
    setPurchasing(true);
    try {
      const { customerInfo } = await Purchases.purchasePackage(pkg);
      if (
        typeof customerInfo.entitlements.active[ENTITLEMENT_ID] !== "undefined"
      ) {
        router.back();
      }
    } catch (e: any) {
      if (!e.userCancelled) {
        Alert.alert("Error", "Purchase failed. Please try again.");
      }
    } finally {
      setPurchasing(false);
    }
  }

  async function handleRestore() {
    setPurchasing(true);
    try {
      const info = await Purchases.restorePurchases();
      if (
        typeof info.entitlements.active[ENTITLEMENT_ID] !== "undefined"
      ) {
        router.back();
      } else {
        Alert.alert("No purchases found", "Nothing to restore.");
      }
    } catch {
      Alert.alert("Error", "Could not restore purchases.");
    } finally {
      setPurchasing(false);
    }
  }

  const price = pkg?.product.priceString ?? "...";

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => router.back()}
      >
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.emoji}>⭐</Text>
        {/* TODO: Change the title, subtitle, and features to match your app */}
        <Text style={styles.title}>Upgrade to Pro</Text>
        <Text style={styles.subtitle}>Unlock all features</Text>

        <View style={styles.features}>
          <Text style={styles.feature}>✓  Feature one</Text>
          <Text style={styles.feature}>✓  Feature two</Text>
          <Text style={styles.feature}>✓  Feature three</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#ff3264" style={{ marginTop: 32 }} />
        ) : (
          <>
            <TouchableOpacity
              style={styles.buyButton}
              onPress={handlePurchase}
              disabled={purchasing || !pkg}
              activeOpacity={0.8}
            >
              {purchasing ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buyButtonText}>
                  Get Pro — {price}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
              disabled={purchasing}
            >
              <Text style={styles.restoreText}>Restore Purchase</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  closeButton: {
    position: "absolute",
    top: 56,
    right: 20,
    zIndex: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    color: "#aaa",
    fontSize: 16,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  emoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#aaa",
    marginBottom: 32,
  },
  features: {
    alignSelf: "stretch",
    gap: 12,
    marginBottom: 32,
  },
  feature: {
    color: "#ccc",
    fontSize: 16,
  },
  buyButton: {
    backgroundColor: "#ff3264",
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 14,
    alignSelf: "stretch",
    alignItems: "center",
    marginBottom: 16,
  },
  buyButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  restoreButton: {
    paddingVertical: 12,
  },
  restoreText: {
    color: "#666",
    fontSize: 14,
  },
});
