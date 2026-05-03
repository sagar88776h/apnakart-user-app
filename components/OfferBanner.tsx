import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import React from "react";
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { OFFERS } from "@/constants/data";
import { useColors } from "@/hooks/useColors";

const groceries = require("../assets/images/banner-groceries.png");
const food = require("../assets/images/banner-food.png");
const cakes = require("../assets/images/banner-cakes.png");

const IMAGES: Record<string, ReturnType<typeof require>> = {
  groceries,
  food,
  cakes,
};

export function OfferBanner() {
  const router = useRouter();
  const colors = useColors();
  const width = Math.min(Dimensions.get("window").width - 32, 360);

  return (
    <ScrollView
      horizontal
      pagingEnabled={false}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      decelerationRate="fast"
      snapToInterval={width + 12}
    >
      {OFFERS.map((o) => (
        <Pressable
          key={o.id}
          onPress={() => router.push(`/category/${o.category}`)}
          style={({ pressed }) => [
            styles.banner,
            { width, backgroundColor: o.bg, opacity: pressed ? 0.95 : 1 },
          ]}
        >
          <Image
            source={IMAGES[o.image]}
            style={styles.image}
            contentFit="cover"
          />
          <View style={styles.overlay} />
          <View style={styles.content}>
            <Text style={styles.title}>{o.title}</Text>
            <Text style={styles.subtitle}>{o.subtitle}</Text>
            <View style={styles.cta}>
              <Text style={[styles.ctaText, { color: o.bg }]}>{o.cta}</Text>
              <Feather name="arrow-right" size={14} color={o.bg} />
            </View>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 16,
    gap: 12,
  },
  banner: {
    height: 160,
    borderRadius: 18,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.32)",
  },
  content: {
    padding: 16,
  },
  title: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    letterSpacing: -0.4,
  },
  subtitle: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 4,
  },
  cta: {
    marginTop: 12,
    alignSelf: "flex-start",
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  ctaText: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    letterSpacing: 0.2,
  },
});
