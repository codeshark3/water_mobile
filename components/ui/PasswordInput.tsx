import React, { useState } from "react";
import { TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppInput from "./AppInput";

interface PasswordInputProps {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  containerStyle?: any;
  style?: any;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  autoComplete?: "password" | "new-password" | "current-password";
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  label = "Password",
  value,
  onChangeText,
  placeholder = "Enter your password",
  error,
  containerStyle,
  style,
  autoCapitalize = "none",
  autoCorrect = false,
  autoComplete = "password",
  ...props
}) => {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const togglePasswordVisibility = () => {
    setIsPasswordVisible(!isPasswordVisible);
  };

  return (
    <View className="w-full mb-4" style={containerStyle}>
      <AppInput
        label={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        error={error}
        style={style}
        secureTextEntry={!isPasswordVisible}
        autoCapitalize={autoCapitalize}
        autoCorrect={autoCorrect}
        autoComplete={autoComplete}
        rightAdornment={
          <TouchableOpacity
            onPress={togglePasswordVisibility}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel={isPasswordVisible ? "Hide password" : "Show password"}
          >
            {isPasswordVisible ? (
              <Ionicons name="eye-off" size={20} color="#6B7280" />
            ) : (
              <Ionicons name="eye" size={20} color="#6B7280" />
            )}
          </TouchableOpacity>
        }
        {...props}
      />
    </View>
  );
};

export default PasswordInput;
