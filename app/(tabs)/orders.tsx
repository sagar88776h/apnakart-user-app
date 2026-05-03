import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthGate } from "@/components/AuthGate";
import { Empty } from "@/components/Empty";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { STRINGS } from "@/constants/strings";
import { formatOrderTime, inr } from "@/utils/format";

export default function OrdersScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { orders, user, language } = useApp();

  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: topPad }}>
        <AuthGate
          message={language === "bn" ? "অর্ডার দেখতে লগইন" : "Sign in to see your orders"}
          redirectTo="/(tabs)/orders"
        />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: topPad + 16 }}>
        <View style={styles.headerBar}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {language === "bn" ? "অর্ডারসমূহ" : "Orders"}
          </Text>
        </View>
        <View style={{ flex: 1, justifyContent: "center" }}>
          <Empty
            icon="package"
            title={language === "bn" ? "এখনো কোনো অর্ডার নেই" : "No orders yet"}
            subtitle={language === "bn" ? "আপনার অর্ডার এখানে দেখাবে" : "Your orders will show up here"}
            action={<PrimaryButton label="Browse store" onPress={() => router.push("/(tabs)/")} />}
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
          {language === "bn" ? "অর্ডারসমূহ" : "Orders"}
        </Text>
        <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
          {orders.length} order{orders.length === 1 ? "" : "s"}
        </Text>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{
          padding: 16,
          gap: 12,
          paddingBottom: 16 + (Platform.OS === "web" ? 84 : 64),
        }}
        renderItem={({ item }) => {
          const isLive = item.status < 3;
          const statusLabel = STRINGS.status[language][item.status] ?? "Order placed";
          return (
            <Pressable
              onPress={() => router.push(`/tracking/${item.id}`)}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  opacity: pressed ? 0.95 : 1,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.statusPill,
                    {
                      backgroundColor: isLive ? colors.accent : "#E8F7EE",
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: isLive ? colors.primary : "#16A34A" },
                    ]}
                  />
                  <Text
                    style={[
                      styles.statusText,
                      { color: isLive ? colors.accentForeground : "#16A34A" },
                    ]}
                  >
                    {statusLabel}
                  </Text>
                </View>
                <Text style={[styles.orderId, { color: colors.mutedForeground }]}>#{item.id}</Text>
              </View>

              <View style={styles.thumbsRow}>
                {item.items.slice(0, 4).map((it) => (
                  <View
                    key={it.productId}
                    style={[styles.thumb, { backgroundColor: colors.muted }]}
                  >
                    <Text style={{ fontSize: 22 }}>{it.emoji}</Text>
                  </View>
                ))}
                {item.items.length > 4 ? (
                  <View style={[styles.thumb, { backgroundColor: colors.muted }]}>
                    <Text style={[styles.moreText, { color: colors.foreground }]}>
                      +{item.items.length - 4}
                    </Text>
                  </View>
                ) : null}
              </View>

              <View style={styles.cardFooter}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.vendor, { color: colors.foreground }]} numberOfLines={1}>
                    {item.vendorName}
                  </Text>
                  <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                    {formatOrderTime(item.createdAt)} • {inr(item.total)} • {item.payment}
                  </Text>
                </View>
                <View style={[styles.trackBtn, { borderColor: colors.primary }]}>
                  <Feather
                    name={isLive ? "navigation" : "rotate-cw"}
                    size={14}
                    color={colors.primary}
                  />
                  <Text style={[styles.trackText, { color: colors.primary }]}>
                    {isLive ? "Track" : "Reorder"}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        }}
      />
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
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  statusPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: 0.2,
  },
  orderId: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
  },
  thumbsRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  thumb: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  moreText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 10,
  },
  vendor: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  meta: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 2,
  },
  trackBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  trackText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
});
