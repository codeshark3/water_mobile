import { Redirect, Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";
import Screen from "~/components/ui/Screen";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "~/components/HapticTab";

import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuthStore } from "~/store/useAuthStore";

export default function TabLayout() {
  const { user } = useAuthStore();
  const insets = useSafeAreaInsets();
  
  if (!user) {
    return <Redirect href="/login" />;
  }
  
  return (
    <Screen>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarStyle: {
            backgroundColor: '#fff',
            borderTopWidth: 0,
            height: 60,
            paddingBottom: 6,
            paddingTop: 6,
            elevation: 3,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={28} name="home" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="tests"
          options={{
            title: "Tests",
            headerShown: false,
            tabBarIcon: ({ color }) => (
              <MaterialCommunityIcons size={28} name="test-tube" color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="upload"
          options={{
            title: "Upload",
            tabBarIcon: ({ color }) => (
              <FontAwesome size={30} name="cloud-upload" color={color} />
            ),
          }}
        />
      </Tabs>
    </Screen>
  );
}
