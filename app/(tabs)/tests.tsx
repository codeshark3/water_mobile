import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, useColorScheme, View, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import TestCard from "~/components/TestCard";
import AppInput from "~/components/ui/AppInput";
import Screen from "~/components/ui/Screen";
import { fetchTestsFromServer, getCachedTests, setCachedTests, ServerTest } from "~/services/tests";
import { useAuthStore } from "~/store/useAuthStore";
import { useTheme } from "~/theme/ThemeProvider";

// Add FAB component at the bottom of the screen
const FloatingActionButton = () => {
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const isDark = useColorScheme() === 'dark';
  return (
    <Link href="/tests/create" asChild>
      <Pressable
        style={{
          position: 'absolute',
          right: 20,
          bottom: Math.max(60, insets.bottom + 60),
          width: 64,
          height: 64,
          borderRadius: 32,
          backgroundColor: '#2563EB',
          alignItems: 'center',
          justifyContent: 'center',
          borderColor: isDark ? 'transparent' : theme.cardBorder,
          borderWidth: isDark ? 0 : 1,
          elevation: 8,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          shadowRadius: 6,
          shadowOffset: { width: 0, height: 3 },
          zIndex: 1000,
        }}
      >
        <Ionicons name="add" size={32} color={theme.white} />
      </Pressable>
    </Link>
  );
};

export default function TestsScreen() {
  const [tests, setTests] = useState<ServerTest[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuthStore();

  const fetchTests = async (useCache = true) => {
    setRefreshing(true);
    setLoading(true);
    setError(null);

    try {
      // Try cache first if requested
      if (useCache) {
        const cachedTests = getCachedTests(user?.id);
        if (cachedTests) {
          setTests(cachedTests);
          setLoading(false);
          setRefreshing(false);
          return;
        }
      }

      // Fetch from server
      const response = await fetchTestsFromServer({
        userId: user?.id,
        limit: 100 // Limit for mobile performance
      });

      if (response.success) {
        setTests(response.data);
        setCachedTests(response.data, user?.id);
        setError(null);
      } else {
        setError(response.error || 'Failed to fetch tests');
        // Try to show cached data if available
        const cachedTests = getCachedTests(user?.id);
        if (cachedTests) {
          setTests(cachedTests);
          Alert.alert(
            "Offline Mode", 
            "Showing cached data. Some tests may be outdated."
          );
        }
      }
    } catch (err) {
      console.error('Error fetching tests:', err);
      setError('Network error. Please check your connection.');
      
      // Try to show cached data if available
      const cachedTests = getCachedTests(user?.id);
      if (cachedTests) {
        setTests(cachedTests);
        Alert.alert(
          "Offline Mode", 
          "Showing cached data. Some tests may be outdated."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

      const filteredTests = searchText
        ? tests.filter(
            (test) =>
              test.name.toLowerCase().includes(searchText.toLowerCase()) ||
              test.participantId.toLowerCase().includes(searchText.toLowerCase()) ||
              test.location.toLowerCase().includes(searchText.toLowerCase())
          )
        : tests;

  if (loading && tests.length === 0) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center">
          <Text className="text-lg">Loading tests...</Text>
        </View>
        <FloatingActionButton />
      </Screen>
    );
  }

  if (error && tests.length === 0) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center p-4">
          <Text className="text-lg text-red-600 mb-4">Error: {error}</Text>
          <Pressable 
            className="bg-blue-600 px-4 py-2 rounded-lg"
            onPress={() => fetchTests(false)}
          >
            <Text className="text-white font-semibold">Retry</Text>
          </Pressable>
        </View>
        <FloatingActionButton />
      </Screen>
    );
  }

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
   

        {/* Error Banner */}
        {error && tests.length > 0 && (
          <View className="bg-yellow-100 p-3 rounded-lg mb-4">
            <Text className="text-yellow-800 text-sm">
              ⚠️ {error} - Showing cached data
            </Text>
          </View>
        )}

        {/* List */}
        <FlatList<ServerTest>
          data={filteredTests}
          renderItem={({ item }) => (
            <View className="mb-3">
              <TestCard test={item as any} />
            </View>
          )}
          keyExtractor={(item) => item.id?.toString() ?? ""}
          onRefresh={() => fetchTests(false)}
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
