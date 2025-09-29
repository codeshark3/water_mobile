import React from "react";
import {
  Text,
  TextInputProps,
  View,
  useColorScheme,
} from "react-native";
import { Input } from "~/components/ui/input";
import { cn } from "~/lib/utils";

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  containerStyle?: any;
  rightAdornment?: React.ReactNode;
}
const AppInput: React.FC<AppInputProps> = ({
  label,
  error,
  containerStyle,
  style,
  rightAdornment,
  ...props
}) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const labelColor = isDark ? '#9CA3AF' : '#6B7280';
  const borderColor = error ? '#ef4444' : (isDark ? '#374151' : '#d1d5db');
  const bgColor = isDark ? '#111827' : '#ffffff';
  const textColor = isDark ? '#E5E7EB' : '#111827';
  const placeholderColor = isDark ? '#6B7280' : '#9CA3AF';

  return (
    <View className="w-full mb-4" style={containerStyle}>
      {label && (
        <Text
          style={{ color: labelColor }}
          className={cn(
            "text-sm font-medium mb-2"
          )}
        >
          {label}
        </Text>
      )}
      <View className="relative">
        <Input
          className={cn(
            'w-full h-10 rounded-md px-3 text-sm',
            rightAdornment && 'pr-10'
          )}
          style={{ backgroundColor: bgColor, color: textColor, borderColor, ...(style as object) }}
          placeholderTextColor={placeholderColor}
          {...props}
        />
        {rightAdornment && (
          <View
            pointerEvents="box-none"
            className="absolute right-3 top-1/2 -translate-y-1/2"
          >
            {rightAdornment}
          </View>
        )}
      </View>
      {error && <Text style={{ color: '#ef4444' }} className="text-sm mt-1">{error}</Text>}
    </View>
  );
};

export default AppInput;
