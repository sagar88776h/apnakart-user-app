import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { signInWithPhoneNumber } from "firebase/auth";

import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp } from "@/contexts/AppContext";
import { useColors } from "@/hooks/useColors";
import { auth } from "@/lib/firebase";
import {
  clearPendingConfirmation,
  getPendingConfirmation,
  setPendingConfirmation,
} from "@/lib/otpStore";
import {
  getOrCreateRecaptchaVerifier,
  resetRecaptchaVerifier,
} from "@/lib/recaptchaVerifier";

const OTP_LENGTH = 6;
const RESEND_COOLDOWN = 30;

export default function OtpScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { phone, redirect } = useLocalSearchParams<{ phone: string; redirect?: string }>();
  const { language } = useApp();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_COOLDOWN);
  const inputs = useRef<Array<TextInput | null>>([]);
  const doneRef = useRef(false);

  // Countdown timer
  useEffect(() => {
    if (seconds <= 0) return;
    const id = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [seconds]);

  // Auto-focus first input
  useEffect(() => { inputs.current[0]?.focus(); }, []);

  // Auto-dismiss info toast
  useEffect(() => {
    if (!info) return;
    const id = setTimeout(() => setInfo(null), 2500);
    return () => clearTimeout(id);
  }, [info]);

  const code = digits.join("");
  const complete = digits.every((d) => d.length === 1);

  const navigate = () => {
    clearPendingConfirmation();
    if (doneRef.current) return;
    doneRef.current = true;
    const dest = redirect;
    if (dest && typeof dest === "string" && dest.length > 0) {
      router.replace(dest as never);
    } else {
      router.replace("/(tabs)/");
    }
  };

  const verify = async (override?: string) => {
    if (verifying || doneRef.current) return;
    const submitted = override ?? code;
    if (submitted.length !== OTP_LENGTH) return;
    setError(null);
    setVerifying(true);
    try {
      const confirmation = getPendingConfirmation();
      if (!confirmation) {
        setError(language === "bn" ? "সেশন মেয়াদ শেষ। ফিরে যান।" : "Session expired. Go back and try again.");
        return;
      }
      await confirmation.confirm(submitted);
      navigate();
    } catch (err: unknown) {
      const errCode = (err as { code?: string })?.code ?? "";
      const messages: Record<string, string> = {
        "auth/code-expired": language === "bn" ? "কোড মেয়াদ শেষ। পুনরায় পাঠান।" : "Code expired. Please resend.",
        "auth/invalid-verification-code": language === "bn" ? "ভুল কোড।" : "Invalid code. Please try again.",
      };
      setError(messages[errCode] ?? (language === "bn" ? "যাচাই ব্যর্থ। আবার চেষ্টা করুন।" : "Verification failed. Please try again."));
      setDigits(Array(OTP_LENGTH).fill(""));
      inputs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const onChangeDigit = (i: number, v: string) => {
    if (verifying) return;
    const ch = v.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = ch;
    setDigits(next);
    if (error) setError(null);
    if (ch && i < OTP_LENGTH - 1) inputs.current[i + 1]?.focus();
    if (next.every((d) => d.length === 1)) verify(next.join(""));
  };

  const onKeyPress = (i: number, key: string) => {
    if (key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
  };

  const resend = async () => {
    if (seconds > 0 || resending) return;
    setResending(true);
    setError(null);
    // phone param looks like "+91 9800000000" — strip space for Firebase
    const rawPhone = (phone as string ?? "").replace(/\s/g, "");
    try {
      resetRecaptchaVerifier();
      // recaptchaVerifier auto-creates the container if missing (see lib/recaptchaVerifier.ts)
      const verifier = getOrCreateRecaptchaVerifier();
      const confirmation = await signInWithPhoneNumber(auth, rawPhone, verifier);
      setPendingConfirmation(confirmation);
      setSeconds(RESEND_COOLDOWN);
      setDigits(Array(OTP_LENGTH).fill(""));
      inputs.current[0]?.focus();
      setInfo(language === "bn" ? "নতুন কোড পাঠানো হয়েছে" : "New code sent!");
    } catch (err: unknown) {
      console.error("[otp] resend error:", err);
      resetRecaptchaVerifier();
      const errCode = (err as { code?: string })?.code ?? "";
      setError(
        errCode === "auth/too-many-requests"
          ? (language === "bn" ? "অনেক চেষ্টা। পরে করুন।" : "Too many attempts. Try later.")
          : (language === "bn" ? "পাঠাতে ব্যর্থ। ফিরে যান।" : "Failed to resend. Go back and try again.")
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <View
      style={[styles.wrap, { backgroundColor: colors.background, paddingTop: insets.top + 16 }]}
    >
      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={8}
          disabled={verifying}
        >
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {language === "bn" ? "কোড লিখুন" : "Enter the code"}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {language === "bn" ? "OTP পাঠানো হয়েছে " : "Code sent to "}
          <Text style={{ color: colors.foreground, fontFamily: "Inter_600SemiBold" }}>
            {phone}
          </Text>
        </Text>

        <View style={styles.cellRow}>
          {digits.map((d, i) => (
            <TextInput
              key={i}
              ref={(r) => { inputs.current[i] = r; }}
              value={d}
              onChangeText={(v) => onChangeDigit(i, v)}
              onKeyPress={({ nativeEvent }) => onKeyPress(i, nativeEvent.key)}
              keyboardType="number-pad"
              maxLength={1}
              editable={!verifying}
              selectTextOnFocus
              style={[
                styles.cell,
                {
                  backgroundColor: colors.card,
                  borderColor: error ? colors.destructive : d ? colors.primary : colors.border,
                  color: colors.foreground,
                  opacity: verifying ? 0.65 : 1,
                },
              ]}
            />
          ))}
        </View>

        {error ? (
          <View style={styles.statusRow}>
            <Feather name="alert-circle" size={14} color={colors.destructive} />
            <Text style={[styles.statusText, { color: colors.destructive }]}>{error}</Text>
          </View>
        ) : info ? (
          <View style={styles.statusRow}>
            <Feather name="check-circle" size={14} color="#16A34A" />
            <Text style={[styles.statusText, { color: "#16A34A" }]}>{info}</Text>
          </View>
        ) : (
          <Text style={[styles.hint, { color: colors.mutedForeground }]}>
            {language === "bn" ? "SMS থেকে কোডটি লিখুন" : "Enter the 6-digit code from your SMS"}
          </Text>
        )}

        <View style={styles.resendRow}>
          {resending ? (
            <View style={styles.inlineRow}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={[styles.resendText, { color: colors.mutedForeground }]}>
                {language === "bn" ? "পাঠানো হচ্ছে…" : "Sending…"}
              </Text>
            </View>
          ) : seconds > 0 ? (
            <Text style={[styles.resendText, { color: colors.mutedForeground }]}>
              {language === "bn" ? `${seconds}s পরে পুনরায় পাঠান` : `Resend in ${seconds}s`}
            </Text>
          ) : (
            <Pressable onPress={resend} hitSlop={8} disabled={verifying}>
              <Text style={[styles.resendText, { color: colors.primary }]}>
                {language === "bn" ? "নতুন কোড পাঠান" : "Resend code"}
              </Text>
            </Pressable>
          )}
        </View>

        <PrimaryButton
          label={
            verifying
              ? language === "bn" ? "যাচাই হচ্ছে…" : "Verifying…"
              : language === "bn" ? "যাচাই করুন" : "Verify"
          }
          onPress={() => verify()}
          disabled={!complete || verifying}
          loading={verifying}
          style={{ marginTop: 24 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16 },
  headerRow: { flexDirection: "row", alignItems: "center" },
  iconBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  body: { paddingTop: 28 },
  title: { fontFamily: "Inter_700Bold", fontSize: 24, letterSpacing: -0.4 },
  sub: { fontFamily: "Inter_500Medium", fontSize: 13, marginTop: 6 },
  cellRow: { flexDirection: "row", gap: 8, marginTop: 28 },
  cell: { flex: 1, height: 56, borderRadius: 14, borderWidth: 2, textAlign: "center", fontFamily: "Inter_700Bold", fontSize: 22 },
  statusRow: { marginTop: 14, flexDirection: "row", alignItems: "center", gap: 6 },
  statusText: { fontFamily: "Inter_500Medium", fontSize: 12, flexShrink: 1 },
  hint: { marginTop: 12, fontFamily: "Inter_500Medium", fontSize: 12 },
  resendRow: { marginTop: 16, minHeight: 22 },
  inlineRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  resendText: { fontFamily: "Inter_600SemiBold", fontSize: 13 },
});
