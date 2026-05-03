import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PRODUCTS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  bottomOffset?: number;
};

export function StickyCartBar({ bottomOffset = 0 }: Props) {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, cartCount } = useApp();

  const itemTotal = useMemo(() => {
    return cart.reduce((sum, c) => {
      const p = PRODUCTS.find((x) => x.id === c.productId);
      if (!p) return sum;
      return sum + p.price * c.qty;
    }, 0);
  }, [cart]);

  if (cartCount === 0) return null;

  const webExtra = Platform.OS === "web" ? 34 : 0;

  return (
    <View
      style={[
        styles.wrap,
        {
          bottom: bottomOffset + insets.bottom + webExtra,
        },
      ]}
      pointerEvents="box-none"
    >
      <Pressable
        onPress={() => router.push("/(tabs)/cart")}
        style={({ pressed }) => [
          styles.bar,
          {
            backgroundColor: colors.primary,
            opacity: pressed ? 0.92 : 1,
          },
        ]}
      >
        <View style={styles.left}>
          <View style={[styles.badge, { backgroundColor: "rgba(255,255,255,0.22)" }]}>
            <Text style={styles.badgeText}>{cartCount}</Text>
          </View>
          <View>
            <Text style={styles.barTitle}>{cartCount} item{cartCount === 1 ? "" : "s"} added</Text>
            <Text style={styles.barSub}>₹{itemTotal} • Free delivery on ₹199+</Text>
          </View>
        </View>
        <View style={styles.right}>
          <Text style={styles.viewCart}>View cart</Text>
          <Feather name="arrow-right" size={16} color="#FFFFFF" />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    left: 12,
    right: 12,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  left: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    fontSize: 14,
  },
  barTitle: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  barSub: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  viewCart: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
});
