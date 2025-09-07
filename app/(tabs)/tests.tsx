import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TestCard from "~/components/TestCard";
import AppInput from "~/components/ui/AppInput";
import Screen from "~/components/ui/Screen";
import { getTests } from "~/db/queries";
import { Test } from "~/db/schema";
import { useTheme } from "~/theme/ThemeProvider";

// Add FAB component at the bottom of the screen
const FloatingActionButton = () => {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  return (
    <Link href="/tests/create" asChild>
      <Pressable
        className="absolute right-5 w-16 h-16 items-center justify-center rounded-full shadow-lg  bg-blue-600"
        style={{
          bottom: Math.max(60, insets.bottom + 60),
         
          borderColor: isDark ? 'transparent' : theme.cardBorder,
          borderWidth: isDark ? 0 : 1,
          elevation: 8,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 3 },
        }}
      >
        <Ionicons name="add" size={32} color={theme.white} />
      </Pressable>
    </Link>
  );
};

export default function TestsScreen() {
  const [tests, setTests] = useState<Test[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState("");

  const fetchTests = async () => {
    setRefreshing(true);
    const tests = await getTests();
    setTests(tests);
    setRefreshing(false);
    
  };

  useEffect(() => {
    fetchTests();
  }, []);

  const filteredTests = searchText
    ? tests.filter(
        (test) =>
          test.name.toLowerCase().includes(searchText.toLowerCase()) ||
          test.participantId.toLowerCase().includes(searchText.toLowerCase())
      )
    : tests;

  return (
    <Screen>
      <View className="flex-1 p-4">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold">Tests</Text>
          <Link href="/tests/create" asChild>
            <Pressable className="bg-blue-600 px-4 py-2 rounded-lg">
              <Text className="text-white font-semibold">New</Text>
            </Pressable>
          </Link>
        </View>

           <AppInput
            placeholder="Search tests..."
            onChangeText={setSearchText}
            style={{ marginBottom: 4 }}
          />
   

        {/* List */}
        <FlatList<Test>
          data={filteredTests}
          renderItem={({ item }) => (
            <View className="mb-3">
              <TestCard test={item} />
            </View>
          )}
          keyExtractor={(item) => item.id?.toString() ?? ""}
          onRefresh={fetchTests}
          refreshing={refreshing}
          contentContainerStyle={{ paddingBottom: 120 }}
          ItemSeparatorComponent={() => <View className="h-0" />}
          showsVerticalScrollIndicator={false}
        />
      </View>
      <FloatingActionButton />
    </Screen>
  );
}

const styles = StyleSheet.create({});
