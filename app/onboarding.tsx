import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandMark } from "@/components/Brand";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

const heroImage = require("../assets/images/banner-groceries.png");

export default function OnboardingScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { language, setLanguage, completeOnboarding, addAddress } = useApp();
  const [step, setStep] = useState<"language" | "location">("language");
  const [requesting, setRequesting] = useState(false);

  const requestLocation = async () => {
    setRequesting(true);
    try {
      if (Platform.OS === "web") {
        if (typeof navigator !== "undefined" && navigator.geolocation) {
          await new Promise<void>((resolve) => {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                addAddress({
                  label: "Home",
                  flat: "Detected location",
                  area: "Current area",
                  lat: pos.coords.latitude,
                  lng: pos.coords.longitude,
                });
                resolve();
              },
              () => resolve(),
              { timeout: 5000 }
            );
          });
        }
      } else {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === "granted") {
          const pos = await Location.getCurrentPositionAsync({});
          addAddress({
            label: "Home",
            flat: "Detected location",
            area: "Park Street, Kolkata",
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        }
      }
    } catch {
      // continue regardless
    } finally {
      setRequesting(false);
      completeOnboarding();
      router.replace("/(tabs)/");
    }
  };

  const skipLocation = () => {
    completeOnboarding();
    router.replace("/address?onboarding=1");
  };

  if (step === "language") {
    return (
      <View style={[styles.wrap, { backgroundColor: colors.background, paddingTop: insets.top + 24 }]}>
        <View style={styles.heroWrap}>
          <Image source={heroImage} style={styles.heroImage} contentFit="cover" />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <BrandMark size="lg" showWordmark />
            <Text style={styles.heroTitle}>
              {language === "bn" ? "দ্রুত ডেলিভারি" : "Quick deliveries"}
            </Text>
            <Text style={styles.heroSub}>
              {language === "bn"
                ? "মুদিখানা, খাবার, কেক ও দৈনিক প্রয়োজন — মাত্র কয়েক মিনিটে"
                : "Groceries, food, cakes & essentials from stores near you — in minutes"}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.background,
              paddingBottom: insets.bottom + 24,
            },
          ]}
        >
          <Text style={[styles.sheetTitle, { color: colors.foreground }]}>Select language</Text>
          <Text style={[styles.sheetSub, { color: colors.mutedForeground }]}>
            You can change this anytime in your profile
          </Text>

          <View style={{ gap: 10, marginTop: 20 }}>
            <LanguageOption
              label="English"
              sub="Default"
              selected={language === "en"}
              onPress={() => setLanguage("en")}
            />
            <LanguageOption
              label="বাংলা"
              sub="Bengali"
              selected={language === "bn"}
              onPress={() => setLanguage("bn")}
            />
          </View>

          <PrimaryButton
            label={language === "bn" ? "এগিয়ে যান" : "Continue"}
            onPress={() => setStep("location")}
            iconRight={<Feather name="arrow-right" size={18} color="#FFFFFF" />}
            style={{ marginTop: 24 }}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { backgroundColor: colors.background, paddingTop: insets.top + 24 }]}>
      <View style={[styles.locationHero, { backgroundColor: colors.accent }]}>
        <View style={[styles.pinWrap, { backgroundColor: colors.primary }]}>
          <Feather name="map-pin" size={40} color="#FFFFFF" />
        </View>
        <Text style={[styles.locationTitle, { color: colors.foreground }]}>
          {language === "bn" ? "আপনার ঠিকানা যোগ করুন" : "Where should we deliver?"}
        </Text>
        <Text style={[styles.locationSub, { color: colors.mutedForeground }]}>
          {language === "bn"
            ? "স্থানীয় দোকান থেকে দ্রুত ডেলিভারি পেতে"
            : "We use it to find stores within 2-3 km of you"}
        </Text>
      </View>

      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.background,
            paddingBottom: insets.bottom + 24,
          },
        ]}
      >
        <PrimaryButton
          label={language === "bn" ? "লোকেশন ব্যবহার করুন" : "Use my location"}
          loading={requesting}
          onPress={requestLocation}
          iconLeft={<Feather name="navigation" size={18} color="#FFFFFF" />}
        />
        <PrimaryButton
          label={language === "bn" ? "ঠিকানা লিখুন" : "Set address manually"}
          variant="ghost"
          onPress={skipLocation}
          style={{ marginTop: 10 }}
        />
        <Text style={[styles.terms, { color: colors.mutedForeground }]}>
          By continuing you agree to our Terms & Privacy
        </Text>
      </View>
    </View>
  );
}

function LanguageOption({
  label,
  sub,
  selected,
  onPress,
}: {
  label: string;
  sub: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.langRow,
        {
          backgroundColor: selected ? colors.accent : colors.card,
          borderColor: selected ? colors.primary : colors.border,
          opacity: pressed ? 0.85 : 1,
          borderWidth: selected ? 2 : 1,
        },
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={[styles.langLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.langSub, { color: colors.mutedForeground }]}>{sub}</Text>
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
        {selected ? <Feather name="check" size={14} color="#FFFFFF" /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  heroWrap: {
    flex: 1,
    margin: 16,
    borderRadius: 24,
    overflow: "hidden",
    justifyContent: "flex-end",
    minHeight: 240,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  heroContent: {
    padding: 24,
    gap: 8,
  },
  heroTitle: {
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    fontSize: 32,
    letterSpacing: -0.6,
    marginTop: 12,
  },
  heroSub: {
    color: "rgba(255,255,255,0.92)",
    fontFamily: "Inter_500Medium",
    fontSize: 14,
    lineHeight: 20,
  },
  sheet: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sheetTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 20,
    letterSpacing: -0.3,
  },
  sheetSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    marginTop: 4,
  },
  langRow: {
    padding: 16,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
  },
  langLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  langSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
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
  locationHero: {
    flex: 1,
    margin: 16,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    gap: 12,
    minHeight: 280,
  },
  pinWrap: {
    width: 88,
    height: 88,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  locationTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 22,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  locationSub: {
    fontFamily: "Inter_500Medium",
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
    paddingHorizontal: 12,
  },
  terms: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    marginTop: 16,
  },
});
