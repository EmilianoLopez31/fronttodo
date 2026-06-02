import "dotenv/config";

export default ({ config }) => {
  return {
    ...config,
    extra: {
      apiBaseUrlWeb: process.env.API_BASE_URL_WEB ?? "http://localhost:8080",
      apiBaseUrlAndroidEmulator:
        process.env.API_BASE_URL_ANDROID_EMULATOR ?? "http://10.0.2.2:8080",
      apiBaseUrlDevice: process.env.API_BASE_URL_DEVICE ?? "http://192.168.0.100:8080",
    },
  };
};
