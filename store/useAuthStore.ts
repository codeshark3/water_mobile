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

          // Make API call to authenticate
          const response = await fetch(`${getApiBaseUrl()}/api/mobile-auth/login`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
          });

          const data = await response.json();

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

          // Make API call to register
          const response = await fetch(`${getApiBaseUrl()}/api/mobile-auth/register`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password, name }),
          });

          const data = await response.json();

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
