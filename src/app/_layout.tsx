import { Stack } from "expo-router";
import { PurchaseProvider } from "@/hooks/usePurchases";

export default function RootLayout() {
  return (
    <PurchaseProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen
          name="paywall"
          options={{ presentation: "modal" }}
        />
        <Stack.Screen
          name="settings"
          options={{ presentation: "modal" }}
        />
      </Stack>
    </PurchaseProvider>
  );
}
