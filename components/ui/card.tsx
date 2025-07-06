import * as React from "react";
import { Text, TextStyle, View, ViewStyle } from "react-native";
import { cn } from "~/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

interface CardHeaderProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
  style?: TextStyle;
}

interface CardDescriptionProps {
  children: React.ReactNode;
  className?: string;
  style?: TextStyle;
}

interface CardContentProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

interface CardFooterProps {
  children: React.ReactNode;
  className?: string;
  style?: ViewStyle;
}

const Card = React.forwardRef<View, CardProps>(
  ({ children, className, style }, ref) => (
    <View
      ref={ref}
      className={cn(
        "rounded-lg border border-gray-200 bg-white shadow-sm",
        className
      )}
      style={style}
    >
      {children}
    </View>
  )
);
Card.displayName = "Card";

const CardHeader = React.forwardRef<View, CardHeaderProps>(
  ({ children, className, style }, ref) => (
    <View
      ref={ref}
      className={cn("flex flex-col space-y-2 p-6", className)}
      style={style}
    >
      {children}
    </View>
  )
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<Text, CardTitleProps>(
  ({ children, className, style }, ref) => (
    <Text
      ref={ref}
      className={cn(
        "text-xl font-semibold text-gray-900 leading-tight",
        className
      )}
      style={style}
    >
      {children}
    </Text>
  )
);
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<Text, CardDescriptionProps>(
  ({ children, className, style }, ref) => (
    <Text
      ref={ref}
      className={cn("text-sm text-gray-600", className)}
      style={style}
    >
      {children}
    </Text>
  )
);
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<View, CardContentProps>(
  ({ children, className, style }, ref) => (
    <View 
      ref={ref} 
      className={cn("p-6 pt-0", className)} 
      style={style}
    >
      {children}
    </View>
  )
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<View, CardFooterProps>(
  ({ children, className, style }, ref) => (
    <View
      ref={ref}
      className={cn("flex flex-row items-center p-6 pt-0", className)}
      style={style}
    >
      {children}
    </View>
  )
);
CardFooter.displayName = "CardFooter";

export {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
};

  export type {
    CardContentProps,
    CardDescriptionProps,
    CardFooterProps,
    CardHeaderProps, CardProps, CardTitleProps
  };

