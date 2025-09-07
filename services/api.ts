import { getApiBaseUrl } from "~/config";

export interface DiseaseStats {
  totalTests: number;
  anyDiseaseProbability: string;
  anyDiseaseCount: number;
  diseases: {
    oncho: { positive: number; total: number; rate: string };
    schistosomiasis: { positive: number; total: number; rate: string };
    lf: { positive: number; total: number; rate: string };
    helminths: { positive: number; total: number; rate: string };
  };
  coInfections: {
    onchoSchisto: number;
    onchoLf: number;
    onchoHelminths: number;
    schistoLf: number;
    schistoHelminths: number;
    lfHelminths: number;
    allFour: number;
  };
  recent: {
    tests: number;
    positives: number;
    rate: string;
  };
}

export interface ForecastRecord {
  month: string;
  isForecast: boolean;
  totalTests?: number | null;
  positiveCases?: number | null;
  infectionRate?: number | null;
  forecastedTotalTests?: number | null;
  forecastedPositiveCases?: number | null;
  forecastedInfectionRate?: number | null;
}

export async function fetchDiseaseStats(): Promise<DiseaseStats> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/stats`);
  if (!res.ok) throw new Error(`Failed to fetch stats: ${res.status}`);
  const json = await res.json();
  return json.data as DiseaseStats;
}

export async function fetchForecast(disease: string): Promise<ForecastRecord[] | null> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/api/forecast?disease=${encodeURIComponent(disease)}`);
  if (!res.ok) throw new Error(`Failed to fetch forecast: ${res.status}`);
  const json = await res.json();
  // Web API returns { data: {data, status} } in server-side version; but our route returns { data, status }
  const payload = json.data;
  if (!payload) return null;
  if (payload.status === "no_data") return null;
  // In web client, getForecastData returned array already; Next API returns {data, status}
  return (payload.data ?? payload) as ForecastRecord[];
} 