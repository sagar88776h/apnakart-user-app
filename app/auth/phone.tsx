import { Feather } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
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
import {
  signInWithPhoneNumber,
  GoogleAuthProvider,
  signInWithRedirect,
} from "firebase/auth";

import { BrandMark } from "@/components/Brand";
import { PrimaryButton } from "@/components/PrimaryButton";
import { useApp } from "@/contexts/AppContext";
import { useFirebaseAuth } from "@/contexts/AuthContext";
import { useColors } from "@/hooks/useColors";
import { auth } from "@/lib/firebase";
import { setPendingConfirmation } from "@/lib/otpStore";
import {
  getOrCreateRecaptchaVerifier,
  resetRecaptchaVerifier,
} from "@/lib/recaptchaVerifier";

WebBrowser.maybeCompleteAuthSession();

export default function PhoneAuthScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ redirect?: string }>();
  const { language } = useApp();
  const { isSignedIn } = useFirebaseAuth();

  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const redirectedRef = useRef(false);

  const goHome = () => {
    if (redirectedRef.current) return;
    redirectedRef.current = true;
    const dest = params.redirect;
    if (dest && typeof dest === "string" && dest.length > 0) {
      router.replace(dest as never);
    } else {
      router.replace("/(tabs)/");
    }
  };

  // Redirect away if already signed in
  useEffect(() => {
    if (isSignedIn) goHome();
  }, [isSignedIn]);

  // Warm up RecaptchaVerifier after mount so it's ready when user taps Send OTP
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const t = setTimeout(() => {
      try {
        getOrCreateRecaptchaVerifier();
      } catch (e) {
        console.warn("[recaptcha] warm-up failed:", e);
      }
    }, 300);
    return () => clearTimeout(t);
  }, []);

  const digits = phone.replace(/\D/g, "");
  const valid = digits.length === 10 && /^[6-9]/.test(digits);

  const phoneHint = (): string | null => {
    if (!digits) return null;
    if (!/^[6-9]/.test(digits))
      return language === "bn"
        ? "ভারতীয় নম্বর ৬-৯ দিয়ে শুরু হয়"
        : "Indian numbers start with 6, 7, 8 or 9";
    if (digits.length < 10) {
      const rem = 10 - digits.length;
      return language === "bn"
        ? `${rem}টি অঙ্ক বাকি`
        : `${rem} more digit${rem === 1 ? "" : "s"}`;
    }
    return null;
  };

  const sendOtp = async () => {
    if (!valid || sending) return;
    setError(null);
    setSending(true);
    try {
      const verifier = getOrCreateRecaptchaVerifier();
      const confirmation = await signInWithPhoneNumber(
        auth,
        `+91${digits}`,
        verifier
      );
      setPendingConfirmation(confirmation);
      router.push(
        `/auth/otp?phone=${encodeURIComponent("+91 " + digits)}&redirect=${encodeURIComponent(params.redirect ?? "")}`
      );
    } catch (err: unknown) {
      console.error("[otp] send error:", err);
      resetRecaptchaVerifier();
      const code = (err as { code?: string })?.code ?? "";
      const messages: Record<string, string> = {
        "auth/invalid-phone-number": language === "bn" ? "অবৈধ ফোন নম্বর।" : "Invalid phone number.",
        "auth/too-many-requests": language === "bn" ? "অনেক চেষ্টা। পরে আবার করুন।" : "Too many attempts. Try again later.",
        "auth/quota-exceeded": language === "bn" ? "SMS কোটা শেষ।" : "SMS quota exceeded.",
        "auth/operation-not-allowed": language === "bn" ? "ফোন অথ সক্রিয় নয়।" : "Phone auth not enabled in Firebase Console.",
        "auth/captcha-check-failed": language === "bn" ? "reCAPTCHA ব্যর্থ। রিফ্রেশ করুন।" : "reCAPTCHA failed. Please refresh.",
        "auth/internal-error": language === "bn" ? "reCAPTCHA ব্যর্থ। রিফ্রেশ করুন।" : "reCAPTCHA failed. Please refresh.",
        "auth/app-not-authorized": language === "bn" ? "ডোমেন অনুমোদিত নয়।" : "Domain not authorized. Add it in Firebase Console → Auth → Authorized domains.",
      };
      setError(
        messages[code] ??
          (language === "bn"
            ? "OTP পাঠাতে ব্যর্থ। আবার চেষ্টা করুন।"
            : "Failed to send OTP. Please try again.")
      );
    } finally {
      setSending(false);
    }
  };

  const continueWithGoogle = async () => {
    if (Platform.OS !== "web") {
      // Google OAuth requires a browser; on native tell user to use phone OTP
      setError(
        language === "bn"
          ? "Google লগইন শুধুমাত্র ওয়েব সংস্করণে কাজ করে।"
          : "Google sign-in works on web. Use phone OTP on the mobile app."
      );
      return;
    }
    setGoogleLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      // signInWithRedirect is more reliable than signInWithPopup inside iframes
      // (Replit preview, WebView). AuthContext calls getRedirectResult() on mount
      // to pick up the result when the page reloads after the redirect.
      await signInWithRedirect(auth, provider);
      // Page navigates away — loading state stays until redirect completes
    } catch (err: unknown) {
      console.error("[google] redirect error:", err);
      setError(
        language === "bn"
          ? "Google লগইন ব্যর্থ হয়েছে।"
          : "Google sign-in failed. Please try again."
      );
      setGoogleLoading(false);
    }
  };

  const inlineHint = error ?? phoneHint();
  const isError = !!error;

  return (
    <View
      style={[
        styles.wrap,
        { backgroundColor: colors.background, paddingTop: insets.top + 16 },
      ]}
    >
      {/* Invisible reCAPTCHA anchor — must be in DOM before verifier is created */}
      {Platform.OS === "web" && <div id="recaptcha-container" />}

      <View style={styles.headerRow}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.iconBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
          hitSlop={8}
        >
          <Feather name="x" size={20} color={colors.foreground} />
        </Pressable>
        <BrandMark size="sm" />
        <View style={{ width: 40 }} />
      </View>

      <View style={styles.body}>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {language === "bn" ? "মোবাইল নম্বর লিখুন" : "Enter your mobile number"}
        </Text>
        <Text style={[styles.sub, { color: colors.mutedForeground }]}>
          {language === "bn"
            ? "আপনার নম্বরে একটি OTP পাঠানো হবে"
            : "We'll send a one-time code via SMS"}
        </Text>

        <View
          style={[
            styles.inputRow,
            {
              backgroundColor: colors.card,
              borderColor: isError ? colors.destructive : colors.border,
            },
          ]}
        >
          <Text style={[styles.prefix, { color: colors.foreground }]}>+91</Text>
          <View style={[styles.sep, { backgroundColor: colors.border }]} />
          <TextInput
            value={phone}
            onChangeText={(v) => {
              setPhone(v.replace(/\D/g, "").slice(0, 10));
              if (error) setError(null);
            }}
            keyboardType="number-pad"
            placeholder="98000 00000"
            placeholderTextColor={colors.mutedForeground}
            style={[styles.phoneInput, { color: colors.foreground }]}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={sendOtp}
            editable={!sending && !googleLoading}
          />
        </View>

        {inlineHint ? (
          <View style={styles.hintRow}>
            {isError && <Feather name="alert-circle" size={13} color={colors.destructive} />}
            <Text
              style={[
                styles.hintText,
                { color: isError ? colors.destructive : colors.mutedForeground },
              ]}
            >
              {inlineHint}
            </Text>
          </View>
        ) : null}

        <PrimaryButton
          label={
            sending
              ? language === "bn" ? "পাঠানো হচ্ছে…" : "Sending…"
              : language === "bn" ? "OTP পাঠান" : "Send OTP"
          }
          onPress={sendOtp}
          disabled={!valid || sending || googleLoading}
          loading={sending}
          style={{ marginTop: 18 }}
        />

        <View style={styles.orRow}>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <Text style={[styles.orText, { color: colors.mutedForeground }]}>or</Text>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
        </View>

        <Pressable
          onPress={continueWithGoogle}
          disabled={sending || googleLoading}
          style={({ pressed }) => [
            styles.googleBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: sending || googleLoading ? 0.55 : pressed ? 0.8 : 1,
            },
          ]}
        >
          {googleLoading ? (
            <ActivityIndicator size="small" color={colors.foreground} />
          ) : (
            <>
              <View style={styles.gIcon}>
                <Text style={styles.gLetter}>G</Text>
              </View>
              <Text style={[styles.googleLabel, { color: colors.foreground }]}>
                Continue with Google
              </Text>
            </>
          )}
        </Pressable>

        <Text style={[styles.terms, { color: colors.mutedForeground }]}>
          By continuing you agree to our Terms & Privacy Policy
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16 },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  iconBtn: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  body: { paddingTop: 28 },
  title: { fontFamily: "Inter_700Bold", fontSize: 24, letterSpacing: -0.4 },
  sub: { fontFamily: "Inter_500Medium", fontSize: 13, marginTop: 6 },
  inputRow: { flexDirection: "row", alignItems: "center", height: 56, borderRadius: 14, borderWidth: 1, paddingHorizontal: 14, marginTop: 24 },
  prefix: { fontFamily: "Inter_700Bold", fontSize: 16 },
  sep: { width: 1, height: 28, marginHorizontal: 12 },
  phoneInput: { flex: 1, fontFamily: "Inter_600SemiBold", fontSize: 18, letterSpacing: 1, paddingVertical: 0 },
  hintRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8, minHeight: 16 },
  hintText: { fontFamily: "Inter_500Medium", fontSize: 12, flexShrink: 1 },
  orRow: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 28 },
  line: { flex: 1, height: 1 },
  orText: { fontFamily: "Inter_500Medium", fontSize: 12 },
  googleBtn: { height: 54, borderRadius: 14, borderWidth: 1.5, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 16 },
  gIcon: { width: 24, height: 24, borderRadius: 6, backgroundColor: "#FFF", borderWidth: 1, borderColor: "#EAEAEA", alignItems: "center", justifyContent: "center" },
  gLetter: { fontFamily: "Inter_700Bold", color: "#4285F4", fontSize: 15 },
  googleLabel: { fontFamily: "Inter_700Bold", fontSize: 15 },
  terms: { fontFamily: "Inter_400Regular", fontSize: 11, textAlign: "center", marginTop: 28 },
});
