import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { CATEGORIES } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export function CategoryRow() {
  const colors = useColors();
  const router = useRouter();
  const { language } = useApp();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {CATEGORIES.map((c) => {
        const name = language === "bn" ? c.nameBn : c.name;
        return (
          <Pressable
            key={c.id}
            onPress={() => router.push(`/category/${c.id}`)}
            style={({ pressed }) => [
              styles.tile,
              { backgroundColor: c.bg, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: "rgba(255,255,255,0.7)" }]}>
              <Feather name={c.icon as keyof typeof Feather.glyphMap} size={24} color={c.color} />
            </View>
            <Text style={[styles.label, { color: colors.foreground }]} numberOfLines={1}>
              {name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    gap: 12,
  },
  tile: {
    width: 96,
    height: 110,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  label: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
});
