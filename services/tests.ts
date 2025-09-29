import { getApiBaseUrl } from "~/config";
import { Test } from "~/db/schema";

export interface ServerTest {
  id: string;
  name: string;
  gender: string;
  age: number;
  location: string;
  participantId: string;
  userId: string;
  oncho: string;
  schistosomiasis: string;
  lf: string;
  helminths: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: string;
  createdBy: string;
}

export interface TestsResponse {
  success: boolean;
  data: ServerTest[];
  total: number;
  error?: string;
}

export async function fetchTestsFromServer(options?: {
  userId?: string;
  limit?: number;
  offset?: number;
}): Promise<TestsResponse> {
  try {
    const base = getApiBaseUrl();
    const params = new URLSearchParams();
    
    if (options?.userId) {
      params.append('userId', options.userId);
    }
    if (options?.limit) {
      params.append('limit', options.limit.toString());
    }
    if (options?.offset) {
      params.append('offset', options.offset.toString());
    }

    const url = `${base}/api/tests${params.toString() ? `?${params.toString()}` : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    return data as TestsResponse;
  } catch (error) {
    console.error('Error fetching tests from server:', error);
    return {
      success: false,
      data: [],
      total: 0,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

export async function fetchTestByIdFromServer(testId: string): Promise<ServerTest | null> {
  try {
    const base = getApiBaseUrl();
    const response = await fetch(`${base}/api/tests/${testId}`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    return data.data as ServerTest;
  } catch (error) {
    console.error('Error fetching test from server:', error);
    return null;
  }
}

export async function updateTestOnServer(testId: string, updateData: Partial<ServerTest>): Promise<boolean> {
  try {
    const base = getApiBaseUrl();
    const response = await fetch(`${base}/api/tests/${testId}`, {
      method: 'PUT',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const data = await response.json();
    return data.success === true;
  } catch (error) {
    console.error('Error updating test on server:', error);
    return false;
  }
}

// Cache for offline viewing
const testsCache = new Map<string, { data: ServerTest[]; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export function getCachedTests(userId?: string): ServerTest[] | null {
  const cacheKey = userId || 'all';
  const cached = testsCache.get(cacheKey);
  
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  
  return null;
}

export function setCachedTests(tests: ServerTest[], userId?: string): void {
  const cacheKey = userId || 'all';
  testsCache.set(cacheKey, {
    data: tests,
    timestamp: Date.now()
  });
}

export function clearTestsCache(): void {
  testsCache.clear();
}
