import { createTest, getPendingTests, updateTestSyncStatus } from "~/db/queries";
import { Test } from "~/db/schema";
import { checkConnectivity } from "~/utils/network";

import { getApiBaseUrl } from "~/config";

// Replace with your actual API endpoint
const API_ENDPOINT = `${getApiBaseUrl()}/flask-api/get-mobile-data`;

type TestData = Omit<Test, 'id'>;
interface UploadFile {
  name: string;
  type: string;
  uri: string;
}

// Function to convert base64/dataURL to Blob
function dataURLtoBlob(dataurl: string) {
  try {
    // Check if it's a data URL (starts with data:)
    if (dataurl.startsWith('data:')) {
      const arr = dataurl.split(',');
      const match = arr[0].match(/:(.*?);/);
      if (!match) throw new Error('Invalid data URL format');
      const mime = match[1];
      const bstr = atob(arr[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while(n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      return new Blob([u8arr], {type: mime});
    } else {
      // Handle plain base64 string
      const byteString = atob(dataurl);
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      return new Blob([ab], { type: 'image/jpeg' }); // Default to JPEG if no mime type
    }
  } catch (error) {
    console.error('Error converting image:', error);
    throw new Error('Invalid image data');
  }
}

// Function for processing images during updates using real test data
export const processImagesForUpdate = async (
  images: {
    onchoImage?: string | null;
    schistoImage?: string | null;
    lfImage?: string | null;
    helminthImage?: string | null;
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
    oncho?: string;
    schistosomiasis?: string;
    lf?: string;
    helminths?: string;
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
    formData.append('createdBy', testData.userId || 'mobile_update');
    if (testData.userId) {
      formData.append('userId', testData.userId);
    }
    
    // Add images if provided
    if (images.onchoImage) {
      formData.append("onchoImage", {
        uri: images.onchoImage,
        name: "oncho.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (images.schistoImage) {
      formData.append("schistoImage", {
        uri: images.schistoImage,
        name: "schisto.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (images.lfImage) {
      formData.append("lfImage", {
        uri: images.lfImage,
        name: "lf.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (images.helminthImage) {
      formData.append("helminthImage", {
        uri: images.helminthImage,
        name: "helminth.jpg",
        type: "image/jpeg",
      } as any);
    }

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
        oncho: convertResult(result.oncho),
        schistosomiasis: convertResult(result.schistosomiasis),
        lf: convertResult(result.lf),
        helminths: convertResult(result.helminths),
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

export const uploadTest = async (testData: TestData) => {
  const isConnected = await checkConnectivity();

  if (!isConnected) {
    // Save locally with pending status
    await createTest({
      ...testData,
      syncStatus: "pending",
    });
    return { success: true, offline: true };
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
    
    if (testData.onchoImage) {
      formData.append("onchoImage", {
        uri: testData.onchoImage,
        name: "oncho.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (testData.schistoImage) {
      formData.append("schistoImage", {
        uri: testData.schistoImage,
        name: "schisto.jpg",
        type: "image/jpeg",
      } as any);
    }
      if (testData.lfImage) {
      formData.append("lfImage", {
        uri: testData.lfImage,
        name: "lf.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (testData.helminthImage) {
      formData.append("helminthImage", {
        uri: testData.helminthImage,
        name: "helminth.jpg",
        type: "image/jpeg",
      } as any);
    }
    
    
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
      // Save locally with synced status
      await createTest({
        ...testData,
        syncStatus: "synced",
      });
      return { success: true, offline: false };
    } else {
      // Save locally with failed status
      await createTest({
        ...testData,
        syncStatus: "failed",
      });
      return { success: false, offline: false };
    }
  } catch (error) {
    console.log("Upload error:", error);
    // Save locally with failed status
    await createTest({
      ...testData,
      syncStatus: "failed",
    });
    return { success: false, offline: false };
  }
};

// Function to sync test updates to server
// Function to update existing test using the same method as create
export const updateExistingTest = async (testData: TestData, existingTestId: string) => {
  const isConnected = await checkConnectivity();

  if (!isConnected) {
    // Save locally with pending status for sync later
    await createTest({
      ...testData,
      syncStatus: "pending",
    });
    return { success: true, offline: true };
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
    
    if (testData.onchoImage) {
      formData.append("onchoImage", {
        uri: testData.onchoImage,
        name: "oncho.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (testData.schistoImage) {
      formData.append("schistoImage", {
        uri: testData.schistoImage,
        name: "schisto.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (testData.lfImage) {
      formData.append("lfImage", {
        uri: testData.lfImage,
        name: "lf.jpg",
        type: "image/jpeg",
      } as any);
    }
    if (testData.helminthImage) {
      formData.append("helminthImage", {
        uri: testData.helminthImage,
        name: "helminth.jpg",
        type: "image/jpeg",
      } as any);
    }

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
      // Save locally with synced status
      await createTest({
        ...testData,
        syncStatus: "synced",
      });
      return { success: true, offline: false };
    } else {
      // Save locally with failed status
      await createTest({
        ...testData,
        syncStatus: "failed",
      });
      return { success: false, offline: false };
    }
  } catch (error) {
    console.error("Error updating test:", error);
    // Save locally with failed status
    await createTest({
      ...testData,
      syncStatus: "failed",
    });
    return { success: false, offline: false };
  }
};

export const syncTestUpdate = async (testData: TestData, serverTestId: string): Promise<boolean> => {
  const isConnected = await checkConnectivity();
  
  if (!isConnected) {
    console.log('No internet connection, cannot sync test update');
    return false;
  }

  try {
    // Use the tests API to update the existing test
    const updateData = {
      name: testData.name,
      age: testData.age,
      gender: testData.gender,
      location: testData.location,
      // Include ML results if available
      ...(testData.onchoImage && { oncho: 'processed' }), // We'll need to process images again
      ...(testData.schistoImage && { schistosomiasis: 'processed' }),
      ...(testData.lfImage && { lf: 'processed' }),
      ...(testData.helminthImage && { helminths: 'processed' }),
    };

    const response = await fetch(`${getApiBaseUrl()}/api/tests/${serverTestId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(updateData),
    });

    if (!response.ok) {
      throw new Error(`Server responded with status: ${response.status}`);
    }

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.error('Error syncing test update:', error);
    return false;
  }
};

export const syncPendingTests = async (options?: {
  onProgress?: (info: { index: number; total: number; test: Test }) => void;
  onStatus?: (message: string) => void;
  shouldCancel?: () => boolean;
}): Promise<{ total: number; synced: number; failed: number }> => {
  try {
    const pendingTests = await getPendingTests();
    const total = pendingTests.length;
    let synced = 0;
    let failed = 0;

    for (let i = 0; i < pendingTests.length; i++) {
      const test = pendingTests[i];

      if (options?.shouldCancel && options.shouldCancel()) {
        options.onStatus?.("Sync cancelled by user");
        break;
      }

      options?.onStatus?.(`Syncing test ${i + 1} of ${total}`);
      options?.onProgress?.({ index: i, total, test });

      try {
        const formData = new FormData();
        formData.append('participantId', test.participantId);
        formData.append('name', test.name);
        formData.append('age', String(test.age));
        formData.append('gender', test.gender);
        formData.append('location', test.location);
        formData.append('createdAt', test.createdAt);
        formData.append('createdBy', test.createdBy);

        if (test.onchoImage) {
          formData.append('onchoImage', { uri: test.onchoImage, name: 'onchoImage.jpg', type: 'image/jpeg' } as any);
        }
        if (test.schistoImage) {
          formData.append('schistoImage', { uri: test.schistoImage, name: 'schistoImage.jpg', type: 'image/jpeg' } as any);
        }
        if (test.lfImage) {
          formData.append('lfImage', { uri: test.lfImage, name: 'lfImage.jpg', type: 'image/jpeg' } as any);
        }
        if (test.helminthImage) {
          formData.append('helminthImage', { uri: test.helminthImage, name: 'helminthImage.jpg', type: 'image/jpeg' } as any);
        }

        const response = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'multipart/form-data' },
          body: formData,
        });

        if (response.ok) {
          await updateTestSyncStatus(test.id!, 'synced');
          synced += 1;
        } else {
          await updateTestSyncStatus(test.id!, 'failed');
          failed += 1;
        }
      } catch (error) {
        console.log('Sync error for test', test.id, ':', error);
        await updateTestSyncStatus(test.id!, 'failed');
        failed += 1;
      }

      // Report progress after each test result
      options?.onProgress?.({ index: i + 1, total, test });
    }

    return { total, synced, failed };
  } catch (error) {
    console.error('Sync error:', error);
    return { total: 0, synced: 0, failed: 0 };
  }
};
