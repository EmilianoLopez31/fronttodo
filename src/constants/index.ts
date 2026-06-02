import Constants from "expo-constants";
import { Platform } from "react-native";

const extra =
  (Constants.expoConfig?.extra ?? Constants.manifest?.extra ?? {}) as {
    apiBaseUrlWeb?: string;
    apiBaseUrlAndroidEmulator?: string;
    apiBaseUrlDevice?: string;
  };

const webUrl = extra.apiBaseUrlWeb ?? "http://localhost:8080";
const androidEmulatorUrl = extra.apiBaseUrlAndroidEmulator ?? "http://10.0.2.2:8080";
const deviceUrl = extra.apiBaseUrlDevice ?? androidEmulatorUrl;

const getApiBaseUrl = () => {
  if (Platform.OS === "android") {
    return Constants.isDevice ? deviceUrl : androidEmulatorUrl;
  }

  if (Platform.OS === "ios") {
    return Constants.isDevice ? deviceUrl : webUrl;
  }

  return webUrl;
};

export const API_BASE_URL = getApiBaseUrl();
export const AUTH_TOKEN_KEY = "token";
export const LAST_API_401_KEY = "LAST_API_401";
export const LAST_AUTH_ATTEMPT_KEY = "LAST_AUTH_ATTEMPT";
