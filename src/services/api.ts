import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";
import { API_BASE_URL, AUTH_TOKEN_KEY, LAST_API_401_KEY } from "../constants";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      const existingHeaders = config.headers as Record<string, string> | undefined;
      config.headers = {
        ...(existingHeaders || {}),
        Authorization: `Bearer ${token}`,
      } as any;
    }
  } catch {
    // ignore storage errors and continue without token
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    try {
      const status = error?.response?.status;
      if (status === 401) {
        const stored = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
        const info = {
          url: error?.config?.url,
          method: error?.config?.method,
          authorizationHeader:
            error?.config?.headers?.Authorization || error?.config?.headers?.authorization,
          storedTokenPresent: !!stored,
          timestamp: new Date().toISOString(),
        };

        try {
          await AsyncStorage.setItem(LAST_API_401_KEY, JSON.stringify(info));
        } catch {
          // ignore storage failures
        }

        console.warn("API 401 Unauthorized:", info);

        try {
          Alert.alert(
            "No autorizado",
            "La petición fue rechazada por el servidor. Abre Perfil > Ultimo 401 para más detalles.",
            [{ text: "OK" }]
          );
        } catch (e) {
          // ignore alert failures
        }
      }
    } catch (e) {
      // noop
    }

    return Promise.reject(error);
  }
);

export default api;
