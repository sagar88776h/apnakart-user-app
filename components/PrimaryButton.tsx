import * as Haptics from "expo-haptics";
import React from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  label: string;
  sublabel?: string;
  onPress?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost";
  iconRight?: React.ReactNode;
  iconLeft?: React.ReactNode;
  style?: ViewStyle;
};

export function PrimaryButton({
  label,
  sublabel,
  onPress,
  disabled,
  loading,
  variant = "primary",
  iconLeft,
  iconRight,
  style,
}: Props) {
  const colors = useColors();
  const bg =
    variant === "primary"
      ? colors.primary
      : variant === "secondary"
      ? colors.secondary
      : "transparent";
  const fg =
    variant === "ghost" ? colors.primary : "#FFFFFF";

  return (
    <Pressable
      onPress={() => {
        if (disabled || loading) return;
        if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress?.();
      }}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          opacity: disabled ? 0.5 : pressed ? 0.92 : 1,
          borderColor: variant === "ghost" ? colors.primary : "transparent",
          borderWidth: variant === "ghost" ? 1.5 : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.row}>
          {iconLeft}
          <View style={{ alignItems: "center" }}>
            <Text style={[styles.label, { color: fg }]}>{label}</Text>
            {sublabel ? (
              <Text style={[styles.sub, { color: fg, opacity: 0.85 }]}>{sublabel}</Text>
            ) : null}
          </View>
          {iconRight}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  label: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  sub: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    marginTop: 1,
  },
});
