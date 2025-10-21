import { createTest, getPendingTests, updateTestSyncStatus } from "~/db/queries";
import { Test } from "~/db/schema";
import { checkConnectivity } from "~/utils/network";

import { getApiBaseUrl } from "~/config";
import { appendImages } from "~/features/multi-image";

// Use Next.js API endpoint for test uploads
const API_ENDPOINT = `${getApiBaseUrl()}/api/mobile-results`;


// Function for processing images during updates using real test data
export const processImagesForUpdate = async (
  images: {
    testImage?: string | null;
  },
  testData: {
    participantId: string;
    name: string;
    age: number;
    gender: string;
    location: string;
    userId?: string;
  }
): Promise<{
  success: boolean;
  results?: {
    test?: string;
  };
  error?: string;
}> => {
  const API_ENDPOINT = `${getApiBaseUrl()}/api/mobile-results`;

  try {
    const formData = new FormData();
    
    // Add real test data
    formData.append('participantId', testData.participantId);
    formData.append('name', testData.name);
    formData.append('age', testData.age.toString());
    formData.append('gender', testData.gender);
    formData.append('location', testData.location);
    formData.append('createdAt', new Date().toISOString());
    formData.append('createdBy',  'vrUTe8M2mdQAfXkX6VIO8ltNDrmZpB0h');
   
    formData.append('userId','vrUTe8M2mdQAfXkX6VIO8ltNDrmZpB0h');
    
    // Add images respecting the feature flag
    appendImages(formData, images);

    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const result = await response.json();
    
    // Convert numeric results to strings
    const convertResult = (value: any): string | undefined => {
      if (value === null || value === undefined) return undefined;
      if (typeof value === 'number') {
        return value === 2 ? 'positive' : value === 1 ? 'negative' : 'pending';
      }
      return String(value).toLowerCase();
    };

    return {
      success: true,
      results: {
        test: convertResult(result.test),
      }
    };
  } catch (error) {
    console.error("Error processing images:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
};

// Function to analyze image using OpenAI
export const analyzeImageWithOpenAI = async (imageUri: string): Promise<{
  success: boolean;
  analysis?: any;
  error?: string;
}> => {
  try {
    // Convert image URI to base64
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data:image/...;base64, prefix
        const base64Data = result.split(',')[1];
        resolve(base64Data || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    // Call OpenAI analysis API
    const analysisResponse = await fetch(`${getApiBaseUrl()}/api/analyze-image`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: base64,
        filename: 'test_image.jpg',
        mimeType: 'image/jpeg'
      })
    });

    if (!analysisResponse.ok) {
      throw new Error(`OpenAI analysis failed: ${analysisResponse.statusText}`);
    }

    const analysis = await analysisResponse.json();
    return {
      success: true,
      analysis
    };
  } catch (error) {
    console.error("Error analyzing image with OpenAI:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error"
    };
  }
};

// Standalone function to analyze an image with OpenAI (useful for testing or manual analysis)
export const analyzeTestImage = async (imageUri: string): Promise<{
  success: boolean;
  analysis?: any;
  error?: string;
}> => {
  return await analyzeImageWithOpenAI(imageUri);
};

export const uploadTest = async (testData: Omit<Test, 'id'>) => {
  const isConnected = await checkConnectivity();

  if (!isConnected) {
    // Database functionality disabled - just return offline status
    return { success: false, offline: false };
  }
 
  try {
    // Create FormData object
    const formData = new FormData();
    
    // Add all test data fields to FormData
    formData.append('participantId', testData.participantId);
    formData.append('name', testData.name);
    formData.append('age', testData.age.toString());
    formData.append('gender', testData.gender);
    formData.append('location', testData.location);
    formData.append('createdAt', testData.createdAt);
    formData.append('createdBy', testData.createdBy);
    if (testData.userId) {
      formData.append('userId', testData.userId);
    }
    
    // Add images respecting the feature flag
    appendImages(formData, {
      testImage: testData.testImage,
    });
    
    
    console.log("Sending request to:", API_ENDPOINT);
    console.log("FormData contents:", formData);
    
    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      // No need to set Content-Type header - browser sets it automatically with boundary
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    }).catch(error => {
      console.error("Network error:", error);
      throw new Error("Network request failed. Please check your connection and try again.");
    });

    
    const responseText = await response.text();
    console.log("Raw response:", responseText);
    
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (error) {
      console.error("Error parsing JSON response:", error);
      throw new Error("Invalid response from server. Please try again.");
    }
    
    console.log("Upload response:", responseData);

    if (response.ok) {
      // Database functionality disabled - just return success with analysis
      return { success: true, offline: false, analysis: responseData.analysis };
    } else {
      // Database functionality disabled - just return failure
      return { success: false, offline: false };
    }
  } catch (error) {
    console.log("Upload error:", error);
    // Database functionality disabled - just return failure
    return { success: false, offline: false };
  }
};

// Function to sync test updates to server
// Function to update existing test using the same method as create
export const updateExistingTest = async (testData: Omit<Test, 'id'>, existingTestId: string) => {
  const isConnected = await checkConnectivity();

  if (!isConnected) {
    // Database functionality disabled - just return offline status
    return { success: false, offline: true };
  }

  try {
    // Create FormData object (same as uploadTest)
    const formData = new FormData();
    
    // Add all test data fields to FormData
    formData.append('participantId', testData.participantId);
    formData.append('name', testData.name);
    formData.append('age', testData.age.toString());
    formData.append('gender', testData.gender);
    formData.append('location', testData.location);
    formData.append('createdAt', testData.createdAt);
    formData.append('createdBy', testData.createdBy);
    formData.append('existingTestId', existingTestId); // Add existing test ID
    if (testData.userId) {
      formData.append('userId', testData.userId);
    }
    
    // Add images respecting the feature flag
    appendImages(formData, {
      testImage: testData.testImage,
    });

    const response = await fetch(API_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "multipart/form-data",
      },
      body: formData,
    });

    const responseText = await response.text();
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (error) {
      console.error("Error parsing JSON response:", error);
      throw new Error("Invalid response from server. Please try again.");
    }

    if (response.ok) {
      // Database functionality disabled - just return success
      return { success: true, offline: false };
    } else {
      // Database functionality disabled - just return failure
      return { success: false, offline: false };
    }
  } catch (error) {
    console.error("Error updating test:", error);
    // Database functionality disabled - just return failure
    return { success: false, offline: false };
  }
};

export const syncTestUpdate = async (testData: Test, serverTestId: string): Promise<boolean> => {
  // Database functionality disabled - return false
  console.log('Database functionality disabled - syncTestUpdate not available');
  return false;
};

export const syncPendingTests = async (options?: {
  onProgress?: (info: { index: number; total: number; test: Test }) => void;
  onStatus?: (message: string) => void;
  shouldCancel?: () => boolean;
}): Promise<{ total: number; synced: number; failed: number }> => {
  // Database functionality disabled - return empty results
  options?.onStatus?.("Database functionality disabled");
  return { total: 0, synced: 0, failed: 0 };
};
