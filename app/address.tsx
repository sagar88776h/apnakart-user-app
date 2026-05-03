import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp, type Address } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";

const LABELS: Address["label"][] = ["Home", "Work", "Other"];

export default function AddressScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { onboarding, returnTo } = useLocalSearchParams<{ onboarding?: string; returnTo?: string }>();
  const { addresses, selectedAddressId, selectAddress, addAddress } = useApp();

  const [adding, setAdding] = useState(addresses.length === 0);
  const [label, setLabel] = useState<Address["label"]>("Home");
  const [flat, setFlat] = useState("");
  const [area, setArea] = useState("");
  const [landmark, setLandmark] = useState("");

  const canSave = flat.trim().length > 0 && area.trim().length > 1;

  const handleSave = () => {
    if (!canSave) return;
    addAddress({ label, flat: flat.trim(), area: area.trim(), landmark: landmark.trim() || undefined });
    setAdding(false);
    setFlat("");
    setArea("");
    setLandmark("");
    if (onboarding === "1") {
      router.replace("/(tabs)/");
    } else if (returnTo && typeof returnTo === "string") {
      router.replace(returnTo as never);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 14,
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={8}
        >
          <Feather name="x" size={20} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Saved addresses</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAwareScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        keyboardShouldPersistTaps="handled"
        bottomOffset={40}
      >
        {addresses.length > 0 ? (
          <View style={styles.section}>
            {addresses.map((a) => {
              const selected = a.id === selectedAddressId;
              return (
                <Pressable
                  key={a.id}
                  onPress={() => {
                    selectAddress(a.id);
                    if (returnTo && typeof returnTo === "string") {
                      router.replace(returnTo as never);
                    } else {
                      router.back();
                    }
                  }}
                  style={({ pressed }) => [
                    styles.addressCard,
                    {
                      backgroundColor: selected ? colors.accent : colors.card,
                      borderColor: selected ? colors.primary : colors.border,
                      opacity: pressed ? 0.85 : 1,
                      borderWidth: selected ? 2 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.addrIcon,
                      { backgroundColor: selected ? colors.primary : colors.muted },
                    ]}
                  >
                    <Feather
                      name={a.label === "Work" ? "briefcase" : a.label === "Home" ? "home" : "map-pin"}
                      size={18}
                      color={selected ? "#FFFFFF" : colors.foreground}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.addrLabel, { color: colors.foreground }]}>{a.label}</Text>
                    <Text style={[styles.addrLine, { color: colors.mutedForeground }]} numberOfLines={2}>
                      {a.flat}, {a.area}
                      {a.landmark ? ` • ${a.landmark}` : ""}
                    </Text>
                  </View>
                  {selected ? (
                    <View
                      style={[
                        styles.checkBubble,
                        { backgroundColor: colors.primary },
                      ]}
                    >
                      <Feather name="check" size={14} color="#FFFFFF" />
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {!adding ? (
          <View style={{ paddingHorizontal: 16, marginTop: 12 }}>
            <Pressable
              onPress={() => setAdding(true)}
              style={({ pressed }) => [
                styles.addNewBtn,
                {
                  borderColor: colors.primary,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Feather name="plus" size={16} color={colors.primary} />
              <Text style={[styles.addNewText, { color: colors.primary }]}>Add new address</Text>
            </Pressable>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.formWrap}>
            <Text style={[styles.formTitle, { color: colors.foreground }]}>Add new address</Text>

            <View style={styles.labelRow}>
              {LABELS.map((l) => {
                const active = label === l;
                return (
                  <Pressable
                    key={l}
                    onPress={() => setLabel(l)}
                    style={({ pressed }) => [
                      styles.labelChip,
                      {
                        backgroundColor: active ? colors.primary : colors.card,
                        borderColor: active ? colors.primary : colors.border,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Feather
                      name={l === "Work" ? "briefcase" : l === "Home" ? "home" : "map-pin"}
                      size={14}
                      color={active ? "#FFFFFF" : colors.foreground}
                    />
                    <Text
                      style={[
                        styles.labelChipText,
                        { color: active ? "#FFFFFF" : colors.foreground },
                      ]}
                    >
                      {l}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Field label="Flat / House no." value={flat} onChangeText={setFlat} placeholder="e.g. B-204, Sunshine Apts" />
            <Field label="Area / Locality" value={area} onChangeText={setArea} placeholder="e.g. Park Street, Kolkata" />
            <Field label="Landmark (optional)" value={landmark} onChangeText={setLandmark} placeholder="e.g. Near metro station" />

            <PrimaryButton
              label="Save address"
              onPress={handleSave}
              disabled={!canSave}
              style={{ marginTop: 18 }}
            />
            {addresses.length > 0 ? (
              <Pressable onPress={() => setAdding(false)} style={{ alignSelf: "center", marginTop: 14 }} hitSlop={8}>
                <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        )}
      </KeyboardAwareScrollView>
    </View>
  );
}

function Field({
  label,
  ...rest
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
}) {
  const colors = useColors();
  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{label}</Text>
      <TextInput
        {...rest}
        placeholderTextColor={colors.mutedForeground}
        style={[
          styles.input,
          { backgroundColor: colors.card, borderColor: colors.border, color: colors.foreground },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  title: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 10,
  },
  addressCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 14,
    borderRadius: 14,
  },
  addrIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  addrLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  addrLine: {
    fontFamily: "Inter_500Medium",
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  checkBubble: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  addNewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
  },
  addNewText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  formWrap: {
    paddingHorizontal: 16,
    paddingTop: 18,
  },
  formTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 17,
    marginBottom: 14,
  },
  labelRow: {
    flexDirection: "row",
    gap: 8,
  },
  labelChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  labelChipText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 12,
  },
  fieldLabel: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 11,
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  cancelText: {
    fontFamily: "Inter_600SemiBold",
    fontSize: 13,
  },
});
