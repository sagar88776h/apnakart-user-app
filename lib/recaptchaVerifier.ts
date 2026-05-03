import { RecaptchaVerifier, type ApplicationVerifier } from "firebase/auth";
import { auth } from "@/lib/firebase";

let instance: ApplicationVerifier | null = null;

/**
 * Returns the cached RecaptchaVerifier or creates a fresh one.
 * Requires a div with id="recaptcha-container" to exist in the DOM.
 * Safe to call multiple times — reuses the same instance until reset.
 */
export function getOrCreateRecaptchaVerifier(): ApplicationVerifier {
  if (instance) return instance;

  if (typeof document === "undefined") {
    throw new Error("[recaptcha] Not in a browser environment.");
  }

  // Create the container if it doesn't exist yet (covers OTP resend screen)
  let el = document.getElementById("recaptcha-container");
  if (!el) {
    el = document.createElement("div");
    el.id = "recaptcha-container";
    document.body.appendChild(el);
  }

  instance = new RecaptchaVerifier(auth, el, {
    size: "invisible",
    callback: () => {},
    "expired-callback": () => {
      instance = null;
    },
  });
  return instance;
}

export function resetRecaptchaVerifier(): void {
  instance = null;
}
