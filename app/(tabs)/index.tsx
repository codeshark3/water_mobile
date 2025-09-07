import { useEffect, useState } from "react";
import { Text, View, ScrollView, useColorScheme, Platform } from "react-native";
import Screen from "~/components/ui/Screen";
import { getLocalTestCount, getUploadedTestCount } from "~/db/queries";
import ChartCard from "~/components/ChartCard";
import TestInfoCard from "~/components/TestInfoCard";
import { fetchDiseaseStats, fetchForecast, type DiseaseStats, type ForecastRecord } from "~/services/api";
import AppSelect from "~/components/ui/AppSelect";
import AppText from "~/components/ui/AppText";
import { useTheme } from "~/theme/ThemeProvider";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DISEASE_LABELS: Record<string, string> = {
  oncho: "Onchocerciasis",
  schistosomiasis: "Schistosomiasis",
  lf: "Lymphatic Filariasis",
  helminths: "Soil-transmitted Helminths",
};

type DiseaseKey = keyof DiseaseStats["diseases"]; // "oncho" | "schistosomiasis" | "lf" | "helminths"

export default function Index() {
  const [localTestCount, setLocalTestCount] = useState(0);
  const [uploadedTestCount, setUploadedTestCount] = useState(0);
  const [stats, setStats] = useState<DiseaseStats | null>(null);
  const [chartData, setChartData] = useState<Array<{ name: string; positive: number; negative: number }>>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedDisease, setSelectedDisease] = useState<DiseaseKey>("oncho");
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    getLocalTestCount().then(setLocalTestCount);
    getUploadedTestCount().then(setUploadedTestCount);

    // Load dashboard stats from server (once)
    (async () => {
      try {
        const s = await fetchDiseaseStats();
        setStats(s);
      } catch (e: any) {
        setError(e?.message || "Failed to load stats");
      }
    })();
  }, []);

  // Load forecast whenever selected disease changes
  useEffect(() => {
    (async () => {
      try {
        const records = await fetchForecast(selectedDisease);
        if (records && records.length > 0) {
          const rows = records.map((r: ForecastRecord) => {
            const total = (r.totalTests ?? r.forecastedTotalTests ?? 0) || 0;
            const positive = (r.positiveCases ?? r.forecastedPositiveCases ?? 0) || 0;
            const negative = Math.max(0, total - positive);
            return { name: r.month, positive, negative };
          });
          setChartData(rows);
        } else {
          setChartData([]);
        }
      } catch (e) {
        setChartData([]);
      }
    })();
  }, [selectedDisease]);

  const diseaseStats = stats ? stats.diseases[selectedDisease] : null;

  return (
    <Screen>
      <ScrollView
        className="flex-1 p-4"
        showsVerticalScrollIndicator={false}
     
      >
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold px-1" style={{ color: isDark ? theme.white : theme.black }}>Dashboard</Text>
          <AppSelect
            value={selectedDisease}
            onValueChange={(v) => setSelectedDisease(v as DiseaseKey)}
            options={Object.entries(DISEASE_LABELS).map(([value, label]) => ({ value, label }))}
            placeholder="Select disease"
            selectStyle={{ width: 220 }}
          />
        </View>

        {/* Summary Cards */}
        <View className="flex-row gap-4 mb-6">
          <View className="flex-1 bg-card p-4 rounded-xl border shadow" style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}>
            <AppText color="primary" className="text-3xl font-bold">
              {localTestCount}
            </AppText>
            <AppText color="muted" className="text-sm">Stored Tests</AppText>
          </View>

          <View className="flex-1 bg-card p-4 rounded-xl border shadow" style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}>
            <AppText color="success" className="text-3xl font-bold">
              {uploadedTestCount}
            </AppText>
            <AppText color="muted" className="text-sm">Uploaded Tests</AppText>
          </View>
        </View>

        {/* Web parity: Key metrics */}
        {stats && (
          <View className="gap-4 mb-6" >
            <View className="bg-card p-4 rounded-xl border shadow" style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}>
              <AppText color="muted" className="text-sm">Total Tests</AppText>
              <AppText color="primary" className="text-2xl font-bold">{stats.totalTests.toLocaleString()}</AppText>
              <AppText color="muted" className="text-xs">All time tests conducted</AppText>
            </View>

            <View className="bg-card p-4 rounded-xl border shadow" style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}>
              <AppText color="muted" className="text-sm">Disease Probability</AppText>
              <AppText color="primary" className="text-2xl font-bold">{stats.anyDiseaseProbability}%</AppText>
              <AppText color="muted" className="text-xs">{stats.anyDiseaseCount} people with at least one disease</AppText>
            </View>

            <View className="bg-card p-4 rounded-xl border shadow" style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}>
              <AppText color="muted" className="text-sm">Recent Activity (30 days)</AppText>
              <AppText color="primary" className="text-2xl font-bold">{stats.recent.tests}</AppText>
              <AppText color="muted" className="text-xs">{stats.recent.rate}% positive</AppText>
            </View>
          </View>
        )}

        {/* Selected disease chart and summary */}
        <View className="gap-4">
          <View className="flex-1">
            <ChartCard data={chartData} title={`${DISEASE_LABELS[selectedDisease]} Trends`} />
          </View>

          {diseaseStats && (
            <View className="gap-2">
              <TestInfoCard 
                total={diseaseStats.total}
                positive={diseaseStats.positive}
                negative={Math.max(0, diseaseStats.total - diseaseStats.positive)}
                title={`${DISEASE_LABELS[selectedDisease]} Summary`}
              />
              <View className="bg-card p-3 rounded-xl border shadow" style={{ backgroundColor: theme.card, borderColor: theme.cardBorder }}>
                <AppText color="muted" className="text-sm">Infection Rate</AppText>
                <AppText color="primary" className="text-xl font-bold">{diseaseStats.rate}%</AppText>
              </View>
            </View>
          )}
        </View>

        {error && (
          <AppText color="danger" className="text-red-500 mt-4">{error}</AppText>
        )}
      </ScrollView>
    </Screen>
  );
}
