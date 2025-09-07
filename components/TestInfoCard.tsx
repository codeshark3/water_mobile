import React from "react";
import { View, Text } from "react-native";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { useTheme } from "~/theme/ThemeProvider";
import AppText from "./ui/AppText";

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
  const theme = useTheme();
  const positivePercentage = total > 0 ? ((positive / total) * 100).toFixed(1) : "0";
  const negativePercentage = total > 0 ? ((negative / total) * 100).toFixed(1) : "0";

  return (
    <Card style={{ backgroundColor: theme.card, borderColor: theme.cardBorder, width: '100%' }}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <View className="space-y-4">
          {/* Total Tests */}
          <View className="items-center p-4 bg-blue-50 rounded-lg">
            <AppText color="primary" className="text-3xl font-bold">{total}</AppText>
            <AppText color="muted" className="text-sm">Total Tests</AppText>
          </View>

          {/* Positive Results */}
          <View className="flex-row items-center justify-between p-3 bg-green-50 rounded-lg my-2">
            <View>
              <AppText color="success" className="text-lg font-semibold">{positive}</AppText>
              <AppText color="muted" className="text-sm">Positive</AppText>
            </View>
            <AppText color="success" className="text-lg font-bold">{positivePercentage}%</AppText>
          </View>

          {/* Negative Results */}
          <View className="flex-row items-center justify-between p-3 bg-red-50 rounded-lg">
            <View>
              <AppText color="danger" className="text-lg font-semibold">{negative}</AppText>
              <AppText color="muted" className="text-sm">Negative</AppText>
            </View>
            <AppText color="danger" className="text-lg font-bold">{negativePercentage}%</AppText>
          </View>

          {/* Progress Bar */}
          <View className="space-y-2">
            <AppText color="muted" className="text-sm font-medium">Distribution</AppText>
            <View className="flex-row h-3 bg-gray-200 rounded-full overflow-hidden">
              <View 
                className=" h-full" 
                style={{ width: `${positivePercentage}%` as any , backgroundColor: theme.success }}
              />
              <View 
                className=" h-full" 
                style={{ width: `${negativePercentage}%` as any , backgroundColor: theme.danger }}
              />
            </View>
            <View className="flex-row justify-between text-xs text-muted-foreground">
                <AppText color="muted" className="text-xs">Positive: {positivePercentage}%</AppText>
              <AppText color="muted" className="text-xs">Negative: {negativePercentage}%</AppText>
            </View>
          </View>
        </View>
      </CardContent>
    </Card>
  );
};

export default TestInfoCard; 