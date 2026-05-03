import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useMemo } from "react";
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

import { CategoryRow } from "@/components/CategoryRow";
import { LocationBar } from "@/components/LocationBar";
import { OfferBanner } from "@/components/OfferBanner";
import { ProductCard } from "@/components/ProductCard";
import { SearchInline } from "@/components/SearchInline";
import { Section } from "@/components/Section";
import { StickyCartBar } from "@/components/StickyCartBar";
import { CATEGORIES, PRODUCTS } from "@/constants/data";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, buyAgain, language } = useApp();

  const buyAgainProducts = useMemo(
    () =>
      buyAgain
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter((p): p is (typeof PRODUCTS)[number] => Boolean(p))
        .slice(0, 8),
    [buyAgain]
  );

  const featured = useMemo(
    () => PRODUCTS.filter((p) => p.category === "groceries").slice(0, 6),
    []
  );

  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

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
        <View style={styles.headerTop}>
          <LocationBar />
          {user ? (
            <Pressable
              onPress={() => router.push("/(tabs)/profile")}
              style={[styles.avatar, { backgroundColor: colors.accent, borderColor: colors.border }]}
            >
              <Text style={[styles.avatarText, { color: colors.primary }]}>
                {(user.name?.[0] ?? user.phone?.slice(-2) ?? "U").toUpperCase()}
              </Text>
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.push("/auth/phone")}
              style={[styles.loginBtn, { borderColor: colors.primary }]}
            >
              <Feather name="user" size={14} color={colors.primary} />
              <Text style={[styles.loginText, { color: colors.primary }]}>Login</Text>
            </Pressable>
          )}
        </View>
        <View style={{ marginTop: 10, paddingHorizontal: 16 }}>
          <SearchInline />
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingTop: 16,
          paddingBottom: 140 + (Platform.OS === "web" ? 84 : 64),
        }}
        showsVerticalScrollIndicator={false}
      >
        <OfferBanner />

        <Section title={language === "bn" ? "ক্যাটাগরি অনুযায়ী" : "Shop by category"}>
          <CategoryRow />
        </Section>

        {buyAgainProducts.length > 0 ? (
          <Section
            title={language === "bn" ? "আবার কিনুন" : "Buy Again"}
            subtitle={language === "bn" ? "আপনার সাম্প্রতিক পছন্দ" : "Your recent picks"}
            actionLabel="See all"
            onAction={() => router.push("/(tabs)/orders")}
          >
            <FlatList
              data={buyAgainProducts}
              keyExtractor={(p) => p.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => (
                <View style={{ width: 160 }}>
                  <ProductCard product={item} />
                </View>
              )}
            />
          </Section>
        ) : null}

        <Section
          title={language === "bn" ? "টাটকা সবজি" : "Fresh today"}
          subtitle="Hand-picked from local stores"
          actionLabel="See all"
          onAction={() => router.push("/category/groceries")}
        >
          <View style={styles.grid}>
            {featured.map((p) => (
              <View key={p.id} style={styles.gridItem}>
                <ProductCard product={p} />
              </View>
            ))}
          </View>
        </Section>

        <Section title={language === "bn" ? "জনপ্রিয় ক্যাটাগরি" : "Top categories"}>
          <View style={{ paddingHorizontal: 16, gap: 12 }}>
            {CATEGORIES.map((c) => (
              <Pressable
                key={c.id}
                onPress={() => router.push(`/category/${c.id}`)}
                style={({ pressed }) => [
                  styles.bigTile,
                  { backgroundColor: c.bg, opacity: pressed ? 0.92 : 1 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.bigTileTitle, { color: colors.foreground }]}>
                    {language === "bn" ? c.nameBn : c.name}
                  </Text>
                  <Text style={[styles.bigTileSub, { color: colors.mutedForeground }]}>
                    {c.id === "groceries" && "Daily essentials in 11 mins"}
                    {c.id === "food" && "Hot meals from local kitchens"}
                    {c.id === "cakes" && "Celebrate any occasion"}
                    {c.id === "essentials" && "Home & personal care"}
                  </Text>
                  <View style={[styles.bigTileCta, { backgroundColor: c.color }]}>
                    <Text style={styles.bigTileCtaText}>Explore</Text>
                    <Feather name="arrow-right" size={14} color="#FFFFFF" />
                  </View>
                </View>
                <View style={[styles.bigTileIcon, { backgroundColor: "rgba(255,255,255,0.7)" }]}>
                  <Feather name={c.icon as keyof typeof Feather.glyphMap} size={36} color={c.color} />
                </View>
              </Pressable>
            ))}
          </View>
        </Section>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
            ApnaKart • Local stores, delivered fast
          </Text>
        </View>
      </ScrollView>

      <StickyCartBar bottomOffset={Platform.OS === "web" ? 84 : 64} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  avatarText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  loginBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  loginText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  grid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridItem: {
    width: "47.5%",
  },
  bigTile: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 18,
    minHeight: 100,
  },
  bigTileTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    letterSpacing: -0.3,
  },
  bigTileSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 3,
  },
  bigTileCta: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 10,
  },
  bigTileCtaText: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 12,
  },
  bigTileIcon: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 12,
  },
  footer: {
    alignItems: "center",
    marginTop: 30,
    marginBottom: 10,
  },
  footerText: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
  },
});
