import React from "react";
import { View, Text } from "react-native";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";

interface ChartData {
  name: string;
  positive: number;
  negative: number;
}

interface ChartCardProps {
  data: ChartData[];
  title?: string;
}

const ChartCard: React.FC<ChartCardProps> = ({ data, title = "Test Results" }) => {
  const totalPositive = data.reduce((sum, item) => sum + item.positive, 0);
  const totalNegative = data.reduce((sum, item) => sum + item.negative, 0);
  const total = totalPositive + totalNegative;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <View className="space-y-4">
          {/* Summary Stats */}
          <View className="flex-row justify-between">
            <View className="items-center">
              <Text className="text-2xl font-bold text-green-600">{totalPositive}</Text>
              <Text className="text-sm text-muted-foreground">Positive</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-red-600">{totalNegative}</Text>
              <Text className="text-sm text-muted-foreground">Negative</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl font-bold text-blue-600">{total}</Text>
              <Text className="text-sm text-muted-foreground">Total</Text>
            </View>
          </View>

          {/* Simple Bar Chart */}
          <View className="space-y-2">
            {data.map((item, index) => (
              <View key={index} className="space-y-1">
                <Text className="text-sm font-medium">{item.name}</Text>
                <View className="flex-row space-x-2">
                  <View className="flex-1 bg-green-100 rounded">
                    <View 
                      className="bg-green-500 rounded h-4" 
                      style={{ width: `${(item.positive / (item.positive + item.negative)) * 100}%` }}
                    />
                  </View>
                  <View className="flex-1 bg-red-100 rounded">
                    <View 
                      className="bg-red-500 rounded h-4" 
                      style={{ width: `${(item.negative / (item.positive + item.negative)) * 100}%` }}
                    />
                  </View>
                </View>
                <View className="flex-row justify-between text-xs text-muted-foreground">
                  <Text>+{item.positive}</Text>
                  <Text>-{item.negative}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </CardContent>
    </Card>
  );
};

export default ChartCard; 