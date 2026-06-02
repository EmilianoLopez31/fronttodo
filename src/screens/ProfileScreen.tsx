import { useEffect, useState } from "react";
import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../contexts/AuthContext";
import { fetchUserProfile } from "../services/user";
import { AUTH_TOKEN_KEY, LAST_API_401_KEY, LAST_AUTH_ATTEMPT_KEY } from "../constants";
import type { UserProfile } from "../types";

const base64Decode = (input: string) => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
  let str = input.replace(/=+$/, "");
  let output = "";
  let buffer = 0;
  let bits = 0;

  if (str.length % 4 === 1) {
    return "";
  }

  for (let i = 0; i < str.length; i += 1) {
    const ch = chars.indexOf(str.charAt(i));
    if (ch === -1) continue;
    buffer = (buffer << 6) | ch;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      output += String.fromCharCode((buffer >> bits) & 0xff);
    }
  }

  return output;
};

const decodeJwt = (token: string) => {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + (4 - (base64.length % 4)) % 4, "=");
    const decoded = base64Decode(padded);
    return JSON.parse(
      decodeURIComponent(
        decoded
          .split("")
          .map((c: string) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      )
    );
  } catch {
    return null;
  }
};

const ProfileScreen = () => {
  const { authState, logout } = useAuth();
  const navigation = useNavigation<any>();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [storedToken, setStoredToken] = useState<string | null>(null);
  const [tokenClaims, setTokenClaims] = useState<Record<string, unknown> | null>(null);
  const [lastApi401, setLastApi401] = useState<string | null>(null);
  const [apiMessage, setApiMessage] = useState<string | null>(null);
  const [lastAuthAttempt, setLastAuthAttempt] = useState<string | null>(null);

  useEffect(() => {
    if (!authState.loading && !authState.token) {
      navigation.replace("Login");
      return;
    }

    const loadProfile = async () => {
      try {
        const response = await fetchUserProfile();
        setProfile(response.data);
        setApiMessage(`OK ${response.status}`);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "No se pudo cargar el perfil.";
        setError(msg);
        setApiMessage(`ERROR ${err.response?.status || "?"}`);
      } finally {
        setIsLoading(false);
      }
    };

    if (authState.token) {
      loadProfile();
    }
  }, [authState, navigation]);

  useEffect(() => {
    const loadDebug = async () => {
      const t = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      const last = await AsyncStorage.getItem(LAST_API_401_KEY);
      const lastAuth = await AsyncStorage.getItem(LAST_AUTH_ATTEMPT_KEY);
      setStoredToken(t);
      setLastApi401(last);
      setLastAuthAttempt(lastAuth);
      setTokenClaims(t ? decodeJwt(t) : null);
    };

    loadDebug();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigation.replace("Login");
  };

  if (authState.loading || isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>{error}</Text>
        <Button title="Volver al inicio" onPress={() => navigation.navigate("Dashboard")} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Perfil de usuario</Text>
          <Text style={styles.subtitle}>Datos del usuario autenticado.</Text>
        </View>
        <Button title="Volver al inicio" onPress={() => navigation.navigate("Dashboard")} />
      </View>
      <View style={styles.card}>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Nombre completo</Text>
          <Text style={styles.fieldValue}>{profile?.fullName ?? "-"}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Email</Text>
          <Text style={styles.fieldValue}>{profile?.email ?? "-"}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Rol</Text>
          <Text style={styles.fieldValue}>{profile?.role ?? "-"}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Firebase UUID</Text>
          <Text style={styles.fieldValue}>{profile?.firebaseUuid ?? "-"}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Token almacenado (parcial)</Text>
          <Text style={styles.fieldValue}>{storedToken ? `${storedToken.slice(0, 32)}...` : "(no hay token)"}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Último 401 (debug)</Text>
          <Text style={styles.fieldValue}>{lastApi401 ?? "(ninguno)"}</Text>
        </View>
        <View style={styles.field}>
          <Text style={styles.fieldLabel}>Último intento auth (debug)</Text>
          <Text style={styles.fieldValue}>{lastAuthAttempt ?? "(ninguno)"}</Text>
        </View>
        {tokenClaims ? (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Token JWT claims</Text>
            <Text style={styles.fieldValue}>{`iss: ${tokenClaims.iss ?? "-"}`}</Text>
            <Text style={styles.fieldValue}>{`aud: ${tokenClaims.aud ?? "-"}`}</Text>
            <Text style={styles.fieldValue}>{`sub: ${tokenClaims.sub ?? "-"}`}</Text>
            <Text style={styles.fieldValue}>{`exp: ${tokenClaims.exp ?? "-"}`}</Text>
          </View>
        ) : null}
        {apiMessage ? (
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Última respuesta API</Text>
            <Text style={styles.fieldValue}>{apiMessage}</Text>
          </View>
        ) : null}
      </View>
      <View style={{ marginBottom: 12 }}>
        <Button
          title="Reintentar petición de perfil"
          onPress={async () => {
            setIsLoading(true);
            setError("");
            try {
              const res = await fetchUserProfile();
              setProfile(res.data);
              setApiMessage(`OK ${res.status}`);
            } catch (e: any) {
              setError(e.response?.data?.message || e.message || "Error");
              setApiMessage(`ERROR ${e.response?.status || "?"}`);
            } finally {
              setIsLoading(false);
              const last = await AsyncStorage.getItem(LAST_API_401_KEY);
              setLastApi401(last);
            }
          }}
        />
      </View>
      <View style={{ marginBottom: 12 }}>
        <Button
          title="Borrar info 401"
          onPress={async () => {
            await AsyncStorage.removeItem(LAST_API_401_KEY);
            setLastApi401(null);
          }}
        />
      </View>
      <View style={styles.logoutButton}>
        <Button title="Cerrar sesión" color="#dc2626" onPress={handleLogout} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 24,
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 8,
    color: "#4b5563",
    marginBottom: 24,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
    marginBottom: 24,
  },
  field: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontWeight: "600",
    marginBottom: 4,
  },
  fieldValue: {
    color: "#374151",
  },
  logoutButton: {
    marginTop: 12,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  error: {
    color: "#dc2626",
    marginBottom: 16,
  },
});

export default ProfileScreen;
