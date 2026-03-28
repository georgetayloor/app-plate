import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Platform } from "react-native";
import Purchases, { LOG_LEVEL, CustomerInfo } from "react-native-purchases";

const API_KEY_IOS = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? "";
const API_KEY_ANDROID = process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? "";

// TODO: Replace with your entitlement identifier
// Set up at: https://app.revenuecat.com → your app → Entitlements
export const ENTITLEMENT_ID = "pro";

type PurchaseContextType = {
  isPro: boolean;
  customerInfo: CustomerInfo | null;
  loading: boolean;
};

const PurchaseContext = createContext<PurchaseContextType>({
  isPro: false,
  customerInfo: null,
  loading: true,
});

export function PurchaseProvider({ children }: { children: ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function init() {
      Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

      const apiKey = Platform.OS === "ios" ? API_KEY_IOS : API_KEY_ANDROID;
      Purchases.configure({ apiKey });

      try {
        const info = await Purchases.getCustomerInfo();
        updateProStatus(info);
      } catch {
        // First launch or no connection
      } finally {
        setLoading(false);
      }
    }

    init();

    Purchases.addCustomerInfoUpdateListener((info) => {
      updateProStatus(info);
    });
  }, []);

  function updateProStatus(info: CustomerInfo) {
    setCustomerInfo(info);
    setIsPro(typeof info.entitlements.active[ENTITLEMENT_ID] !== "undefined");
  }

  return (
    <PurchaseContext.Provider value={{ isPro, customerInfo, loading }}>
      {children}
    </PurchaseContext.Provider>
  );
}

export function usePurchases() {
  return useContext(PurchaseContext);
}
