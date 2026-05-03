import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export function LocationBar() {
  const colors = useColors();
  const router = useRouter();
  const { addresses, selectedAddressId, language } = useApp();

  const selected = useMemo(
    () => addresses.find((a) => a.id === selectedAddressId) ?? addresses[0],
    [addresses, selectedAddressId]
  );

  const eta = "Delivery in 11 mins";
  const where = selected
    ? `${selected.label} • ${selected.area}`
    : language === "bn"
    ? "ঠিকানা যোগ করুন"
    : "Set delivery address";

  return (
    <Pressable
      onPress={() => router.push("/address")}
      style={({ pressed }) => [
        styles.wrap,
        { opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <View style={styles.row}>
        <Text style={[styles.eta, { color: colors.foreground }]}>{eta}</Text>
      </View>
      <View style={styles.row}>
        <Feather name="map-pin" size={13} color={colors.primary} />
        <Text style={[styles.where, { color: colors.mutedForeground }]} numberOfLines={1}>
          {where}
        </Text>
        <Feather name="chevron-down" size={14} color={colors.mutedForeground} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eta: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: -0.2,
  },
  where: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    flex: 1,
    marginLeft: 2,
  },
});
