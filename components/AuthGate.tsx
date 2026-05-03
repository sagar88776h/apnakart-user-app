import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp } from "@/contexts/AppContext";
import { useFirebaseAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";

type Props = {
  message: string;
  ctaLabel?: string;
  redirectTo?: string;
};

export function AuthGate({ message, ctaLabel = "Login to continue", redirectTo }: Props) {
  const colors = useColors();
  const router = useRouter();
  const { isSignedIn } = useFirebaseAuth();
  const { language } = useApp();

  if (isSignedIn) return null;

  return (
    <View style={styles.wrap}>
      <View style={[styles.iconWrap, { backgroundColor: colors.accent, borderColor: colors.border }]}>
        <Feather name="lock" size={28} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.foreground }]}>{message}</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        {language === "bn"
          ? "আপনার ফোন নম্বর দিয়ে সাইন ইন করুন"
          : "Sign in with your phone number or Google to continue"}
      </Text>
      <PrimaryButton
        label={ctaLabel}
        onPress={() =>
          router.push(
            redirectTo
              ? `/auth/phone?redirect=${encodeURIComponent(redirectTo)}`
              : "/auth/phone"
          )
        }
        style={{ marginTop: 22, alignSelf: "stretch", marginHorizontal: 24 }}
      />
      <Pressable onPress={() => router.push("/auth/phone")} hitSlop={8} style={{ marginTop: 14 }}>
        <Text style={[styles.help, { color: colors.mutedForeground }]}>Need help? Tap support</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: 16 },
  iconWrap: { width: 88, height: 88, borderRadius: 26, alignItems: "center", justifyContent: "center", borderWidth: 1, marginBottom: 18 },
  title: { fontFamily: "Inter_700Bold", fontSize: 19, textAlign: "center" },
  sub: { fontFamily: "Inter_400Regular", fontSize: 13, marginTop: 6, textAlign: "center" },
  help: { fontFamily: "Inter_500Medium", fontSize: 12 },
});
