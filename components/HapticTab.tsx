import { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { PlatformPressable } from '@react-navigation/elements';
import * as Haptics from 'expo-haptics';
import { Platform, ViewStyle, StyleProp } from 'react-native';

export function HapticTab(props: BottomTabBarButtonProps) {
  const isAndroid = Platform.OS === 'android';
  const composedStyle: StyleProp<ViewStyle> = [
    props.style as StyleProp<ViewStyle>,
    isAndroid && { borderRadius: 12, overflow: 'hidden' },
  ];

  return (
    <PlatformPressable
      {...props}
      android_ripple={isAndroid ? { color: 'rgba(37,99,235,0.15)', radius: 36, borderless: false } : undefined}
      style={composedStyle}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      onPressIn={(ev) => {
        if (process.env.EXPO_OS === 'ios') {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }
        props.onPressIn?.(ev);
      }}
    />
  );
}
