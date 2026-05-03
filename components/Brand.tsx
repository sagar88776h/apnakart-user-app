import { Feather } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View, ViewStyle } from "react-native";

import { useColors } from "@/hooks/useColors";

type Props = {
  size?: "sm" | "md" | "lg";
  style?: ViewStyle;
  showWordmark?: boolean;
};

export function BrandMark({ size = "md", style, showWordmark = true }: Props) {
  const colors = useColors();
  const dim = size === "sm" ? 28 : size === "md" ? 36 : 56;
  const iconSize = dim * 0.55;
  const fontSize = size === "sm" ? 18 : size === "md" ? 22 : 30;

  return (
    <View style={[styles.row, style]}>
      <View
        style={[
          styles.mark,
          {
            width: dim,
            height: dim,
            borderRadius: dim * 0.28,
            backgroundColor: colors.primary,
          },
        ]}
      >
        <Feather name="shopping-bag" size={iconSize} color={colors.primaryForeground} />
        <View
          style={[
            styles.dot,
            {
              backgroundColor: colors.secondary,
              width: dim * 0.22,
              height: dim * 0.22,
              borderRadius: dim * 0.11,
              right: -dim * 0.06,
              top: -dim * 0.06,
            },
          ]}
        />
      </View>
      {showWordmark ? (
        <View style={{ marginLeft: 10 }}>
          <Text style={[styles.word, { color: colors.foreground, fontSize }]}>
            Apna<Text style={{ color: colors.primary }}>Kart</Text>
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  mark: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  dot: {
    position: "absolute",
  },
  word: {
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
});
