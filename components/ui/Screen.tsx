import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
interface ScreenProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

export default function Screen({ children, style }: ScreenProps) {
  return (
    <SafeAreaView style={[styles.container, style]}>
      <View style={[styles.view, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,

    // paddingTop: Constants.statusBarHeight,
   paddingHorizontal: 3,
  },
  view: {
    flex: 1,
  },
});
