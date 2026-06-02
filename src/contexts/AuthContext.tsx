import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "../services/firebase";
import { AUTH_TOKEN_KEY, LAST_AUTH_ATTEMPT_KEY } from "../constants";

type AuthState = {
  token?: string;
  user?: { uid: string; email: string | null };
  loading: boolean;
};

interface AuthContextValue {
  authState: AuthState;
  login: (token: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [authState, setAuthState] = useState<AuthState>({
    token: undefined,
    user: undefined,
    loading: true,
  });

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedToken = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        await AsyncStorage.setItem(
          LAST_AUTH_ATTEMPT_KEY,
          JSON.stringify({ type: "restore", present: !!storedToken, timestamp: new Date().toISOString() })
        );
        setAuthState({
          token: storedToken || undefined,
          user: undefined,
          loading: false,
        });
      } catch (e) {
        setAuthState({ token: undefined, user: undefined, loading: false });
      }
    };

    restoreSession();

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          const frontendToken = await user.getIdToken();
          await AsyncStorage.setItem(AUTH_TOKEN_KEY, frontendToken);
          await AsyncStorage.setItem(
            LAST_AUTH_ATTEMPT_KEY,
            JSON.stringify({ type: "onAuthStateChanged", present: true, timestamp: new Date().toISOString() })
          );
          setAuthState({
            token: frontendToken,
            user: { uid: user.uid, email: user.email },
            loading: false,
          });
        } else {
          await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
          await AsyncStorage.setItem(
            LAST_AUTH_ATTEMPT_KEY,
            JSON.stringify({ type: "onAuthStateChanged", present: false, timestamp: new Date().toISOString() })
          );
          setAuthState({ token: undefined, user: undefined, loading: false });
        }
      } catch (e) {
        // ignore
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (newToken: string) => {
    try {
      await AsyncStorage.setItem(AUTH_TOKEN_KEY, newToken);
      await AsyncStorage.setItem(
        LAST_AUTH_ATTEMPT_KEY,
        JSON.stringify({ type: "manualLogin", present: true, timestamp: new Date().toISOString() })
      );
    } catch (e) {
      await AsyncStorage.setItem(LAST_AUTH_ATTEMPT_KEY, JSON.stringify({ type: "manualLogin", present: false }));
    }

    setAuthState((current) => ({
      ...current,
      token: newToken,
      loading: false,
    }));
  };

  const logout = async () => {
    await signOut(auth);
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    setAuthState({ token: undefined, user: undefined, loading: false });
  };

  const value = useMemo(() => ({ authState, login, logout }), [authState]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
