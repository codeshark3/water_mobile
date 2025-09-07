import * as React from "react";
import { Pressable, Text, TextStyle, ViewStyle, useColorScheme } from "react-native";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button = React.forwardRef<React.ComponentRef<typeof Pressable>, ButtonProps>(
  ({ 
    children, 
    onPress, 
    disabled = false, 
    variant = "primary", 
    size = "md",
    style,
    textStyle
  }, ref) => {
    const scheme = useColorScheme();
    const isDark = scheme === 'dark';
    const getButtonStyle = (): ViewStyle => {
      let backgroundColor = '#2563eb';
      let borderColor = 'transparent';
      let borderWidth = 0;
      if (variant === 'secondary') backgroundColor = '#e5e7eb';
      if (variant === 'outline') {
        backgroundColor = 'transparent';
        borderColor = '#d1d5db';
        borderWidth = 1;
      }
      if (variant === 'ghost') backgroundColor = 'transparent';
      if (variant === 'destructive') backgroundColor = '#ef4444';
      let paddingVertical = 12, paddingHorizontal = 20;
      if (size === 'sm') { paddingVertical = 8; paddingHorizontal = 12; }
      if (size === 'lg') { paddingVertical = 16; paddingHorizontal = 28; }
      return {
        backgroundColor,
        borderColor,
        borderWidth,
        borderRadius: 8,
        opacity: disabled ? 0.5 : 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical,
        paddingHorizontal,
        ...style
      };
    };
    const getTextStyle = (): TextStyle => {
      let color = '#fff';
      if (!isDark) {
        if (variant === 'secondary' || variant === 'outline' || variant === 'ghost') color = '#111827';
        if (variant === 'destructive') color = '#fff';
      } else {
        // Dark mode: force white text for all variants
        color = '#fff';
      }
      let fontSize = 16;
      if (size === 'sm') fontSize = 14;
      if (size === 'lg') fontSize = 18;
      return {
        color,
        fontWeight: '600',
        fontSize,
        ...textStyle
      };
    };
    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        disabled={disabled}
        style={getButtonStyle()}
      >
        {typeof children === 'string' ? (
          <Text style={getTextStyle()}>{children}</Text>
        ) : (
          children
        )}
      </Pressable>
    );
  }
);
Button.displayName = "Button";

export { Button };
export type { ButtonProps, ButtonSize, ButtonVariant };

