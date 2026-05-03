import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthGate } from "@/components/AuthGate";
import { useApp } from "@/contexts/AppContext";
import { useFirebaseAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

type Row = {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  sub?: string;
  onPress?: () => void;
  rightLabel?: string;
  destructive?: boolean;
};

export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isSignedIn, signOut } = useFirebaseAuth();
  const { addresses, orders, language, setLanguage } = useApp();

  const webTop = Platform.OS === "web" ? 67 : 0;
  const topPad = Math.max(insets.top, webTop);

  if (!isSignedIn) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: topPad }}>
        <AuthGate
          message={language === "bn" ? "প্রোফাইল দেখতে লগইন করুন" : "Sign in to view your profile"}
          redirectTo="/(tabs)/profile"
        />
      </View>
    );
  }

  const displayName =
    user?.displayName ??
    user?.phoneNumber ??
    user?.email ??
    "ApnaKart user";

  const displaySub = user?.phoneNumber ?? user?.email ?? "";

  const avatarLetter = (displayName[0] ?? "U").toUpperCase();

  const sections: { title: string; rows: Row[] }[] = [
    {
      title: "Account",
      rows: [
        {
          icon: "package",
          label: language === "bn" ? "আমার অর্ডার" : "My orders",
          sub: `${orders.length} order${orders.length === 1 ? "" : "s"}`,
          onPress: () => router.push("/(tabs)/orders"),
        },
        {
          icon: "map-pin",
          label: language === "bn" ? "সংরক্ষিত ঠিকানা" : "Saved addresses",
          sub: `${addresses.length} address${addresses.length === 1 ? "" : "es"}`,
          onPress: () => router.push("/address"),
        },
      ],
    },
    {
      title: "Preferences",
      rows: [
        {
          icon: "globe",
          label: language === "bn" ? "ভাষা" : "Language",
          rightLabel: language === "bn" ? "বাংলা" : "English",
          onPress: () => setLanguage(language === "en" ? "bn" : "en"),
        },
      ],
    },
    {
      title: "Support",
      rows: [
        {
          icon: "headphones",
          label: language === "bn" ? "সহায়তা" : "Help & support",
          sub: "We reply within 5 minutes",
          onPress: () => Alert.alert("Support", "Call us at 1800-200-2024 or chat in-app."),
        },
        {
          icon: "shield",
          label: "Privacy & terms",
          onPress: () => Alert.alert("Privacy & Terms", "View our privacy policy and terms of service."),
        },
        {
          icon: "log-out",
          label: language === "bn" ? "লগআউট" : "Logout",
          destructive: true,
          onPress: () => {
            Alert.alert(
              "Logout",
              "Are you sure you want to log out?",
              [
                { text: "Cancel", style: "cancel" },
                {
                  text: "Logout",
                  style: "destructive",
                  onPress: async () => {
                    console.log("[firebase] signing out");
                    await signOut();
                    router.replace("/(tabs)/");
                  },
                },
              ],
              { cancelable: true }
            );
          },
        },
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: topPad + 16,
          paddingBottom: 32 + (Platform.OS === "web" ? 84 : 64),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerBar}>
          <Text style={[styles.headerTitle, { color: colors.foreground }]}>
            {language === "bn" ? "প্রোফাইল" : "Profile"}
          </Text>
        </View>

        <View style={[styles.userCard, { backgroundColor: colors.primary }]}>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>{avatarLetter}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.userName}>{displayName}</Text>
            {displaySub ? <Text style={styles.userPhone}>{displaySub}</Text> : null}
          </View>
          <View style={styles.memberBadge}>
            <Feather name="zap" size={12} color={colors.primary} />
            <Text style={[styles.memberText, { color: colors.primary }]}>FREE</Text>
          </View>
        </View>

        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.mutedForeground }]}>
              {section.title.toUpperCase()}
            </Text>
            <View style={[styles.rowsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.rows.map((row, idx) => (
                <Pressable
                  key={row.label}
                  onPress={row.onPress}
                  style={({ pressed }) => [
                    styles.row,
                    {
                      borderBottomColor: colors.border,
                      borderBottomWidth: idx < section.rows.length - 1 ? 1 : 0,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <View style={[styles.rowIcon, { backgroundColor: row.destructive ? "#FEE2E2" : colors.accent }]}>
                    <Feather name={row.icon} size={18} color={row.destructive ? colors.destructive : colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.rowLabel, { color: row.destructive ? colors.destructive : colors.foreground }]}>
                      {row.label}
                    </Text>
                    {row.sub ? <Text style={[styles.rowSub, { color: colors.mutedForeground }]}>{row.sub}</Text> : null}
                  </View>
                  {row.rightLabel ? (
                    <Text style={[styles.rightLabel, { color: colors.primary }]}>{row.rightLabel}</Text>
                  ) : (
                    <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={[styles.footerVersion, { color: colors.mutedForeground }]}>ApnaKart • v1.0.0</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBar: { paddingHorizontal: 16, marginBottom: 16 },
  headerTitle: { fontFamily: "Inter_700Bold", fontSize: 22, letterSpacing: -0.4 },
  userCard: { marginHorizontal: 16, borderRadius: 18, padding: 18, flexDirection: "row", alignItems: "center" },
  userAvatar: { width: 56, height: 56, borderRadius: 16, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.22)" },
  userAvatarText: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 22 },
  userName: { color: "#FFFFFF", fontFamily: "Inter_700Bold", fontSize: 16 },
  userPhone: { color: "rgba(255,255,255,0.85)", fontFamily: "Inter_500Medium", fontSize: 12, marginTop: 2 },
  memberBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FFFFFF", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 },
  memberText: { fontFamily: "Inter_700Bold", fontSize: 11, letterSpacing: 0.4 },
  section: { marginTop: 24, paddingHorizontal: 16 },
  sectionTitle: { fontFamily: "Inter_700Bold", fontSize: 11, letterSpacing: 1, marginBottom: 8 },
  rowsCard: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  row: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  rowIcon: { width: 38, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  rowLabel: { fontFamily: "Inter_600SemiBold", fontSize: 14 },
  rowSub: { fontFamily: "Inter_400Regular", fontSize: 11, marginTop: 2 },
  rightLabel: { fontFamily: "Inter_700Bold", fontSize: 13 },
  footer: { alignItems: "center", marginTop: 28 },
  footerVersion: { fontFamily: "Inter_500Medium", fontSize: 11 },
});
