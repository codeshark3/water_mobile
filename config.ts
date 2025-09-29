export const API_BASE_URL = "http://192.168.25.153:3000";
// export const API_BASE_URL = "https://waterfrontend.vercel.app";
// Optionally override via Expo env at build time
export const getApiBaseUrl = () => {
  // @ts-ignore - Expo may inject env vars at runtime
  const envUrl = process?.env?.EXPO_PUBLIC_API_BASE_URL as string | undefined;
  return envUrl && envUrl.length > 0 ? envUrl : API_BASE_URL;
}; 