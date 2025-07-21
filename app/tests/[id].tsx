import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, View } from "react-native";
import Screen from "~/components/ui/Screen";
import { getTestById } from "~/db/queries";
import { Test } from "~/db/schema";

const getStatusStyle = (status: string | null | undefined) => {
  switch (status) {
    case "synced":
      return { backgroundColor: '#10b981', color: '#fff' }; // emerald
    case "failed":
      return { backgroundColor: '#ef4444', color: '#fff' }; // red
    default:
      return { backgroundColor: '#6b7280', color: '#fff' }; // gray
  }
};

export default function TestDetails() {
  const { id } = useLocalSearchParams();
  const [test, setTest] = useState<Test | null>(null);

  useEffect(() => {
    const fetchTest = async () => {
      const result = await getTestById(Number(id));
      if (result) {
        setTest(result);
      }
    };
    fetchTest();
  }, [id]);

  if (!test) {
    return (
      <Screen>
        <Text>Loading...</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <View style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 2,
        }}>
          <Text style={{ fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#111827', textAlign: 'center' }}>
            Test Details
          </Text>

          {/* Info Rows */}
          <View style={{ flexDirection: 'row', marginBottom: 12 }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151' }}>Name</Text>
              <Text style={{ fontSize: 17, color: '#111827' }}>{test.name}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151' }}>Participant ID</Text>
              <Text style={{ fontSize: 17, color: '#111827' }}>{test.participantId}</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', marginBottom: 12 }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151' }}>Age</Text>
              <Text style={{ fontSize: 17, color: '#111827' }}>{test.age}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151' }}>Gender</Text>
              <Text style={{ fontSize: 17, color: '#111827' }}>{test.gender}</Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151' }}>Location</Text>
              <Text style={{ fontSize: 17, color: '#111827' }}>{test.location}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 8, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{
                alignSelf: 'flex-start',
                borderRadius: 999,
                paddingHorizontal: 14,
                paddingVertical: 6,
                ...getStatusStyle(test.syncStatus),
                minWidth: 90,
                alignItems: 'center',
              }}>
                <Text style={{ color: getStatusStyle(test.syncStatus).color, fontWeight: 'bold', fontSize: 14, textTransform: 'capitalize' }}>
                  {test.syncStatus}
                </Text>
              </View>
            </View>
          </View>

          {/* Images Row 1 */}
          {(test.onchoImage || test.schistoImage) && (
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 24, marginBottom: 8, gap: 10 }}>
              {test.onchoImage && (
                <View style={{ alignItems: 'center', marginHorizontal: 8, flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 6 }}>Oncho</Text>
                  <Image
                    source={{ uri: test.onchoImage }}
                    style={{ width: 160, height: 160, borderRadius: 12, backgroundColor: '#f3f4f6' }}
                    resizeMode="cover"
                  />
                </View>
              )}
              {test.schistoImage && (
                <View style={{ alignItems: 'center', marginHorizontal: 8, flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 6 }}>Schisto</Text>
                  <Image
                    source={{ uri: test.schistoImage }}
                    style={{ width: 160, height: 160, borderRadius: 12, backgroundColor: '#f3f4f6' }}
                    resizeMode="cover"
                  />
                </View>
              )}
            </View>
          )}

          {/* Images Row 2 */}
          {(test.lfImage || test.helminthImage) && (
            <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 8, marginBottom: 8, gap: 10 }}>
              {test.lfImage && (
                <View style={{ alignItems: 'center', marginHorizontal: 8, flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 6 }}>LF</Text>
                  <Image
                    source={{ uri: test.lfImage }}
                    style={{ width: 160, height: 160, borderRadius: 12, backgroundColor: '#f3f4f6' }}
                    resizeMode="cover"
                  />
                </View>
              )}
              {test.helminthImage && (
                <View style={{ alignItems: 'center', marginHorizontal: 8, flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: 'bold', color: '#374151', marginBottom: 6 }}>Helminth </Text>
                  <Image
                    source={{ uri: test.helminthImage }}
                    style={{ width: 160, height: 160, borderRadius: 12, backgroundColor: '#f3f4f6' }}
                    resizeMode="cover"
                  />
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

// Hide the navigation header for this screen
export const screenOptions = {
  headerShown: false,
};
