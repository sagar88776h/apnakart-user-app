import React, { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  getRedirectResult,
  signOut as fbSignOut,
  type User,
} from "firebase/auth";
import { Platform } from "react-native";
import { auth } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  isLoaded: boolean;
  isSignedIn: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // On web, check for redirect result from signInWithRedirect (Google flow)
    // This must run before onAuthStateChanged so the user is already set
    if (Platform.OS === "web") {
      getRedirectResult(auth).catch(() => {
        // Silently ignore — no redirect was in progress
      });
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setIsLoaded(true);
    });
    return unsubscribe;
  }, []);

  const signOut = async () => {
    await fbSignOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, isLoaded, isSignedIn: !!user, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useFirebaseAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useFirebaseAuth must be used inside AuthProvider");
  return ctx;
}
