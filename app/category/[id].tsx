import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Empty } from "@/components/Empty";
import { ProductCard } from "@/components/ProductCard";
import { StickyCartBar } from "@/components/StickyCartBar";
import { CATEGORIES, PRODUCTS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function CategoryScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { language } = useApp();

  const category = CATEGORIES.find((c) => c.id === id);
  const subCategories = useMemo(() => {
    const set = new Set<string>();
    PRODUCTS.filter((p) => p.category === id).forEach((p) => set.add(p.subCategory));
    return ["All", ...Array.from(set)];
  }, [id]);

  const [filter, setFilter] = useState("All");

  const items = useMemo(
    () =>
      PRODUCTS.filter(
        (p) => p.category === id && (filter === "All" || p.subCategory === filter)
      ),
    [id, filter]
  );

  if (!category) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top + 16 }}>
        <Empty icon="alert-circle" title="Category not found" />
      </View>
    );
  }

  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: topPad + 10,
            backgroundColor: category.bg,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.7)" }]}
            hitSlop={8}
          >
            <Feather name="arrow-left" size={20} color={colors.foreground} />
          </Pressable>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>
              {language === "bn" ? category.nameBn : category.name}
            </Text>
            <Text style={[styles.headerSub, { color: colors.mutedForeground }]}>
              Delivery in 11 mins
            </Text>
          </View>
          <View style={[styles.iconBtn, { backgroundColor: "rgba(255,255,255,0.7)" }]}>
            <Feather name={category.icon as keyof typeof Feather.glyphMap} size={20} color={category.color} />
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {subCategories.map((sc) => {
            const active = filter === sc;
            return (
              <Pressable
                key={sc}
                onPress={() => setFilter(sc)}
                style={({ pressed }) => [
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.foreground : "rgba(255,255,255,0.85)",
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    { color: active ? "#FFFFFF" : colors.foreground },
                  ]}
                >
                  {sc}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {items.length === 0 ? (
        <Empty icon="inbox" title="No products in this section yet" />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(p) => p.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
          contentContainerStyle={{ paddingTop: 14, paddingBottom: 140, gap: 12 }}
          renderItem={({ item }) => <ProductCard product={item} />}
        />
      )}

      <StickyCartBar bottomOffset={0} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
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
  filterRow: {
    gap: 8,
    paddingTop: 14,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filterText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
});
