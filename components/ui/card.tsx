import * as React from "react";
import { Text, TextStyle, View, ViewStyle } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

interface CardHeaderProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

interface CardTitleProps {
  children: React.ReactNode;
  style?: TextStyle;
}

interface CardDescriptionProps {
  children: React.ReactNode;
  style?: TextStyle;
}

interface CardContentProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

interface CardFooterProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

const Card = React.forwardRef<View, CardProps>(( { children, style }, ref) => {
  const theme = useTheme();
  return (
    <View
      ref={ref}
      style={[
        {
          borderRadius: 12,
          borderWidth: 1,
          borderColor: theme.cardBorder,
          backgroundColor: theme.card,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
});
Card.displayName = "Card";

const CardHeader = React.forwardRef<View, CardHeaderProps>(
  ({ children, style }, ref) => (
    <View
      ref={ref}
      style={[
        { flexDirection: 'column', gap: 6, padding: 24 },
        style,
      ]}
    >
      {children}
    </View>
  )
);
CardHeader.displayName = "CardHeader";

const CardTitle = React.forwardRef<Text, CardTitleProps>(( { children, style }, ref) => {
  const theme = useTheme();
  return (
    <Text
      ref={ref}
      style={[
        { fontWeight: '600', fontSize: 20, color: theme.foreground, marginBottom: 2 },
        style,
      ]}
    >
      {children}
    </Text>
  );
});
CardTitle.displayName = "CardTitle";

const CardDescription = React.forwardRef<Text, CardDescriptionProps>(( { children, style }, ref) => {
  const theme = useTheme();
  return (
    <Text
      ref={ref}
      style={[
        { fontSize: 14, color: theme.muted, marginBottom: 2 },
        style,
      ]}
    >
      {children}
    </Text>
  );
});
CardDescription.displayName = "CardDescription";

const CardContent = React.forwardRef<View, CardContentProps>(
  ({ children, style }, ref) => (
    <View
      ref={ref}
      style={[
        { padding: 24, paddingTop: 0 },
        style,
      ]}
    >
      {children}
    </View>
  )
);
CardContent.displayName = "CardContent";

const CardFooter = React.forwardRef<View, CardFooterProps>(
  ({ children, style }, ref) => (
    <View
      ref={ref}
      style={[
        { flexDirection: 'row', alignItems: 'center', padding: 24, paddingTop: 0 },
        style,
      ]}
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
    CardHeaderProps,
    CardProps,
    CardTitleProps
  };

