import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import type { Lang } from "@/constants/strings";

const STORAGE_KEY = "apnakart:state:v2";

export type Address = {
  id: string;
  label: "Home" | "Work" | "Other";
  flat: string;
  area: string;
  landmark?: string;
  lat?: number;
  lng?: number;
};

export type CartItem = {
  productId: string;
  qty: number;
};

export type OrderStatus = 0 | 1 | 2 | 3;

export type Order = {
  id: string;
  createdAt: number;
  items: { productId: string; qty: number; price: number; name: string; emoji: string }[];
  itemTotal: number;
  deliveryFee: number;
  handlingFee: number;
  discount: number;
  total: number;
  payment: "UPI" | "COD";
  address: Address;
  status: OrderStatus;
  etaMins: number;
  vendorName: string;
  riderName: string;
  riderPhone: string;
};

export type Coupon = {
  code: string;
  type: "flat" | "percent";
  value: number;
  minOrder: number;
  description: string;
};

export const COUPONS: Coupon[] = [
  { code: "APNA50", type: "flat", value: 50, minOrder: 199, description: "Flat ₹50 off above ₹199" },
  { code: "NEW20", type: "percent", value: 20, minOrder: 149, description: "20% off above ₹149 (max ₹100)" },
];

type PersistedState = {
  language: Lang;
  addresses: Address[];
  selectedAddressId: string | null;
  cart: CartItem[];
  orders: Order[];
  recentSearches: string[];
  buyAgain: string[];
  appliedCoupon: string | null;
  onboarded: boolean;
};

const DEFAULT_STATE: PersistedState = {
  language: "en",
  addresses: [],
  selectedAddressId: null,
  cart: [],
  orders: [],
  recentSearches: [],
  buyAgain: [],
  appliedCoupon: null,
  onboarded: false,
};

type AppContextValue = PersistedState & {
  hydrated: boolean;
  setLanguage: (lang: Lang) => void;
  completeOnboarding: () => void;
  addAddress: (a: Omit<Address, "id">) => Address;
  selectAddress: (id: string) => void;
  addToCart: (productId: string) => void;
  decreaseFromCart: (productId: string) => void;
  removeFromCart: (productId: string) => void;
  cartCount: number;
  cartQty: (productId: string) => number;
  clearCart: () => void;
  pushRecentSearch: (term: string) => void;
  applyCoupon: (code: string | null) => void;
  placeOrder: (input: {
    items: Order["items"];
    itemTotal: number;
    deliveryFee: number;
    handlingFee: number;
    discount: number;
    total: number;
    payment: "UPI" | "COD";
    address: Address;
    etaMins: number;
    vendorName: string;
  }) => Order;
  advanceOrderStatus: (orderId: string) => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          setState({ ...DEFAULT_STATE, ...parsed });
        }
      } catch {
        // ignore
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  const setLanguage = useCallback((lang: Lang) => {
    setState((s) => ({ ...s, language: lang }));
  }, []);

  const completeOnboarding = useCallback(() => {
    setState((s) => ({ ...s, onboarded: true }));
  }, []);

  const addAddress = useCallback((a: Omit<Address, "id">) => {
    const newAddr: Address = {
      ...a,
      id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
    };
    setState((s) => ({
      ...s,
      addresses: [...s.addresses, newAddr],
      selectedAddressId: newAddr.id,
    }));
    return newAddr;
  }, []);

  const selectAddress = useCallback((id: string) => {
    setState((s) => ({ ...s, selectedAddressId: id }));
  }, []);

  const addToCart = useCallback((productId: string) => {
    setState((s) => {
      const existing = s.cart.find((c) => c.productId === productId);
      if (existing) {
        return { ...s, cart: s.cart.map((c) => c.productId === productId ? { ...c, qty: c.qty + 1 } : c) };
      }
      return { ...s, cart: [...s.cart, { productId, qty: 1 }] };
    });
  }, []);

  const decreaseFromCart = useCallback((productId: string) => {
    setState((s) => {
      const existing = s.cart.find((c) => c.productId === productId);
      if (!existing) return s;
      if (existing.qty <= 1) return { ...s, cart: s.cart.filter((c) => c.productId !== productId) };
      return { ...s, cart: s.cart.map((c) => c.productId === productId ? { ...c, qty: c.qty - 1 } : c) };
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((c) => c.productId !== productId) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((s) => ({ ...s, cart: [], appliedCoupon: null }));
  }, []);

  const pushRecentSearch = useCallback((term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    setState((s) => ({
      ...s,
      recentSearches: [trimmed, ...s.recentSearches.filter((q) => q !== trimmed)].slice(0, 8),
    }));
  }, []);

  const applyCoupon = useCallback((code: string | null) => {
    setState((s) => ({ ...s, appliedCoupon: code }));
  }, []);

  const placeOrder = useCallback<AppContextValue["placeOrder"]>((input) => {
    const order: Order = {
      id: "AK" + Date.now().toString().slice(-8),
      createdAt: Date.now(),
      ...input,
      status: 0,
      riderName: "Rohan K.",
      riderPhone: "+91 90000 00000",
    };
    setState((s) => {
      const productIds = input.items.map((i) => i.productId);
      const buyAgain = [...productIds, ...s.buyAgain.filter((id) => !productIds.includes(id))].slice(0, 12);
      return { ...s, orders: [order, ...s.orders], cart: [], appliedCoupon: null, buyAgain };
    });
    return order;
  }, []);

  const advanceOrderStatus = useCallback((orderId: string) => {
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) =>
        o.id === orderId ? { ...o, status: Math.min(3, o.status + 1) as OrderStatus } : o
      ),
    }));
  }, []);

  const cartCount = useMemo(() => state.cart.reduce((sum, c) => sum + c.qty, 0), [state.cart]);

  const cartQty = useCallback(
    (productId: string) => state.cart.find((c) => c.productId === productId)?.qty ?? 0,
    [state.cart]
  );

  const value: AppContextValue = {
    ...state,
    hydrated,
    setLanguage,
    completeOnboarding,
    addAddress,
    selectAddress,
    addToCart,
    decreaseFromCart,
    removeFromCart,
    cartCount,
    cartQty,
    clearCart,
    pushRecentSearch,
    applyCoupon,
    placeOrder,
    advanceOrderStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function useT() {
  const { language } = useApp();
  return language;
}
