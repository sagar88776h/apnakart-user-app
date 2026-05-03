import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty } from "@/components/Empty";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { computeLines, computeTotals, maxEta } from "@/utils/cart";
import { inr } from "@/utils/format";

export default function CartScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { cart, addToCart, decreaseFromCart, removeFromCart, appliedCoupon, language } = useApp();

  const lines = useMemo(() => computeLines(cart), [cart]);
  const totals = useMemo(() => computeTotals(lines, appliedCoupon), [lines, appliedCoupon]);
  const eta = useMemo(() => maxEta(lines), [lines]);

  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

  if (lines.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: topPad + 16 }}>
        <View style={styles.headerBar}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {language === "bn" ? "কার্ট" : "Cart"}
          </Text>
        </View>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Empty
            icon="shopping-cart"
            title={language === "bn" ? "কার্ট খালি" : "Your cart is empty"}
            subtitle={language === "bn" ? "স্থানীয় দোকান থেকে কিনুন" : "Add fresh picks from your local stores"}
            action={
              <PrimaryButton
                label={language === "bn" ? "কেনাকাটা শুরু করুন" : "Start shopping"}
                onPress={() => router.push("/(tabs)/")}
              />
            }
          />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {language === "bn" ? "কার্ট" : "Cart"}
        </Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          {lines.length} item{lines.length === 1 ? "" : "s"} • Arriving in {eta} mins
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: 200 + (Platform.OS === "web" ? 84 : 64),
        }}
        showsVerticalScrollIndicator={false}
      >
        {totals.totalSavings > 0 ? (
          <View style={[styles.savingsBanner, { backgroundColor: "#E8F7EE" }]}>
            <Feather name="tag" size={14} color="#16A34A" />
            <Text style={[styles.savingsText, { color: "#16A34A" }]}>
              You save {inr(totals.totalSavings)} on this order
            </Text>
          </View>
        ) : null}

        <View style={[styles.itemsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {lines.map((line, idx) => (
            <View
              key={line.product.id}
              style={[
                styles.itemRow,
                idx < lines.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
              ]}
            >
              <View style={[styles.itemThumb, { backgroundColor: line.product.bg }]}>
                <Text style={{ fontSize: 28 }}>{line.product.emoji}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={[styles.itemName, { color: colors.foreground }]} numberOfLines={2}>
                  {line.product.name}
                </Text>
                <Text style={[styles.itemUnit, { color: colors.mutedForeground }]}>
                  {line.product.unit}
                </Text>
                <Text style={[styles.itemPrice, { color: colors.foreground }]}>
                  ₹{line.product.price}
                  {line.product.mrp > line.product.price ? (
                    <Text style={[styles.itemMrp, { color: colors.mutedForeground }]}>
                      {"  "}₹{line.product.mrp}
                    </Text>
                  ) : null}
                </Text>
              </View>
              <View style={styles.itemActions}>
                <View
                  style={[
                    styles.qtyBox,
                    { backgroundColor: colors.primary },
                  ]}
                >
                  <Pressable
                    hitSlop={8}
                    onPress={() => decreaseFromCart(line.product.id)}
                    style={styles.qtyBtn}
                  >
                    <Feather name="minus" size={14} color="#FFFFFF" />
                  </Pressable>
                  <Text style={styles.qtyText}>{line.qty}</Text>
                  <Pressable
                    hitSlop={8}
                    onPress={() => addToCart(line.product.id)}
                    style={styles.qtyBtn}
                  >
                    <Feather name="plus" size={14} color="#FFFFFF" />
                  </Pressable>
                </View>
                <Pressable hitSlop={8} onPress={() => removeFromCart(line.product.id)}>
                  <Text style={[styles.removeText, { color: colors.mutedForeground }]}>Remove</Text>
                </Pressable>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => router.push("/checkout")}
          style={({ pressed }) => [
            styles.couponRow,
            { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.92 : 1 },
          ]}
        >
          <View style={[styles.couponIcon, { backgroundColor: colors.accent }]}>
            <Feather name="tag" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.couponTitle, { color: colors.foreground }]}>
              {appliedCoupon ? `Coupon "${appliedCoupon}" applied` : "Apply a coupon"}
            </Text>
            <Text style={[styles.couponSub, { color: colors.mutedForeground }]}>
              Try APNA50 or NEW20 to save more
            </Text>
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>

        <View style={[styles.billCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.billTitle, { color: colors.foreground }]}>Bill details</Text>
          <BillRow label={language === "bn" ? "মোট আইটেম" : "Item total"} value={inr(totals.itemTotal)} />
          <BillRow
            label={language === "bn" ? "ডেলিভারি ফি" : "Delivery fee"}
            value={totals.deliveryFee === 0 ? "FREE" : inr(totals.deliveryFee)}
            valueColor={totals.deliveryFee === 0 ? "#16A34A" : undefined}
            note={totals.deliveryFee > 0 ? `Free above ₹199` : undefined}
          />
          <BillRow label={language === "bn" ? "হ্যান্ডলিং ফি" : "Handling fee"} value={inr(totals.handlingFee)} />
          {totals.discount > 0 ? (
            <BillRow
              label={`Coupon (${totals.couponInfo?.code})`}
              value={`- ${inr(totals.discount)}`}
              valueColor="#16A34A"
            />
          ) : null}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.billRow}>
            <Text style={[styles.billTotalLabel, { color: colors.foreground }]}>
              {language === "bn" ? "পরিশোধ" : "To pay"}
            </Text>
            <Text style={[styles.billTotalValue, { color: colors.foreground }]}>{inr(totals.total)}</Text>
          </View>
        </View>

        <View style={[styles.cancelNote, { backgroundColor: colors.muted }]}>
          <Feather name="info" size={14} color={colors.mutedForeground} />
          <Text style={[styles.cancelNoteText, { color: colors.mutedForeground }]}>
            Orders can't be cancelled once packed at the store
          </Text>
        </View>
      </ScrollView>

      <View
        style={[
          styles.footer,
          {
            paddingBottom: insets.bottom + (Platform.OS === "web" ? 84 + 12 : 64 + 12),
            backgroundColor: colors.background,
            borderTopColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.push("/checkout")}
          style={({ pressed }) => [
            styles.checkoutBar,
            { backgroundColor: colors.primary, opacity: pressed ? 0.93 : 1 },
          ]}
        >
          <View>
            <Text style={styles.checkoutPay}>{inr(totals.total)}</Text>
            <Text style={styles.checkoutSub}>TOTAL</Text>
          </View>
          <View style={styles.checkoutCta}>
            <Text style={styles.checkoutCtaText}>
              {language === "bn" ? "এগিয়ে যান" : "Proceed to pay"}
            </Text>
            <Feather name="arrow-right" size={18} color="#FFFFFF" />
          </View>
        </Pressable>
      </View>
    </View>
  );
}

function BillRow({
  label,
  value,
  valueColor,
  note,
}: {
  label: string;
  value: string;
  valueColor?: string;
  note?: string;
}) {
  const colors = useColors();
  return (
    <View style={styles.billRow}>
      <View>
        <Text style={[styles.billLabel, { color: colors.foreground }]}>{label}</Text>
        {note ? (
          <Text style={[styles.billNote, { color: colors.mutedForeground }]}>{note}</Text>
        ) : null}
      </View>
      <Text
        style={[
          styles.billValue,
          { color: valueColor ?? colors.foreground },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerBar: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.4,
  },
  headerSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  savingsBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  savingsText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  itemsCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  itemRow: {
    flexDirection: "row",
    padding: 12,
    alignItems: "center",
  },
  itemThumb: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  itemName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
  },
  itemUnit: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  itemPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginTop: 4,
  },
  itemMrp: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    textDecorationLine: "line-through",
  },
  itemActions: {
    alignItems: "flex-end",
    gap: 6,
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
  removeText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  couponRow: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  couponIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  couponTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  couponSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  billCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  billTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginBottom: 10,
  },
  billRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  billLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
  },
  billNote: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 1,
  },
  billValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  divider: {
    height: 1,
    marginVertical: 8,
  },
  billTotalLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 15,
  },
  billTotalValue: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  cancelNote: {
    marginHorizontal: 16,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderRadius: 12,
  },
  cancelNoteText: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    flex: 1,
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
  checkoutBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  checkoutPay: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.3,
  },
  checkoutSub: {
    color: "rgba(255,255,255,0.85)",
    fontFamily: "Inter_500Medium",
    fontSize: 10,
    letterSpacing: 0.6,
  },
  checkoutCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkoutCtaText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
});
