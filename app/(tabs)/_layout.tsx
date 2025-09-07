import { Redirect } from "expo-router";
import { Tabs } from "expo-router/tabs";
import React, { useEffect } from "react";
import { Platform, View, Text, TouchableOpacity, useColorScheme } from "react-native";
import Screen from "~/components/ui/Screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "~/components/HapticTab";

import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "~/store/useAuthStore";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import * as NavigationBar from "expo-navigation-bar";

function AndroidTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const onPress = (routeName: string, isFocused: boolean, key: string, index: number) => {
    const event = navigation.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    if (!isFocused && !event.defaultPrevented) {
      navigation.navigate(routeName as never);
    }
  };

  const getIcon = (name: string, color: string, size = 22) => {
    switch (name) {
      case 'index':
        return <FontAwesome name="home" size={size} color={color} />;
      case 'tests':
        return <MaterialCommunityIcons name="test-tube" size={size} color={color} />;
      case 'upload':
        return <FontAwesome name="cloud-upload" size={size} color={color} />;
      default:
        return <FontAwesome name="circle" size={size} color={color} />;
    }
  };

  const containerBg = isDark ? '#111827' : '#FFFFFF';
  const activeColor = '#2563EB';
  const inactiveColor = isDark ? '#9CA3AF' : '#6B7280';
  const activePillBg = isDark ? '#1f2937' : '#EEF2FF';

  return (
    <View
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: insets.bottom + 16,
        height: 68,
        backgroundColor: containerBg,
        borderRadius: 18,
        borderWidth: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: 8,
        elevation: 10,
        shadowColor: '#000',
        shadowOpacity: 0.12,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      }}
    >
      {state.routes.map((route, index) => {
        const isFocused = state.index === index;
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? (options.tabBarLabel as string)
            : options.title !== undefined
            ? options.title
            : route.name;

        const color = isFocused ? activeColor : inactiveColor;
        const isFab = route.name === 'upload';

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            onPress={() => onPress(route.name, isFocused, route.key, index)}
            style={{
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 12,
              paddingVertical: 10,
              borderRadius: 12,
              backgroundColor: isFocused && !isFab ? activePillBg : 'transparent',
              marginTop: isFab ? -18 : 0,
            }}
            activeOpacity={0.8}
          >
            <View
              style={{
                width: isFab ? 56 : undefined,
                height: isFab ? 56 : undefined,
                borderRadius: isFab ? 28 : 0,
                backgroundColor: isFab ? activeColor : 'transparent',
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: isFab ? 0 : 6,
                paddingVertical: isFab ? 0 : 6,
                elevation: isFab ? 6 : 0,
                shadowColor: isFab ? '#000' : undefined,
                shadowOpacity: isFab ? 0.15 : 0,
                shadowRadius: isFab ? 8 : 0,
                shadowOffset: isFab ? { width: 0, height: 4 } : undefined,
              }}
            >
              {getIcon(route.name, isFab ? '#fff' : color, isFab ? 24 : 22)}
            </View>
            {!isFab && (
              <Text style={{ fontSize: 12, marginTop: 4, color, fontWeight: isFocused ? '700' : '600' }} numberOfLines={1}>
                {label}
              </Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabLayout() {
  const { user } = useAuthStore();
  const colorScheme = useColorScheme();
  
  if (!user) {
    return <Redirect href="/login" />;
  }
  
  const isAndroid = Platform.OS === "android";

  useEffect(() => {
    if (isAndroid) {
      const isDark = colorScheme === 'dark';
      NavigationBar.setButtonStyleAsync(isDark ? 'light' : 'dark');
    }
  }, [colorScheme, isAndroid]);

  return (
    
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarActiveTintColor: isAndroid ? "#2563EB" : undefined,
          tabBarInactiveTintColor: isAndroid ? (colorScheme === 'dark' ? '#9CA3AF' : '#6B7280') : undefined,
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: "600",
          },
          tabBarStyle: isAndroid
            ? { height: 0 }
            : {
                backgroundColor: colorScheme === 'dark' ? '#111827' : '#fff',
                borderTopWidth: 0,
                height: 60,
                paddingBottom: 6,
                paddingTop: 6,
                elevation: 3,
              },
        }}
        tabBar={isAndroid ? (props) => <AndroidTabBar {...props} /> : undefined}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={26} name="home" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tests"
          options={{
            title: "Tests",
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons size={26} name="test-tube" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="upload"
          options={{
            title: "Upload",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={26} name="cloud-upload" color={color} />
            ),
          }}
        />
      </Tabs>  
  );
}
