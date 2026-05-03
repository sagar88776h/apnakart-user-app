import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import type { Product } from "@/constants/data";

type Props = {
  product: Product;
};

export function ProductCard({ product }: Props) {
  const colors = useColors();
  const router = useRouter();
  const { cartQty, addToCart, decreaseFromCart, language } = useApp();
  const qty = cartQty(product.id);
  const discount = Math.max(0, Math.round(((product.mrp - product.price) / product.mrp) * 100));

  const handleAdd = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    addToCart(product.id);
  };

  const handleRemove = () => {
    if (Platform.OS !== "web") Haptics.selectionAsync().catch(() => {});
    decreaseFromCart(product.id);
  };

  const name = language === "bn" && product.nameBn ? product.nameBn : product.name;

  return (
    <Pressable
      onPress={() => router.push(`/product/${product.id}`)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.95 : 1,
        },
      ]}
    >
      <View style={[styles.thumb, { backgroundColor: product.bg }]}>
        {discount > 0 ? (
          <View style={[styles.discountTag, { backgroundColor: colors.secondary }]}>
            <Text style={styles.discountText}>{discount}% OFF</Text>
          </View>
        ) : null}
        <Text style={styles.emoji}>{product.emoji}</Text>
        <View style={[styles.etaPill, { backgroundColor: "rgba(0,0,0,0.78)" }]}>
          <Feather name="clock" size={10} color="#FFFFFF" />
          <Text style={styles.etaText}>{product.eta} min</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={[styles.brand, { color: colors.mutedForeground }]} numberOfLines={1}>
          {product.brand}
        </Text>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={2}>
          {name}
        </Text>
        <Text style={[styles.unit, { color: colors.mutedForeground }]}>{product.unit}</Text>

        <View style={styles.bottomRow}>
          <View style={{ flex: 1 }}>
            <View style={styles.priceRow}>
              <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
              {product.mrp > product.price ? (
                <Text style={[styles.mrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
              ) : null}
            </View>
          </View>
          {qty === 0 ? (
            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [
                styles.addBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.primary,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={[styles.addBtnText, { color: colors.primary }]}>ADD</Text>
            </Pressable>
          ) : (
            <View
              style={[
                styles.qtyBox,
                { backgroundColor: colors.primary },
              ]}
            >
              <Pressable hitSlop={8} onPress={handleRemove} style={styles.qtyBtn}>
                <Feather name="minus" size={14} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.qtyText}>{qty}</Text>
              <Pressable hitSlop={8} onPress={handleAdd} style={styles.qtyBtn}>
                <Feather name="plus" size={14} color="#FFFFFF" />
              </Pressable>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  thumb: {
    height: 120,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  emoji: {
    fontSize: 56,
  },
  discountTag: {
    position: "absolute",
    top: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  etaPill: {
    position: "absolute",
    bottom: 8,
    left: 8,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  etaText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 10,
    color: "#FFFFFF",
  },
  body: {
    padding: 10,
    gap: 2,
  },
  brand: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  name: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
    lineHeight: 17,
    minHeight: 34,
  },
  unit: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    gap: 8,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 6,
  },
  price: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  mrp: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textDecorationLine: "line-through",
  },
  addBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    minWidth: 64,
    alignItems: "center",
  },
  addBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 0.5,
  },
  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 8,
    minWidth: 80,
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingVertical: 6,
  },
  qtyBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  qtyText: {
    fontFamily: "Inter_700Bold",
    color: "#FFFFFF",
    fontSize: 13,
    minWidth: 16,
    textAlign: "center",
  },
});
