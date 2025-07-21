import { useEffect, useState } from "react";
import { Text, View, ScrollView } from "react-native";
import Screen from "~/components/ui/Screen";
import { getLocalTestCount, getUploadedTestCount } from "~/db/queries";
import ChartCard from "~/components/ChartCard";
import TestInfoCard from "~/components/TestInfoCard";

const data = [
  { name: "Jan", positive: 40, negative: 20 },
  { name: "Feb", positive: 50, negative: 10 },
  { name: "Mar", positive: 60, negative: 30 },
  { name: "Apr", positive: 70, negative: 25 },
  { name: "May", positive: 80, negative: 40 },
];

export default function Index() {
  const [localTestCount, setLocalTestCount] = useState(0);
  const [uploadedTestCount, setUploadedTestCount] = useState(0);

  useEffect(() => {
    getLocalTestCount().then(setLocalTestCount);
    getUploadedTestCount().then(setUploadedTestCount);
  }, []);

  return (
    <Screen>
      <ScrollView className="flex-1 p-4">
        <Text className="text-2xl font-bold mb-4">Dashboard</Text>

        {/* Summary Cards */}
        <View className="flex-row gap-4 mb-6">
          <View className="flex-1 bg-card p-4 rounded-xl border shadow">
            <Text className="text-3xl font-bold text-blue-600">
              {localTestCount}
            </Text>
            <Text className="text-sm text-muted-foreground">Stored Tests</Text>
          </View>

          <View className="flex-1 bg-card p-4 rounded-xl border shadow">
            <Text className="text-3xl font-bold text-green-600">
              {uploadedTestCount}
            </Text>
            <Text className="text-sm text-muted-foreground">Uploaded Tests</Text>
          </View>
        </View>

        {/* Chart and Stats */}
        <View className="flex-row gap-4">
          <View className="flex-1">
            <ChartCard data={data} title="Test Results Overview" />
          </View>
          {/* <View className="flex-1">
            <TestInfoCard 
              total={240}
              positive={150} 
              negative={90}
              title="Summary"
            />
          </View> */}
        </View>
      </ScrollView>
    </Screen>
  );
}
