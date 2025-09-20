import * as ImagePicker from "expo-image-picker";
import { router, Stack } from "expo-router";
import React, { useState } from "react";
import { Alert, Button, Image, ScrollView, Text, View, Pressable, Modal, TouchableOpacity, useColorScheme } from "react-native";
import { Ionicons } from "@expo/vector-icons";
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
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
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
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentEditType, setCurrentEditType] = useState<keyof TestImages | null>(null);
  
  // Loading state
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const chooseFromLibrary = async (type: keyof TestImages) => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (perm.status !== "granted") {
      Alert.alert("Permission required", "Please allow photo library access.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageForType(type, uri);
    }
  };

  const takePhoto = async (type: keyof TestImages) => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (perm.status !== "granted") {
      Alert.alert("Permission required", "Please allow camera access.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setImageForType(type, uri);
    }
  };

  const setImageForType = (type: keyof TestImages, uri: string | null) => {
    if (type === "oncho") setOnchoImage(uri);
    else if (type === "schisto") setSchistoImage(uri);
    else if (type === "lf") setLfImage(uri);
    else if (type === "helminth") setHelminthImage(uri);
  };

  const openImageOptions = (type: keyof TestImages, currentUri: string | null) => {
    const options: { text: string; onPress: () => void; style?: "cancel" | "destructive" }[] = [
      { text: "Take Photo", onPress: () => takePhoto(type) },
      { text: "Choose from Gallery", onPress: () => chooseFromLibrary(type) },
    ];
    if (currentUri) {
      options.push({ text: "View", onPress: () => { setPreviewUri(currentUri); setPreviewVisible(true); setCurrentEditType(type); } });
      options.push({ text: "Remove", style: "destructive", onPress: () => setImageForType(type, null) });
    }
    options.push({ text: "Cancel", style: "cancel", onPress: () => {} });
    Alert.alert("Select Image", "Choose an option", options);
  };

  const onSubmit = async () => {
    if (!validateForm()) {
      Alert.alert("Validation Error", "Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    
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
        createdBy: user?.email ?? "unknown@example.com",
        userId: user?.id,  // Send user ID for direct foreign key reference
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
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Screen>
      
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={{ flex: 1, padding: 20 }}>
          <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 10, color: isDark ? '#FFFFFF' : '#111827' }}>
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
              style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10, color: isDark ? '#FFFFFF' : '#111827' }}
            >
              Test Images
            </Text>

            <View style={{ marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Text style={{ fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827' }}>Oncho</Text>
                <TouchableOpacity
                  onPress={() => openImageOptions("oncho", onchoImage)}
                  style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}
                  accessibilityLabel="Oncho image options"
                  accessibilityRole="button"
                >
                  <Ionicons name="camera" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
              {onchoImage && (
                <Pressable onPress={() => openImageOptions("oncho", onchoImage)}>
                <Image
                  source={{ uri: onchoImage }}
                    style={{ width: 120, height: 120, marginTop: 10, borderRadius: 8 }}
                />
                </Pressable>
              )}
            </View>

            <View style={{ marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Text style={{ fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827' }}>Schisto</Text>
                <TouchableOpacity
                  onPress={() => openImageOptions("schisto", schistoImage)}
                  style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}
                  accessibilityLabel="Schisto image options"
                  accessibilityRole="button"
                >
                  <Ionicons name="camera" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
              {schistoImage && (
                <Pressable onPress={() => openImageOptions("schisto", schistoImage)}>
                <Image
                  source={{ uri: schistoImage }}
                    style={{ width: 120, height: 120, marginTop: 10, borderRadius: 8 }}
                />
                </Pressable>
              )}
            </View>

            <View style={{ marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Text style={{ fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827' }}>LF</Text>
                <TouchableOpacity
                  onPress={() => openImageOptions("lf", lfImage)}
                  style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}
                  accessibilityLabel="LF image options"
                  accessibilityRole="button"
                >
                  <Ionicons name="camera" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
              {lfImage && (
                <Pressable onPress={() => openImageOptions("lf", lfImage)}>
                <Image
                  source={{ uri: lfImage }}
                    style={{ width: 120, height: 120, marginTop: 10, borderRadius: 8 }}
                />
                </Pressable>
              )}
            </View>

            <View style={{ marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Text style={{ fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827'  }}>Helminth</Text>
                <TouchableOpacity
                  onPress={() => openImageOptions("helminth", helminthImage)}
                  style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}
                  accessibilityLabel="Helminth image options"
                  accessibilityRole="button"
                >
                  <Ionicons name="camera" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
              {helminthImage && (
                <Pressable onPress={() => openImageOptions("helminth", helminthImage)}>
                <Image
                  source={{ uri: helminthImage }}
                    style={{ width: 120, height: 120, marginTop: 10, borderRadius: 8 }}
                />
                </Pressable>
              )}
            </View>
          </View>

          {/* Submit Button */}
          <Button 
            title={isSubmitting ? "Creating Test..." : "Create Test"} 
            onPress={onSubmit} 
            disabled={isSubmitting}
          />
          {/* Image Preview Modal */}
          <Modal visible={previewVisible} transparent animationType="fade" onRequestClose={() => setPreviewVisible(false)}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center' }}>
              {previewUri && (
                <Image source={{ uri: previewUri }} style={{ width: '85%', height: '70%', resizeMode: 'contain', borderRadius: 8 }} />
              )}
              <View style={{ height: 16 }} />
              <Button title="Close" onPress={() => setPreviewVisible(false)} />
            </View>
          </Modal>
        </View>
      </ScrollView>
    </Screen>
  );
}
