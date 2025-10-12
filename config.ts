export const API_BASE_URL = "http://192.168.65.153:3000";
// export const API_BASE_URL = "https://waterfrontend.vercel.app";

// Feature flags
export const ENABLE_MULTI_IMAGE_UPLOAD = false; // set true to re-enable 4-image flow

// Optionally override via Expo env at build time
export const getApiBaseUrl = () => {
	// @ts-ignore - Expo may inject env vars at runtime
	const envUrl = process?.env?.EXPO_PUBLIC_API_BASE_URL as string | undefined;
	return envUrl && envUrl.length > 0 ? envUrl : API_BASE_URL;
}; 