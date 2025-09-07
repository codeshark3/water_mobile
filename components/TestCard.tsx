import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import type { Test } from "~/db/schema";
import { useRouter } from "expo-router";
import { Card } from "~/components/ui/card";
import { useTheme } from "~/theme/ThemeProvider";
import AppText from "./ui/AppText";

const formatStatus = (status?: string | null): string => {
  if (!status) return "Pending";
  return status
    .replace(/[-_]+/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

interface TestCardProps {
  test: Test;
}
const getStatusColor = (status: string | null | undefined) => {
  switch (status) {
    case "synced":
      return "bg-green-500"; // Light green for synced
    case "error":
      return "bg-red-500"; // Light red for error
    case "in-progress":
      return "bg-yellow-500"; // Light yellow for syncing
    default:
      return "bg-gray-500"; // Default (pending)
  }
};
export default function TestCard({ test }: TestCardProps) {
  const router = useRouter();
  const { id } = test;
  const theme = useTheme();

  const cardStyle = {
    padding: 16,
    backgroundColor: theme.card,
    borderColor: theme.cardBorder,
  } as const;

  return (
    <TouchableOpacity
      className="mb-3"
      onPress={() => {
        const idStr = String(id ?? "");
        router.push({
          pathname: "/tests/[id]",
          params: { id: idStr },
        });
        router.push(`/tests/${idStr}`);
      }}
    >
      <Card style={cardStyle}>
        <View className="flex-row justify-between items-center mb-2">
          <AppText className="text-lg font-bold">{test.name}</AppText>
          <AppText color="muted" className="text-md">ID: {test.participantId}</AppText>
        </View>
        <View className="gap-1">
          <AppText className="text-xl">sync: {formatStatus(test.syncStatus)}</AppText>
          <AppText className="text-xl">Location: {test.location}</AppText>
        </View>
        <View
          className={`gap-1 p-2 rounded ${getStatusColor(test.syncStatus)}`}
        >
          <Text className="text-xl text-white font-bold">
            sync: {formatStatus(test.syncStatus)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
}
