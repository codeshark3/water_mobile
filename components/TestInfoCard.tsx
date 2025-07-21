import React from "react";
import { View, Text } from "react-native";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

interface TestInfoCardProps {
  total: number;
  positive: number;
  negative: number;
  title?: string;
}

const TestInfoCard: React.FC<TestInfoCardProps> = ({ 
  total, 
  positive, 
  negative, 
  title = "Test Summary" 
}) => {
  const positivePercentage = total > 0 ? ((positive / total) * 100).toFixed(1) : "0";
  const negativePercentage = total > 0 ? ((negative / total) * 100).toFixed(1) : "0";

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <View className="space-y-4">
          {/* Total Tests */}
          <View className="items-center p-4 bg-blue-50 rounded-lg">
            <Text className="text-3xl font-bold text-blue-600">{total}</Text>
            <Text className="text-sm text-muted-foreground">Total Tests</Text>
          </View>

          {/* Positive Results */}
          <View className="flex-row items-center justify-between p-3 bg-green-50 rounded-lg">
            <View>
              <Text className="text-lg font-semibold text-green-600">{positive}</Text>
              <Text className="text-sm text-muted-foreground">Positive</Text>
            </View>
            <Text className="text-lg font-bold text-green-600">{positivePercentage}%</Text>
          </View>

          {/* Negative Results */}
          <View className="flex-row items-center justify-between p-3 bg-red-50 rounded-lg">
            <View>
              <Text className="text-lg font-semibold text-red-600">{negative}</Text>
              <Text className="text-sm text-muted-foreground">Negative</Text>
            </View>
            <Text className="text-lg font-bold text-red-600">{negativePercentage}%</Text>
          </View>

          {/* Progress Bar */}
          <View className="space-y-2">
            <Text className="text-sm font-medium">Distribution</Text>
            <View className="flex-row h-3 bg-gray-200 rounded-full overflow-hidden">
              <View 
                className="bg-green-500 h-full" 
                style={{ width: `${positivePercentage}%` as any }}
              />
              <View 
                className="bg-red-500 h-full" 
                style={{ width: `${negativePercentage}%` as any }}
              />
            </View>
            <View className="flex-row justify-between text-xs text-muted-foreground">
              <Text>Positive: {positivePercentage}%</Text>
              <Text>Negative: {negativePercentage}%</Text>
            </View>
          </View>
        </View>
      </CardContent>
    </Card>
  );
};

export default TestInfoCard; 