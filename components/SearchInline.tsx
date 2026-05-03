import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export function SearchInline() {
  const colors = useColors();
  const router = useRouter();
  const { language } = useApp();

  const placeholder =
    language === "bn"
      ? "‘দুধ’, ‘পেঁয়াজ’ অথবা ‘বিরিয়ানি’ খুঁজুন"
      : "Search 'milk', 'onion' or 'biryani'";

  return (
    <Pressable
      onPress={() => router.push("/(tabs)/search")}
      style={({ pressed }) => [
        styles.wrap,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <Feather name="search" size={18} color={colors.mutedForeground} />
      <Text style={[styles.placeholder, { color: colors.mutedForeground }]} numberOfLines={1}>
        {placeholder}
      </Text>
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      <Feather name="mic" size={18} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  placeholder: {
    flex: 1,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  divider: {
    width: 1,
    height: 22,
  },
});
