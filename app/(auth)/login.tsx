import { Link } from "expo-router";
import React, { useState } from "react";
import { Image, Text, View } from "react-native";
import AppInput from "~/components/ui/AppInput";
import PasswordInput from "~/components/ui/PasswordInput";
import { Button } from "~/components/ui/button";
import Screen from "~/components/ui/Screen";
import AppText from "~/components/ui/AppText";

import { useAuthStore } from "~/store/useAuthStore";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, isLoading } = useAuthStore();

  const handleLogin = async () => {
    try {
      setError("");
      await login(email, password);
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err.message || "Invalid email or password");
    }
  };

  return (
    <Screen>
      <View className="flex-1 p-4 justify-center">
        <Image
          source={require("~/assets/images/icon.png")}
          className="w-24 h-24 self-center mb-6"
        />
        <AppText className="text-2xl font-bold mb-6 text-center">Login</AppText>

        {error && (
          <AppText color="danger" className="text-red-500 mb-4 text-center">{error}</AppText>
        )}

        <AppInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <PasswordInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
        />

        <Button
          variant="primary"
          size="lg"
          onPress={handleLogin}
          disabled={isLoading}
        >
       
            {isLoading ? "Loading..." : "Login"}
       
        </Button>

        <Link href="/(auth)/register" className="mt-4 self-center">
          <AppText color="muted" className="text-gray-600">Don't have an account? Sign up</AppText>
        </Link>
      </View>
    </Screen>
  );
}
