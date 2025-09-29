import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, useColorScheme, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import Screen from "~/components/ui/Screen";
import AppInput from "~/components/ui/AppInput";
import AppText from "~/components/ui/AppText";
import { Button } from "~/components/ui/button";
import { fetchTestByIdFromServer, updateTestOnServer, ServerTest } from "~/services/tests";
import { updateExistingTest } from "~/services/sync"; // Import updateExistingTest function
import { useTheme } from "~/theme/ThemeProvider";
import { useAuthStore } from "~/store/useAuthStore";

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export default function EditTest() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const { user } = useAuthStore();

  const [test, setTest] = useState<ServerTest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isProcessingImages, setIsProcessingImages] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    age: 0,
    gender: "",
    location: "",
    participantId: "",
  });

  const [images, setImages] = useState({
    onchoImage: null as string | null,
    schistoImage: null as string | null,
    lfImage: null as string | null,
    helminthImage: null as string | null,
  });

  useEffect(() => {
    const fetchTest = async () => {
      setIsLoading(true);
      try {
        const result = await fetchTestByIdFromServer(id as string);
        if (result) {
          setTest(result);
          setFormData({
            name: result.name || "",
            age: result.age || 0,
            gender: result.gender || "",
            location: result.location || "",
            participantId: result.participantId || "",
          });
          // Note: Server tests don't have image URIs, they have result strings
          // For editing, we'll keep the existing images or allow new ones
          setImages({
            onchoImage: null, // Server doesn't store image URIs
            schistoImage: null,
            lfImage: null,
            helminthImage: null,
          });
        }
      } catch (error) {
        console.error("Error fetching test:", error);
        Alert.alert("Error", "Failed to load test data");
      } finally {
        setIsLoading(false);
      }
    };
    fetchTest();
  }, [id]);

  const openImageOptions = (imageType: keyof typeof images) => {
    const options = [
      { text: "Camera", onPress: () => pickImage(imageType, "camera") },
      { text: "Gallery", onPress: () => pickImage(imageType, "gallery") },
      { text: "Cancel", style: "cancel" as const },
    ];

    Alert.alert("Select Image", "Choose an option", options);
  };

  const pickImage = async (imageType: keyof typeof images, source: "camera" | "gallery") => {
    try {
      let result;
      if (source === "camera") {
        await ImagePicker.requestCameraPermissionsAsync();
        result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 1,
        });
      } else {
        await ImagePicker.requestMediaLibraryPermissionsAsync();
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          aspect: [4, 3],
          quality: 1,
        });
      }

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;
        
        // Update images state
        setImages(prev => ({
          ...prev,
          [imageType]: imageUri,
        }));
      }
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };


  const validateForm = () => {
    return (
      formData.name.trim() &&
      formData.age > 0 &&
      formData.gender &&
      formData.location.trim()
      // participantId is not editable, so no need to validate it
    );
  };

  const onSubmit = async () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fill in all required fields");
      return;
    }

    if (!test) {
      Alert.alert("Error", "Test data not found");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Use updateExistingTest with the existing test ID
      const testData = {
        participantId: formData.participantId,
        name: formData.name,
        age: formData.age,
        gender: formData.gender,
        location: formData.location,
        onchoImage: images.onchoImage || undefined,
        schistoImage: images.schistoImage || undefined,
        lfImage: images.lfImage || undefined,
        helminthImage: images.helminthImage || undefined,
        createdBy: user?.email ?? "unknown@example.com",
        userId: user?.id,
        createdAt: new Date().toISOString(),
        syncStatus: "pending" as const,
      };

      const result = await updateExistingTest(testData, test.id);

      if (result.offline) {
        Alert.alert(
          "Offline Mode",
          "Test updated locally and will be uploaded when online"
        );
      } else if (result.success) {
        Alert.alert("Success", "Test updated successfully!", [
          { text: "OK", onPress: () => router.back() }
        ]);
      } else {
        Alert.alert(
          "Warning",
          "Test updated locally but upload failed. Will retry later."
        );
      }
    } catch (error) {
      console.error("Error updating test:", error);
      Alert.alert("Error", "Failed to update test");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center">
          <AppText>Loading test data...</AppText>
        </View>
      </Screen>
    );
  }

  if (!test) {
    return (
      <Screen>
        <View className="flex-1 justify-center items-center">
          <AppText>Test not found</AppText>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        <AppText className="text-2xl font-bold mb-6">Edit Test</AppText>

        {/* Basic Information */}
        <AppInput
          label="Participant ID"
          value={formData.participantId}
          onChangeText={(text) => setFormData(prev => ({ ...prev, participantId: text }))}
          placeholder="Enter participant ID"
          editable={false} // Participant ID is the person's identifier - should not be changed
        />

        <AppInput
          label="Name"
          value={formData.name}
          onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
          placeholder="Enter participant name"
        />

        <AppInput
          label="Age"
          value={formData.age.toString()}
          onChangeText={(text) => setFormData(prev => ({ ...prev, age: parseInt(text) || 0 }))}
          placeholder="Enter age"
          keyboardType="numeric"
        />

        <AppInput
          label="Gender"
          value={formData.gender}
          onChangeText={(text) => setFormData(prev => ({ ...prev, gender: text }))}
          placeholder="Enter gender (male/female)"
        />

        <AppInput
          label="Location"
          value={formData.location}
          onChangeText={(text) => setFormData(prev => ({ ...prev, location: text }))}
          placeholder="Enter location"
        />

        {/* Images Section */}
        <AppText className="text-lg font-semibold mb-4 mt-6">Images</AppText>

        <View className="space-y-4">
          {/* Oncho Image */}
          <View>
            <AppText className="text-sm font-medium mb-2">Oncho Image</AppText>
            <Button
              variant="outline"
              onPress={() => openImageOptions("onchoImage")}
              disabled={isProcessingImages}
            >
              {isProcessingImages ? "Processing..." : (images.onchoImage ? "Change Oncho Image" : "Select Oncho Image")}
            </Button>
            {images.onchoImage && (
              <AppText className="text-xs text-green-600">✓ Image selected</AppText>
            )}
          </View>

          {/* Schisto Image */}
          <View>
            <AppText className="text-sm font-medium mb-2">Schistosomiasis Image</AppText>
            <Button
              variant="outline"
              onPress={() => openImageOptions("schistoImage")}
              disabled={isProcessingImages}
            >
              {isProcessingImages ? "Processing..." : (images.schistoImage ? "Change Schisto Image" : "Select Schisto Image")}
            </Button>
            {images.schistoImage && (
              <AppText className="text-xs text-green-600">✓ Image selected</AppText>
            )}
          </View>

          {/* LF Image */}
          <View>
            <AppText className="text-sm font-medium mb-2">Lymphatic Filariasis Image</AppText>
            <Button
              variant="outline"
              onPress={() => openImageOptions("lfImage")}
              disabled={isProcessingImages}
            >
              {isProcessingImages ? "Processing..." : (images.lfImage ? "Change LF Image" : "Select LF Image")}
            </Button>
            {images.lfImage && (
              <AppText className="text-xs text-green-600">✓ Image selected</AppText>
            )}
          </View>

          {/* Helminth Image */}
          <View>
            <AppText className="text-sm font-medium mb-2">Helminth Image</AppText>
            <Button
              variant="outline"
              onPress={() => openImageOptions("helminthImage")}
              disabled={isProcessingImages}
            >
              {isProcessingImages ? "Processing..." : (images.helminthImage ? "Change Helminth Image" : "Select Helminth Image")}
            </Button>
            {images.helminthImage && (
              <AppText className="text-xs text-green-600">✓ Image selected</AppText>
            )}
          </View>
        </View>

        {/* Submit Button */}
        <View className="mt-8 space-y-4">
          <Button
            variant="primary"
            size="lg"
            onPress={onSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? "Processing..." : "Update Test"}
          </Button>

          <Button
            variant="outline"
            size="lg"
            onPress={() => router.back()}
          >
            Cancel
          </Button>
        </View>
      </ScrollView>
    </Screen>
  );
}
