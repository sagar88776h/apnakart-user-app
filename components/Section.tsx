import React from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";

type Props = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: React.ReactNode;
  style?: ViewStyle;
};

export function Section({ title, subtitle, actionLabel, onAction, children, style }: Props) {
  const colors = useColors();
  return (
    <View style={[styles.wrap, style]}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
          {subtitle ? (
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>{subtitle}</Text>
          ) : null}
        </View>
        {actionLabel ? (
          <Pressable onPress={onAction} hitSlop={8} style={styles.actionRow}>
            <Text style={[styles.action, { color: colors.primary }]}>{actionLabel}</Text>
            <Feather name="chevron-right" size={16} color={colors.primary} />
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 22,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 18,
    letterSpacing: -0.3,
  },
  sub: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 2,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  action: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
});
