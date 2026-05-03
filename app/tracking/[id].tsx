import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useMemo } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty } from "@/components/Empty";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { STRINGS } from "@/constants/strings";
import { formatOrderTime, inr } from "@/utils/format";

const STAGES = [
  { key: 0, icon: "check-circle" as const, label: "Order placed", sub: "Confirmation sent to vendor" },
  { key: 1, icon: "package" as const, label: "Vendor packing", sub: "Your items are being packed" },
  { key: 2, icon: "navigation" as const, label: "Out for delivery", sub: "Rider on the way to you" },
  { key: 3, icon: "home" as const, label: "Delivered", sub: "Enjoy your order" },
];

export default function TrackingScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { orders, advanceOrderStatus, language } = useApp();

  const order = orders.find((o) => o.id === id);

  // Auto-advance for live demo
  useEffect(() => {
    if (!order || order.status >= 3) return;
    const t = setTimeout(() => advanceOrderStatus(order.id), 12000);
    return () => clearTimeout(t);
  }, [order, advanceOrderStatus]);

  const minsLeft = useMemo(() => {
    if (!order) return 0;
    const elapsed = Math.floor((Date.now() - order.createdAt) / 60000);
    return Math.max(1, order.etaMins - elapsed);
  }, [order]);

  if (!order) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 24 }}>
        <Empty icon="alert-circle" title="Order not found" />
      </View>
    );
  }

  const isDelivered = order.status >= 3;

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
          onPress={() => router.replace("/(tabs)/orders")}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={8}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]} numberOfLines={1}>
            Order #{order.id}
          </Text>
          <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
            {formatOrderTime(order.createdAt)} • {order.payment}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.heroCard,
            { backgroundColor: isDelivered ? "#E8F7EE" : colors.accent },
          ]}
        >
          <View style={[styles.heroIcon, { backgroundColor: isDelivered ? "#16A34A" : colors.primary }]}>
            <Feather
              name={isDelivered ? "check-circle" : "navigation"}
              size={32}
              color="#FFFFFF"
            />
          </View>
          <Text style={[styles.heroTitle, { color: colors.foreground }]}>
            {isDelivered
              ? language === "bn"
                ? "ডেলিভারি সম্পন্ন"
                : "Delivered"
              : language === "bn"
              ? "আসছে"
              : "Arriving in"}
          </Text>
          {!isDelivered ? (
            <Text style={[styles.heroEta, { color: colors.foreground }]}>
              {minsLeft} <Text style={styles.heroEtaUnit}>mins</Text>
            </Text>
          ) : (
            <Text style={[styles.heroEta, { color: colors.foreground }]}>
              {formatOrderTime(order.createdAt)}
            </Text>
          )}
          <Text style={[styles.heroSub, { color: colors.mutedForeground }]}>
            From {order.vendorName}
          </Text>
        </View>

        {/* Map mock */}
        <View style={[styles.mapCard, { borderColor: colors.border }]}>
          <View style={[styles.mapBg, { backgroundColor: "#DDEEDD" }]}>
            <View style={[styles.road, { left: "10%", top: "30%", width: "80%" }]} />
            <View style={[styles.road, { left: "20%", top: "60%", width: "65%", height: 4 }]} />
            <View style={[styles.roadV, { left: "30%", top: "10%", height: "70%" }]} />
            <View style={[styles.roadV, { left: "70%", top: "20%", height: "60%" }]} />

            {/* store pin */}
            <View style={[styles.pin, { left: "22%", top: "20%" }]}>
              <View style={[styles.pinDot, { backgroundColor: "#16A34A" }]}>
                <Feather name="shopping-bag" size={12} color="#FFFFFF" />
              </View>
              <Text style={styles.pinLabel}>Store</Text>
            </View>

            {/* rider pin */}
            <View
              style={[
                styles.pin,
                {
                  left: order.status === 0 ? "30%" : order.status === 1 ? "44%" : "60%",
                  top: order.status === 0 ? "32%" : "44%",
                },
              ]}
            >
              <View style={[styles.pinDot, { backgroundColor: colors.primary, transform: [{ scale: 1.1 }] }]}>
                <Feather name="navigation" size={12} color="#FFFFFF" />
              </View>
              <Text style={styles.pinLabel}>Rider</Text>
            </View>

            {/* home pin */}
            <View style={[styles.pin, { left: "72%", top: "62%" }]}>
              <View style={[styles.pinDot, { backgroundColor: colors.foreground }]}>
                <Feather name="home" size={12} color="#FFFFFF" />
              </View>
              <Text style={styles.pinLabel}>You</Text>
            </View>
          </View>
        </View>

        <View style={[styles.timelineCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {STAGES.map((s, idx) => {
            const done = order.status >= s.key;
            const active = order.status === s.key;
            return (
              <View key={s.key} style={styles.stageRow}>
                <View style={styles.stageLeftCol}>
                  <View
                    style={[
                      styles.stageDot,
                      {
                        backgroundColor: done ? colors.primary : colors.muted,
                        borderColor: active ? colors.primary : "transparent",
                        borderWidth: active ? 3 : 0,
                      },
                    ]}
                  >
                    <Feather
                      name={s.icon}
                      size={14}
                      color={done ? "#FFFFFF" : colors.mutedForeground}
                    />
                  </View>
                  {idx < STAGES.length - 1 ? (
                    <View
                      style={[
                        styles.stageLine,
                        { backgroundColor: order.status > s.key ? colors.primary : colors.border },
                      ]}
                    />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: idx === STAGES.length - 1 ? 0 : 18 }}>
                  <Text
                    style={[
                      styles.stageLabel,
                      {
                        color: done ? colors.foreground : colors.mutedForeground,
                        fontFamily: done ? "Inter_700Bold" : "Inter_500Medium",
                      },
                    ]}
                  >
                    {STRINGS.status[language][s.key] ?? s.label}
                  </Text>
                  <Text style={[styles.stageSub, { color: colors.mutedForeground }]}>{s.sub}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {!isDelivered ? (
          <View
            style={[
              styles.riderCard,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={[styles.riderAvatar, { backgroundColor: colors.accent }]}>
              <Feather name="user" size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.riderName, { color: colors.foreground }]}>{order.riderName}</Text>
              <Text style={[styles.riderMeta, { color: colors.mutedForeground }]}>
                Your delivery partner
              </Text>
            </View>
            <Pressable
              onPress={() => Alert.alert("Call rider", `Calling ${order.riderPhone}`)}
              style={[styles.callBtn, { backgroundColor: colors.primary }]}
            >
              <Feather name="phone" size={16} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={() => Alert.alert("Message rider", "Open chat with your delivery partner")}
              style={[styles.callBtn, { backgroundColor: colors.foreground }]}
            >
              <Feather name="message-circle" size={16} color="#FFFFFF" />
            </Pressable>
          </View>
        ) : null}

        <View
          style={[styles.summaryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Text style={[styles.summaryTitle, { color: colors.foreground }]}>Order summary</Text>
          {order.items.map((it) => (
            <View key={it.productId} style={styles.summaryItem}>
              <View style={[styles.summaryEmoji, { backgroundColor: colors.muted }]}>
                <Text style={{ fontSize: 18 }}>{it.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.summaryName, { color: colors.foreground }]} numberOfLines={1}>
                  {it.name}
                </Text>
                <Text style={[styles.summaryMeta, { color: colors.mutedForeground }]}>
                  Qty {it.qty}
                </Text>
              </View>
              <Text style={[styles.summaryPrice, { color: colors.foreground }]}>
                {inr(it.qty * it.price)}
              </Text>
            </View>
          ))}
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Items</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>{inr(order.itemTotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Delivery</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>
              {order.deliveryFee === 0 ? "FREE" : inr(order.deliveryFee)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: colors.mutedForeground }]}>Handling</Text>
            <Text style={[styles.summaryValue, { color: colors.foreground }]}>{inr(order.handlingFee)}</Text>
          </View>
          {order.discount > 0 ? (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: "#16A34A" }]}>Coupon</Text>
              <Text style={[styles.summaryValue, { color: "#16A34A" }]}>- {inr(order.discount)}</Text>
            </View>
          ) : null}
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryTotalLabel, { color: colors.foreground }]}>
              Paid via {order.payment}
            </Text>
            <Text style={[styles.summaryTotal, { color: colors.foreground }]}>{inr(order.total)}</Text>
          </View>
        </View>

        <View
          style={[
            styles.addressBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <View style={[styles.addrIcon, { backgroundColor: colors.accent }]}>
            <Feather name="map-pin" size={18} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.addrLabel, { color: colors.foreground }]}>
              Delivering to {order.address.label}
            </Text>
            <Text style={[styles.addrLine, { color: colors.mutedForeground }]} numberOfLines={2}>
              {order.address.flat}, {order.address.area}
              {order.address.landmark ? ` • ${order.address.landmark}` : ""}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => Alert.alert("Support", "Call us at 1800-200-2024")}
          style={({ pressed }) => [
            styles.supportBtn,
            { borderColor: colors.border, opacity: pressed ? 0.8 : 1 },
          ]}
        >
          <Feather name="headphones" size={16} color={colors.foreground} />
          <Text style={[styles.supportText, { color: colors.foreground }]}>Need help with this order?</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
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
  headerSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  heroCard: {
    margin: 16,
    padding: 20,
    borderRadius: 18,
    alignItems: "center",
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  heroTitle: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    letterSpacing: 0.4,
  },
  heroEta: {
    fontFamily: "Inter_700Bold",
    fontSize: 44,
    letterSpacing: -1,
    marginTop: 4,
  },
  heroEtaUnit: {
    fontFamily: "Inter_500Medium",
    fontSize: 18,
  },
  heroSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 4,
  },
  mapCard: {
    marginHorizontal: 16,
    height: 200,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
  },
  mapBg: {
    flex: 1,
    position: "relative",
  },
  road: {
    position: "absolute",
    height: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
  },
  roadV: {
    position: "absolute",
    width: 6,
    backgroundColor: "#FFFFFF",
    borderRadius: 3,
  },
  pin: {
    position: "absolute",
    alignItems: "center",
  },
  pinDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFFFFF",
  },
  pinLabel: {
    color: "#1A1410",
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    marginTop: 3,
    backgroundColor: "rgba(255,255,255,0.85)",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  timelineCard: {
    margin: 16,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
  },
  stageRow: {
    flexDirection: "row",
    gap: 14,
  },
  stageLeftCol: {
    alignItems: "center",
    width: 28,
  },
  stageDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  stageLine: {
    flex: 1,
    width: 2,
    minHeight: 22,
    marginVertical: 2,
  },
  stageLabel: {
    fontSize: 14,
  },
  stageSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  riderCard: {
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  riderAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  riderName: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  riderMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCard: {
    margin: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  summaryTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    marginBottom: 12,
  },
  summaryItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  summaryEmoji: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryName: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
  summaryMeta: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  summaryPrice: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  summaryDivider: {
    height: 1,
    marginVertical: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  summaryLabel: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
  summaryValue: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  summaryTotalLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  summaryTotal: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  addressBox: {
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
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
    fontSize: 13,
  },
  addrLine: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
    lineHeight: 17,
  },
  supportBtn: {
    marginHorizontal: 16,
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  supportText: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
});
