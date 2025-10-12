
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { SQLiteProvider } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import { Suspense, useEffect } from "react";
import { ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import OfflineNotice from "~/components/OfflineNotice";


import * as React from "react";


import "~/global.css";
  import { ThemeProvider } from "~/theme/ThemeProvider";

export const DATABASE_NAME = "water";


export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary
} from "expo-router";

export default function RootLayout() {
  
  SplashScreen.preventAutoHideAsync();

  const [loaded] = useFonts({
    SpaceMono: require("../assets/fonts/SpaceMono-Regular.ttf"),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);



  // useEffect(() => {
  //   // Subscribe to network state changes
  //   const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
  //     if (state.isConnected && state.isInternetReachable) {
  //       // Try to sync when we get online
  //       syncPendingTests();
  //     }
  //   });

  //   // Initial sync attempt
  //   checkConnectivity().then((isConnected: boolean) => {
  //     if (isConnected) {
  //       syncPendingTests();
  //     }
  //   });

  //   return () => {
  //     unsubscribe();
  //   };
  // }, []);

  if (!loaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <Suspense fallback={<ActivityIndicator size="large" />}>
        <SQLiteProvider
          databaseName={DATABASE_NAME}
          options={{ enableChangeListener: true }}
          useSuspense={true}
        >
          <ThemeProvider>
            <Suspense fallback={<ActivityIndicator size="large" />}>
              <OfflineNotice />
            </Suspense>

            <StatusBar />
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
            {/* <View className="absolute right-5 bottom-5 w-14 h-14 items-center justify-center bg-blue-500 rounded-full shadow-lg">
              <TouchableOpacity
                onPress={() => {}}
                className="w-full h-full items-center justify-center"
              >
             
              </TouchableOpacity>
            </View> */}
         
          </ThemeProvider>
        </SQLiteProvider>
       
      </Suspense>
    </SafeAreaProvider>
  );
}
