import React from "react";
import { Platform, StyleSheet, View, ViewStyle, useColorScheme } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useSegments } from 'expo-router';

interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function Screen({ children, style }: ScreenProps) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const backgroundColor = isDark ? '#0b0f17' : '#ffffff';
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const isInTabs = segments?.[0] === '(tabs)';
  const extraBottomPad = isInTabs ? (Platform.OS === 'android' ? 96 : 72) : 0;
  const bottomPadding = insets.bottom + extraBottomPad;
  return (
    <SafeAreaView style={[styles.container, { backgroundColor }, style]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.view, { backgroundColor, paddingBottom: bottomPadding }, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 3,
  },
  view: {
    flex: 1,
  },
});
