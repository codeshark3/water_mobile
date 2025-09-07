import React from "react";
import { Text, type TextProps } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";

type ColorKey =
  | "foreground"
  | "muted"
  | "primary"
  | "danger"
  | "success"
  | "white"
  | "black";

export type AppTextProps = TextProps & {
  color?: ColorKey;
};

export default function AppText({ color = "foreground", style, ...props }: AppTextProps) {
  const theme = useTheme();
  return <Text {...props} style={[{ color: theme[color] }, style]} />;
}


