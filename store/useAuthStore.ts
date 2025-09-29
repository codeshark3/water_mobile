import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { getApiBaseUrl } from "~/config";

// Define the AuthStore type
type User = {
  id: string;
  email: string;
  name: string;
  role?: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
} | null;

type AuthState = {
  user: User;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
};

// Create Zustand store with AsyncStorage persistence
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null, // Initial state
      isLoading: false,

      login: async (email: string, password: string) => {
        try {
          set({ isLoading: true });

          // Validate email/password
          if (!email || !password) {
            throw new Error("Email and password are required");
          }

          const base = getApiBaseUrl();
          const url = `${base}/api/mobile-auth/login`;
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 15000);
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
            signal: controller.signal,
          }).catch((e) => {
            throw new Error('Network request failed');
          });
          clearTimeout(timeout);

          let data: any;
          try {
            data = await response.json();
          } catch (parseError) {
            console.error('JSON parse error:', parseError);
            console.error('Response status:', response.status);
            console.error('Response headers:', response.headers);
            throw new Error(`Server returned invalid JSON (status: ${response.status})`);
          }

          if (!response.ok || !data.success) {
            throw new Error(data.error || 'Login failed');
          }

          // Set user data
          set({
            user: data.user,
            isLoading: false,
          });

          router.replace("/");
          return true;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      register: async (email: string, password: string, name: string) => {
        try {
          set({ isLoading: true });

          // Validate inputs
          if (!email || !password || !name) {
            throw new Error("All fields are required");
          }

          const base = getApiBaseUrl();
          const url = `${base}/api/mobile-auth/register`;
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 15000);
          const response = await fetch(url, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password, name }),
            signal: controller.signal,
          }).catch(() => {
            throw new Error('Network request failed');
          });
          clearTimeout(timeout);

          let data: any;
          try {
            data = await response.json();
          } catch {
            throw new Error('Invalid response from server');
          }

          if (!response.ok || !data.success) {
            throw new Error(data.error || 'Registration failed');
          }

          // Set user data
          set({
            user: data.user,
            isLoading: false,
          });

          router.replace("/");
          return true;
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => set({ user: null }), // Remove user on logout
    }),
    {
      name: "auth-storage", // Key for AsyncStorage
      storage: createJSONStorage(() => AsyncStorage), // Persistent storage
    }
  )
);
