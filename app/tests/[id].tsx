import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image, ScrollView, Text, useColorScheme, View, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Screen from "~/components/ui/Screen";
import { fetchTestByIdFromServer, ServerTest } from "~/services/tests";
import { useTheme } from "~/theme/ThemeProvider";

const formatStatus = (status?: string | null) => {
  if (!status) return "Pending";
  return status
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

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

function InfoRow({ label, value, isDark }: { label: string; value: string | number, isDark: boolean }) {
  return (
    <View style={{ flex: 1, marginHorizontal: 6, marginBottom: 12 }}>
      <Text style={{ fontSize: 13, fontWeight: '600', color: '#6b7280', marginBottom: 4 }}>{label}</Text>
      <Text style={{ fontSize: 17, color: isDark ? '#FFFFFF' : '#111827' }}>{String(value)}</Text>
    </View>
  );
}

function LabeledImage({ label, uri, isDark }: { label: string; uri?: string | null, isDark: boolean }) {
  const baseStyle = { width: 160, height: 160, borderRadius: 12, backgroundColor: '#f3f4f6',marginHorizontal:5 } as const;
  return (
    <View style={{ alignItems: 'center', flex: 1, marginHorizontal: 8, marginBottom: 12 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: isDark ? '#FFFFFF' : '#374151', marginBottom: 6 }}>{label}</Text>
      {uri ? (
        <Image source={{ uri }} style={baseStyle} resizeMode="cover" />
      ) : (
        <View style={[baseStyle, { alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e5e7eb' }]}>
          <Text style={{ color: '#9ca3af' }}>No Image</Text>
        </View>
      )}
    </View>
  );
}

export default function TestDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [test, setTest] = useState<ServerTest | null>(null);
  const [loading, setLoading] = useState(true);
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = useTheme();
  
  useEffect(() => {
    const fetchTest = async () => {
      setLoading(true);
      try {
        const result = await fetchTestByIdFromServer(id as string);
        setTest(result);
      } catch (error) {
        console.error('Error fetching test:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [id]);

  if (loading) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center">
          <Text>Loading test details...</Text>
        </View>
      </Screen>
    );
  }

  if (!test) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center">
          <Text>Test not found</Text>
        </View>
      </Screen>
    );
  }

  const statusStyle = getStatusStyle(test.syncStatus);

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        {/* <View style={{
          backgroundColor: '#fff',
          borderRadius: 16,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.08,
          shadowRadius: 8,
          elevation: 2,
        }}> */}
          {/* Header Row */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ flex: 1, fontSize: 24, fontWeight: 'bold', color: isDark ? '#FFFFFF' : '#111827' }}>Test Details</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <TouchableOpacity
                onPress={() => router.push(`/tests/${id}/edit`)}
                style={{
                  backgroundColor: theme.primary,
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 8,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Ionicons name="pencil" size={16} color="white" />
                <Text style={{ color: 'white', fontWeight: '600', fontSize: 14 }}>Edit</Text>
              </TouchableOpacity>
              <View style={{ borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6, backgroundColor: statusStyle.backgroundColor }}>
                <Text style={{ color: statusStyle.color, fontWeight: 'bold', fontSize: 14 }}>{formatStatus(test.syncStatus)}</Text>
              </View>
            </View>
          </View>

          {/* Info Grid */}
          <View style={{ flexDirection: 'row' }}>
            <InfoRow label="Name" value={test.name} isDark={isDark} />
            <InfoRow label="Participant ID" value={test.participantId} isDark={isDark} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <InfoRow label="Age" value={test.age} isDark={isDark} />
            <InfoRow label="Gender" value={test.gender} isDark={isDark} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <InfoRow label="Location" value={test.location} isDark={isDark} />
            <InfoRow label="Created By" value={test.createdBy} isDark={isDark} />
          </View>
          <View style={{ flexDirection: 'row' }}>
            <InfoRow label="Created At" value={new Date(test.createdAt).toLocaleString()} isDark={isDark} />
            <View style={{ flex: 1, marginHorizontal: 6, marginBottom: 12 }} />
          </View>

          {/* Results Section */}
          <Text style={{ fontSize: 18, fontWeight: '700', color: isDark ? '#FFFFFF' : '#111827', marginTop: 10, marginBottom: 8 }}>Test Results</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
            <InfoRow label="Oncho" value={test.oncho || 'Not tested'} isDark={isDark} />
            <InfoRow label="Schistosomiasis" value={test.schistosomiasis || 'Not tested'} isDark={isDark} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 10 }}>
            <InfoRow label="Lymphatic Filariasis" value={test.lf || 'Not tested'} isDark={isDark} />
            <InfoRow label="Helminths" value={test.helminths || 'Not tested'} isDark={isDark} />
          </View>
        {/* </View> */}
      </ScrollView>
    </Screen>
  );
}

// Hide the navigation header for this screen
export const screenOptions = {
  headerShown: false,
};
