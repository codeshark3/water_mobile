import * as ImagePicker from "expo-image-picker";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import { Alert, Button, Image, ScrollView, Text, View } from "react-native";
import AppInput from "~/components/ui/AppInput";
import AppSelect from "~/components/ui/AppSelect";
import Screen from "~/components/ui/Screen";
import { uploadTest } from "~/services/sync";
import { useAuthStore } from "~/store/useAuthStore";
type FormData = {
  name: string;
  age: number;
  gender: string;
  location: string;
  participantId: string;
};

type FormErrors = {
  name?: string;
  age?: string;
  gender?: string;
  location?: string;
  participantId?: string;
};

type TestImages = {
  oncho: string | null;
  schisto: string | null;
  lf: string | null;
  helminth: string | null;
};

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export default function CreateTest() {
  const { user } = useAuthStore();
  
  // Form state
  const [formData, setFormData] = useState<FormData>({
    name: "",
    age: 0,
    gender: "",
    location: "",
    participantId: "",
  });
  
  // Form errors
  const [errors, setErrors] = useState<FormErrors>({});
  
  // Image states
  const [onchoImage, setOnchoImage] = useState<string | null>(null);
  const [schistoImage, setSchistoImage] = useState<string | null>(null);
  const [lfImage, setLfImage] = useState<string | null>(null);
  const [helminthImage, setHelminthImage] = useState<string | null>(null);

  // Update form field
  const updateField = (field: keyof FormData, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  // Validation function
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.participantId.trim()) {
      newErrors.participantId = "Participant ID is required";
    }

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.age || formData.age <= 0) {
      newErrors.age = "Valid age is required";
    }

    if (!formData.gender) {
      newErrors.gender = "Gender is required";
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      name: "",
      age: 0,
      gender: "",
      location: "",
      participantId: "",
    });
    setErrors({});
    setOnchoImage(null);
    setSchistoImage(null);
    setLfImage(null);
    setHelminthImage(null);
  };

  const pickImage = async (type: keyof TestImages) => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
      base64: true,
    });

    if (!result.canceled && result.assets[0]) {
      const selectedImage = result.assets[0].uri;

      if (type === "oncho") {
        setOnchoImage(selectedImage);
      } else if (type === "schisto") {
        setSchistoImage(selectedImage);
      } else if (type === "lf") {
        setLfImage(selectedImage);
      } else if (type === "helminth") {
        setHelminthImage(selectedImage);
      }
    }
  };

  const onSubmit = async () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fill in all required fields");
      return;
    }

    try {
      const testData = {
        participantId: formData.participantId,
        name: formData.name,
        age: formData.age,
        gender: formData.gender,
        location: formData.location,
        onchoImage: onchoImage || undefined,
        schistoImage: schistoImage || undefined,
        lfImage: lfImage || undefined,
        helminthImage: helminthImage || undefined,
        createdBy: user?.email ?? "unknown",
        createdAt: new Date().toISOString(),
        syncStatus: "pending" as const,
      };

      const result = await uploadTest(testData);

      if (result.offline) {
        Alert.alert(
          "Offline Mode",
          "Test saved locally and will be uploaded when online"
        );
      } else if (result.success) {
        Alert.alert("Success", "Test created and uploaded successfully!");
       // resetForm();
        //router.push("/(tabs)/tests");
      } else {
        Alert.alert(
          "Warning",
          "Test saved locally but upload failed. Will retry later."
        );
      }
    } catch (error) {
      console.error("Error saving test:", error);
      Alert.alert("Error", "Failed to save test");
    }
  };

  return (
    <Screen>
      
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ flex: 1, padding: 20 }}>
          <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 10 }}>
            Create Test
          </Text>
          
          <AppInput
            label="Participant ID"
            value={formData.participantId}
            onChangeText={(text) => updateField("participantId", text)}
            error={errors.participantId}
            placeholder="Enter participant ID"
          />

          <AppInput
            label="Name"
            value={formData.name}
            onChangeText={(text) => updateField("name", text)}
            error={errors.name}
            placeholder="Enter name"
          />
          
          <View style={{ flexDirection: "row", gap: 16, marginBottom: 16 }}>
            <View style={{ flex: 1 }}>
              <AppInput
                label="Age"
                value={formData.age.toString()}
                onChangeText={(text) => updateField("age", parseInt(text) || 0)}
                error={errors.age}
                placeholder="Enter age"
                keyboardType="numeric"
                containerStyle={{ marginBottom: 0 }}
              />
            </View>

            <View style={{ flex: 1 }}>
              <AppSelect
                label="Gender"
                value={formData.gender}
                onValueChange={(value) => updateField("gender", value)}
                options={genderOptions}
                error={errors.gender}
                placeholder="Select gender"
                containerStyle={{ marginBottom: 0 }}
              />
            </View>
          </View>
          
          <AppInput
            label="Location"
            value={formData.location}
            onChangeText={(text) => updateField("location", text)}
            error={errors.location}
            placeholder="Enter location"
          />

          {/* Image Pickers */}
          <View style={{ marginTop: 20 }}>
            <Text
              style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}
            >
              Test Images
            </Text>

            <View style={{ marginBottom: 15 }}>
              <Button
                title="Pick Oncho Image"
                onPress={() => pickImage("oncho")}
              />
              {onchoImage && (
                <Image
                  source={{ uri: onchoImage }}
                  style={{ width: 100, height: 100, marginTop: 10 }}
                />
              )}
            </View>

            <View style={{ marginBottom: 15 }}>
              <Button
                title="Pick Schisto Image"
                onPress={() => pickImage("schisto")}
              />
              {schistoImage && (
                <Image
                  source={{ uri: schistoImage }}
                  style={{ width: 100, height: 100, marginTop: 10 }}
                />
              )}
            </View>

            <View style={{ marginBottom: 15 }}>
              <Button title="Pick LF Image" onPress={() => pickImage("lf")} />
              {lfImage && (
                <Image
                  source={{ uri: lfImage }}
                  style={{ width: 100, height: 100, marginTop: 10 }}
                />
              )}
            </View>

            <View style={{ marginBottom: 15 }}>
              <Button
                title="Pick Helminth Image"
                onPress={() => pickImage("helminth")}
              />
              {helminthImage && (
                <Image
                  source={{ uri: helminthImage }}
                  style={{ width: 100, height: 100, marginTop: 10 }}
                />
              )}
            </View>
          </View>

          {/* Submit Button */}
          <Button title="Create Test" onPress={onSubmit} />
        </View>
      </ScrollView>
    </Screen>
  );
}
