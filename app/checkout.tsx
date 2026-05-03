import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthGate } from "@/components/AuthGate";
import { Empty } from "@/components/Empty";
import { PrimaryButton } from "@/components/PrimaryButton";
import { COUPONS, useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { computeLines, computeTotals, maxEta } from "@/utils/cart";
import { inr } from "@/utils/format";

export default function CheckoutScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    user,
    cart,
    addresses,
    selectedAddressId,
    appliedCoupon,
    applyCoupon,
    placeOrder,
    advanceOrderStatus,
    language,
  } = useApp();

  const lines = useMemo(() => computeLines(cart), [cart]);
  const totals = useMemo(() => computeTotals(lines, appliedCoupon), [lines, appliedCoupon]);
  const eta = useMemo(() => maxEta(lines), [lines]);

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];

  const [payment, setPayment] = useState<"UPI" | "COD">("UPI");
  const [coupon, setCoupon] = useState("");
  const [couponError, setCouponError] = useState<string | null>(null);
  const [placing, setPlacing] = useState(false);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 16 }}>
        <AuthGate
          message={language === "bn" ? "চেকআউট করতে লগইন" : "Sign in to continue checkout"}
          redirectTo="/checkout"
        />
      </View>
    );
  }

  if (lines.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 16 }}>
        <Empty icon="shopping-cart" title="Cart is empty" subtitle="Add items first" />
      </View>
    );
  }

  const tryApplyCoupon = (code: string) => {
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) {
      setCouponError(null);
      applyCoupon(null);
      return;
    }
    const found = COUPONS.find((c) => c.code === trimmed);
    if (!found) {
      setCouponError("Invalid coupon code");
      applyCoupon(null);
      return;
    }
    if (totals.itemTotal < found.minOrder) {
      setCouponError(`Add ₹${found.minOrder - totals.itemTotal} more to use ${trimmed}`);
      applyCoupon(null);
      return;
    }
    setCouponError(null);
    applyCoupon(trimmed);
  };

  const handlePlace = async () => {
    if (!selectedAddress) {
      router.push("/address?returnTo=/checkout");
      return;
    }
    setPlacing(true);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    setTimeout(() => {
      const orderItems = lines.map((l) => ({
        productId: l.product.id,
        qty: l.qty,
        price: l.product.price,
        name: l.product.name,
        emoji: l.product.emoji,
      }));
      const vendorCounts = lines.reduce<Record<string, { count: number; name: string }>>((acc, l) => {
        acc[l.product.vendorId] = acc[l.product.vendorId] ?? { count: 0, name: l.product.vendorName };
        acc[l.product.vendorId].count += l.qty;
        return acc;
      }, {});
      const topVendor = Object.values(vendorCounts).sort((a, b) => b.count - a.count)[0];
      const order = placeOrder({
        items: orderItems,
        itemTotal: totals.itemTotal,
        deliveryFee: totals.deliveryFee,
        handlingFee: totals.handlingFee,
        discount: totals.discount,
        total: totals.total,
        payment,
        address: selectedAddress,
        etaMins: eta,
        vendorName: topVendor?.name ?? "Local store",
      });
      // Auto-advance status to simulate progression
      setTimeout(() => advanceOrderStatus(order.id), 4000);
      setTimeout(() => advanceOrderStatus(order.id), 9000);
      setPlacing(false);
      router.replace(`/tracking/${order.id}`);
    }, 700);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 12,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={8}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Checkout</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 140 }}
        showsVerticalScrollIndicator={false}
      >
        <SectionLabel>Deliver to</SectionLabel>
        <Pressable
          onPress={() => router.push("/address?returnTo=/checkout")}
          style={({ pressed }) => [
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: pressed ? 0.95 : 1,
            },
          ]}
        >
          {selectedAddress ? (
            <View style={styles.row}>
              <View style={[styles.addrIcon, { backgroundColor: colors.accent }]}>
                <Feather
                  name={
                    selectedAddress.label === "Work"
                      ? "briefcase"
                      : selectedAddress.label === "Home"
                      ? "home"
                      : "map-pin"
                  }
                  size={18}
                  color={colors.primary}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.addrLabel, { color: colors.foreground }]}>
                  {selectedAddress.label}
                </Text>
                <Text style={[styles.addrLine, { color: colors.mutedForeground }]} numberOfLines={2}>
                  {selectedAddress.flat}, {selectedAddress.area}
                </Text>
              </View>
              <Text style={[styles.changeText, { color: colors.primary }]}>Change</Text>
            </View>
          ) : (
            <View style={styles.row}>
              <View style={[styles.addrIcon, { backgroundColor: colors.accent }]}>
                <Feather name="plus" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.addrLabel, { color: colors.foreground }]}>Add address</Text>
                <Text style={[styles.addrLine, { color: colors.mutedForeground }]}>
                  Required to deliver your order
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </View>
          )}
        </Pressable>

        <SectionLabel>Payment method</SectionLabel>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, padding: 0 }]}>
          <PaymentRow
            icon="smartphone"
            title="UPI"
            sub="Pay using any UPI app"
            selected={payment === "UPI"}
            onPress={() => setPayment("UPI")}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <PaymentRow
            icon="dollar-sign"
            title="Cash on delivery"
            sub="Pay when your order arrives"
            selected={payment === "COD"}
            onPress={() => setPayment("COD")}
          />
        </View>

        <SectionLabel>Apply coupon</SectionLabel>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border, padding: 14 },
          ]}
        >
          <View style={styles.couponRow}>
            <TextInput
              value={coupon}
              onChangeText={(v) => setCoupon(v.toUpperCase())}
              placeholder="Enter coupon code"
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="characters"
              style={[
                styles.couponInput,
                { borderColor: colors.border, color: colors.foreground },
              ]}
            />
            <Pressable
              onPress={() => tryApplyCoupon(coupon)}
              style={({ pressed }) => [
                styles.applyBtn,
                { backgroundColor: colors.foreground, opacity: pressed ? 0.85 : 1 },
              ]}
            >
              <Text style={styles.applyText}>Apply</Text>
            </Pressable>
          </View>
          {appliedCoupon ? (
            <View style={styles.couponApplied}>
              <Feather name="check-circle" size={14} color="#16A34A" />
              <Text style={[styles.couponAppliedText, { color: "#16A34A" }]}>
                {appliedCoupon} applied — saved {inr(totals.discount)}
              </Text>
              <Pressable onPress={() => { applyCoupon(null); setCoupon(""); setCouponError(null); }} hitSlop={8}>
                <Text style={[styles.removeCoupon, { color: colors.mutedForeground }]}>Remove</Text>
              </Pressable>
            </View>
          ) : couponError ? (
            <Text style={[styles.couponError, { color: colors.destructive }]}>{couponError}</Text>
          ) : (
            <Text style={[styles.couponHint, { color: colors.mutedForeground }]}>
              Try APNA50 (₹50 off above ₹199) or NEW20 (20% off above ₹149)
            </Text>
          )}
        </View>

        <SectionLabel>Order summary</SectionLabel>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border, padding: 16 },
          ]}
        >
          <BillRow label="Subtotal" value={inr(totals.itemTotal)} />
          <BillRow
            label="Delivery fee"
            value={totals.deliveryFee === 0 ? "FREE" : inr(totals.deliveryFee)}
            valueColor={totals.deliveryFee === 0 ? "#16A34A" : undefined}
          />
          <BillRow label="Handling fee" value={inr(totals.handlingFee)} />
          {totals.discount > 0 ? (
            <BillRow label="Coupon discount" value={`- ${inr(totals.discount)}`} valueColor="#16A34A" />
          ) : null}
          <View style={[styles.divider, { backgroundColor: colors.border, marginVertical: 8 }]} />
          <BillRow label="To pay" value={inr(totals.total)} bold />
          <View style={styles.savingsRow}>
            <Feather name="tag" size={12} color="#16A34A" />
            <Text style={[styles.savingsText, { color: "#16A34A" }]}>
              You save {inr(totals.totalSavings)} on this order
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
        <View style={styles.footerLeft}>
          <Text style={[styles.footerEta, { color: colors.foreground }]}>Arrives in {eta} mins</Text>
          <Text style={[styles.footerHint, { color: colors.mutedForeground }]}>
            {payment === "COD" ? "Pay on delivery" : "Pay via UPI"}
          </Text>
        </View>
        <PrimaryButton
          label={`Place order • ${inr(totals.total)}`}
          loading={placing}
          onPress={handlePlace}
          style={{ flex: 1, marginLeft: 12 }}
        />
      </View>
    </View>
  );
}

function SectionLabel({ children }: { children: string }) {
  const colors = useColors();
  return (
    <Text style={[sectionLabelStyles.label, { color: colors.mutedForeground }]}>
      {children.toUpperCase()}
    </Text>
  );
}

function PaymentRow({
  icon,
  title,
  sub,
  selected,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  title: string;
  sub: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.payRow,
        { opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View
        style={[
          styles.payIcon,
          { backgroundColor: selected ? colors.primary : colors.muted },
        ]}
      >
        <Feather name={icon} size={18} color={selected ? "#FFFFFF" : colors.foreground} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.payTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.paySub, { color: colors.mutedForeground }]}>{sub}</Text>
      </View>
      <View
        style={[
          styles.radio,
          {
            borderColor: selected ? colors.primary : colors.border,
            backgroundColor: selected ? colors.primary : "transparent",
          },
        ]}
      >
        {selected ? <Feather name="check" size={12} color="#FFFFFF" /> : null}
      </View>
    </Pressable>
  );
}

function BillRow({
  label,
  value,
  valueColor,
  bold,
}: {
  label: string;
  value: string;
  valueColor?: string;
  bold?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={styles.billRow}>
      <Text
        style={[
          styles.billLabel,
          {
            color: colors.foreground,
            fontFamily: bold ? "Inter_700Bold" : "Inter_500Medium",
            fontSize: bold ? 15 : 13,
          },
        ]}
      >
        {label}
      </Text>
      <Text
        style={[
          styles.billValue,
          {
            color: valueColor ?? colors.foreground,
            fontFamily: bold ? "Inter_700Bold" : "Inter_600SemiBold",
            fontSize: bold ? 16 : 13,
          },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const sectionLabelStyles = StyleSheet.create({
  label: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: 1,
    marginTop: 18,
    marginBottom: 8,
  },
});

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  headerTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  addrIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addrLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  addrLine: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  changeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  payRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  payIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  payTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  paySub: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  divider: {
    height: 1,
  },
  couponRow: {
    flexDirection: "row",
    gap: 8,
  },
  couponInput: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontFamily: "Inter_600SemiBold",
    fontSize: 14,
    letterSpacing: 0.4,
  },
  applyBtn: {
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  applyText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 0.3,
  },
  couponApplied: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  couponAppliedText: {
    flex: 1,
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  removeCoupon: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
  },
  couponError: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 8,
  },
  couponHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 8,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  billLabel: {},
  billValue: {},
  savingsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
  },
  savingsText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  footerLeft: {
    minWidth: 100,
  },
  footerEta: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  footerHint: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 1,
  },
});
