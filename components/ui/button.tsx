import * as React from "react";
import { Pressable, Text, TextStyle, ViewStyle } from "react-native";
import { cn } from "~/lib/utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button = React.forwardRef<React.ElementRef<typeof Pressable>, ButtonProps>(
  ({ 
    children, 
    onPress, 
    disabled = false, 
    variant = "primary", 
    size = "md",
    className,
    style,
    textStyle
  }, ref) => {
    
    const getButtonClasses = (): string => {
      const baseClasses = "flex items-center justify-center rounded-md";
      
      const variantClasses = {
        primary: "bg-blue-500 active:bg-blue-600",
        secondary: "bg-gray-200 active:bg-gray-300",
        outline: "border border-gray-300 bg-transparent active:bg-gray-50",
        ghost: "bg-transparent active:bg-gray-100",
        destructive: "bg-red-500 active:bg-red-600"
      };
      
      const sizeClasses = {
        sm: "px-3 py-2",
        md: "px-4 py-3",
        lg: "px-6 py-4"
      };
      
      const disabledClasses = disabled ? "opacity-50" : "";
      
      return cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        disabledClasses,
        className
      );
    };
    
    const getTextClasses = (): string => {
      const baseTextClasses = "font-medium text-center";
      
      const variantTextClasses = {
        primary: "text-white",
        secondary: "text-gray-900",
        outline: "text-gray-900",
        ghost: "text-gray-900",
        destructive: "text-white"
      };
      
      const sizeTextClasses = {
        sm: "text-sm",
        md: "text-base",
        lg: "text-lg"
      };
      
      return cn(
        baseTextClasses,
        variantTextClasses[variant],
        sizeTextClasses[size]
      );
    };

    return (
      <Pressable
        ref={ref}
        onPress={onPress}
        disabled={disabled}
        className={getButtonClasses()}
        style={style}
      >
        {typeof children === 'string' ? (
          <Text className={getTextClasses()} style={textStyle}>
            {children}
          </Text>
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

