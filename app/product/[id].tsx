import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PRODUCTS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function ProductScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { addToCart, decreaseFromCart, cartQty, language } = useApp();

  const product = PRODUCTS.find((p) => p.id === id);

  if (!product) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 16 }}>
        <Text style={{ textAlign: "center", color: colors.foreground }}>Product not found</Text>
      </View>
    );
  }

  const qty = cartQty(product.id);
  const discount = Math.max(0, Math.round(((product.mrp - product.price) / product.mrp) * 100));
  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.hero,
            {
              backgroundColor: product.bg,
              paddingTop: topPad + 12,
            },
          ]}
        >
          <View style={styles.heroBar}>
            <Pressable
              onPress={() => router.back()}
              style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.78)" }]}
              hitSlop={8}
            >
              <Feather name="arrow-left" size={20} color={colors.foreground} />
            </Pressable>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={() => router.push("/(tabs)/search")}
                style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.78)" }]}
                hitSlop={8}
              >
                <Feather name="search" size={20} color={colors.foreground} />
              </Pressable>
              <Pressable
                onPress={() => router.push("/(tabs)/cart")}
                style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.78)" }]}
                hitSlop={8}
              >
                <Feather name="shopping-cart" size={20} color={colors.foreground} />
              </Pressable>
            </View>
          </View>
          <View style={styles.heroImageBox}>
            <Text style={{ fontSize: 140 }}>{product.emoji}</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View style={styles.etaPill}>
            <Feather name="clock" size={11} color="#FFFFFF" />
            <Text style={styles.etaPillText}>{product.eta} mins delivery</Text>
          </View>

          <Text style={[styles.brand, { color: colors.mutedForeground }]}>{product.brand}</Text>
          <Text style={[styles.name, { color: colors.foreground }]}>
            {language === "bn" ? product.nameBn : product.name}
          </Text>
          <Text style={[styles.unit, { color: colors.mutedForeground }]}>{product.unit}</Text>

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: colors.foreground }]}>₹{product.price}</Text>
            {product.mrp > product.price ? (
              <>
                <Text style={[styles.mrp, { color: colors.mutedForeground }]}>₹{product.mrp}</Text>
                <View style={[styles.discountTag, { backgroundColor: "#16A34A" }]}>
                  <Text style={styles.discountText}>{discount}% OFF</Text>
                </View>
              </>
            ) : null}
          </View>

          <View
            style={[
              styles.vendorCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={[styles.vendorIcon, { backgroundColor: colors.accent }]}>
              <Feather name="map-pin" size={16} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.vendorName, { color: colors.foreground }]}>{product.vendorName}</Text>
              <Text style={[styles.vendorMeta, { color: colors.mutedForeground }]}>
                Local store • {product.eta} min delivery
              </Text>
            </View>
            <View style={[styles.verified, { backgroundColor: "#E8F7EE" }]}>
              <Feather name="check" size={12} color="#16A34A" />
              <Text style={[styles.verifiedText, { color: "#16A34A" }]}>Trusted</Text>
            </View>
          </View>

          <View style={[styles.section, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Highlights</Text>
            <View style={styles.highlightGrid}>
              <Highlight icon="zap" label="Lightning fast" sub={`${product.eta} min`} />
              <Highlight icon="award" label="Always fresh" sub="Quality checked" />
              <Highlight icon="shopping-bag" label="Local store" sub={product.vendorName} />
              <Highlight icon="rotate-ccw" label="Easy returns" sub="If anything's off" />
            </View>
          </View>

          <View style={[styles.section, { borderTopColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Why ApnaKart</Text>
            <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>
              Sourced from {product.vendorName}, {product.eta} minutes from your doorstep. We
              partner with the best local stores to bring you fresh, fairly-priced essentials —
              fast.
            </Text>
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + 14,
            backgroundColor: colors.background,
            borderTopColor: colors.border,
          },
        ]}
      >
        {qty === 0 ? (
          <Pressable
            onPress={() => addToCart(product.id)}
            style={({ pressed }) => [
              styles.addBig,
              { backgroundColor: colors.primary, opacity: pressed ? 0.92 : 1 },
            ]}
          >
            <Feather name="shopping-cart" size={18} color="#FFFFFF" />
            <Text style={styles.addBigText}>Add to cart • ₹{product.price}</Text>
          </Pressable>
        ) : (
          <View style={styles.qtyFooterRow}>
            <View style={[styles.qtyBox, { backgroundColor: colors.primary }]}>
              <Pressable hitSlop={10} onPress={() => decreaseFromCart(product.id)} style={styles.qtyBtn}>
                <Feather name="minus" size={18} color="#FFFFFF" />
              </Pressable>
              <Text style={styles.qtyText}>{qty}</Text>
              <Pressable hitSlop={10} onPress={() => addToCart(product.id)} style={styles.qtyBtn}>
                <Feather name="plus" size={18} color="#FFFFFF" />
              </Pressable>
            </View>
            <Pressable
              onPress={() => router.push("/(tabs)/cart")}
              style={({ pressed }) => [
                styles.viewCartBtn,
                { backgroundColor: colors.foreground, opacity: pressed ? 0.92 : 1 },
              ]}
            >
              <Text style={styles.viewCartText}>Go to cart</Text>
              <Feather name="arrow-right" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

function Highlight({
  icon,
  label,
  sub,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sub: string;
}) {
  const colors = useColors();
  return (
    <View
      style={[
        styles.highlight,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.highlightIcon, { backgroundColor: colors.accent }]}>
        <Feather name={icon} size={16} color={colors.primary} />
      </View>
      <View>
        <Text style={[styles.highlightLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.highlightSub, { color: colors.mutedForeground }]}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  heroBar: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  heroImageBox: {
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 18,
  },
  etaPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.78)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 12,
  },
  etaPillText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 11,
  },
  brand: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  name: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.4,
    marginTop: 4,
  },
  unit: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 6,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
  },
  price: {
    fontFamily: "Inter_700Bold",
    fontSize: 24,
    letterSpacing: -0.4,
  },
  mrp: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
    textDecorationLine: "line-through",
  },
  discountTag: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 6,
  },
  discountText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.4,
  },
  vendorCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 18,
  },
  vendorIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  vendorName: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  vendorMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  verified: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  verifiedText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 0.3,
  },
  section: {
    marginTop: 22,
    paddingTop: 18,
    borderTopWidth: 1,
  },
  sectionTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    marginBottom: 12,
  },
  highlightGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  highlight: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  highlightIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  highlightLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  highlightSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    marginTop: 1,
  },
  bodyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 20,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  addBig: {
    height: 54,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  addBigText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  qtyFooterRow: {
    flexDirection: "row",
    gap: 12,
    height: 54,
  },
  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 14,
  },
  qtyBtn: {
    paddingHorizontal: 6,
  },
  qtyText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    minWidth: 18,
    textAlign: "center",
  },
  viewCartBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
  },
  viewCartText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
});
