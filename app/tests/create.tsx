import * as ImagePicker from "expo-image-picker";
import { router, Stack, Link } from "expo-router";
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

type TestImage = {
  testImage: string | null;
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
  
  // Image state
  const [testImage, setTestImage] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [previewVisible, setPreviewVisible] = useState(false);
  const [currentEditType, setCurrentEditType] = useState<keyof TestImage | null>(null);
  
  // Analysis modal state
  const [analysisModalVisible, setAnalysisModalVisible] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  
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
    setTestImage(null);
  };

  const chooseFromLibrary = async (type: keyof TestImage) => {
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

  const takePhoto = async (type: keyof TestImage) => {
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

  const setImageForType = (type: keyof TestImage, uri: string | null) => {
    if (type === "testImage") setTestImage(uri);
  };

  const openImageOptions = (type: keyof TestImage, currentUri: string | null) => {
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
        testImage: testImage || undefined,
        createdBy: user?.email ?? "unknown@example.com",
        userId: user?.id,  // Send user ID for direct foreign key reference
        createdAt: new Date().toISOString(),
        syncStatus: "pending" as const,
      };

      const result = await uploadTest(testData);

      if (result.offline) {
        Alert.alert(
          "No Internet Connection",
          "Please check your internet connection and try again. Database functionality is disabled."
        );
      } else if (result.success) {
        // Show analysis results in modal if available, otherwise show success message
        if (result.analysis) {
          setAnalysisResult(result.analysis);
          setAnalysisModalVisible(true);
        } else {
          Alert.alert("Success", "Test created and uploaded successfully!");
        }
        
       // resetForm();
        //router.push("/(tabs)/tests");
      } else {
        Alert.alert(
          "Upload Failed",
          "Failed to upload test. Please check your connection and try again."
        );
      }
    } catch (error) {
      console.error("Error uploading test:", error);
      Alert.alert("Error", "Failed to upload test. Please try again.");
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

          {/* Test Image */}
          <View style={{ marginTop: 20 }}>
            <Text
              style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10, color: isDark ? '#FFFFFF' : '#111827' }}
            >
              Test Image
            </Text>

            <View style={{ marginBottom: 15 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Text style={{ fontWeight: '600', color: isDark ? '#FFFFFF' : '#111827' }}>Test Image</Text>
                <TouchableOpacity
                  onPress={() => openImageOptions("testImage", testImage)}
                  style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#2563EB', alignItems: 'center', justifyContent: 'center' }}
                  accessibilityLabel="Test image options"
                  accessibilityRole="button"
                >
                  <Ionicons name="camera" size={22} color="#fff" />
                </TouchableOpacity>
              </View>
              {testImage && (
                <Pressable onPress={() => openImageOptions("testImage", testImage)}>
                  <Image
                    source={{ uri: testImage }}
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

          {/* Analysis Results Modal - Scrollable */}
          <Modal visible={analysisModalVisible} transparent animationType="slide" onRequestClose={() => setAnalysisModalVisible(false)}>
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
              <View style={{ 
                backgroundColor: isDark ? '#1F2937' : '#FFFFFF', 
                borderRadius: 16, 
                padding: 20, 
                width: '95%', 
                maxHeight: '85%',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 8,
                elevation: 8,
              }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <Text style={{ 
                    fontSize: 20, 
                    fontWeight: 'bold', 
                    color: isDark ? '#FFFFFF' : '#111827',
                    flex: 1
                  }}>
                    AI Analysis Results
                  </Text>
                  <TouchableOpacity 
                    onPress={() => setAnalysisModalVisible(false)}
                    style={{ padding: 8 }}
                  >
                    <Ionicons name="close-circle" size={24} color={isDark ? '#9CA3AF' : '#6B7280'} />
                  </TouchableOpacity>
                </View>
                
                {analysisResult && (
                  <ScrollView 
                    style={{ maxHeight: 400 }}
                    showsVerticalScrollIndicator={true}
                    contentContainerStyle={{ paddingRight: 8 }}
                  >
                    <View style={{ marginBottom: 16 }}>
                      <Text style={{ 
                        fontWeight: '600', 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        marginBottom: 8,
                        fontSize: 16
                      }}>
                        Description:
                      </Text>
                      <View style={{ 
                        backgroundColor: isDark ? '#374151' : '#F3F4F6', 
                        padding: 12, 
                        borderRadius: 8,
                        borderLeftWidth: 3,
                        borderLeftColor: '#2563EB'
                      }}>
                        <Text style={{ 
                          color: isDark ? '#D1D5DB' : '#374151', 
                          fontSize: 14,
                          lineHeight: 20
                        }}>
                          {analysisResult.description || 'N/A'}
                        </Text>
                      </View>
                    </View>
                    
                    <View style={{ marginBottom: 16 }}>
                      <Text style={{ 
                        fontWeight: '600', 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        marginBottom: 8,
                        fontSize: 16
                      }}>
                        Confidence:
                      </Text>
                      <Text style={{ 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        fontSize: 14,
                        backgroundColor: isDark ? '#374151' : '#F3F4F6',
                        padding: 8,
                        borderRadius: 6
                      }}>
                        {analysisResult.confidence || 'N/A'}
                      </Text>
                    </View>
                    
                    <View style={{ marginBottom: 16 }}>
                      <Text style={{ 
                        fontWeight: '600', 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        marginBottom: 8,
                        fontSize: 16
                      }}>
                        Filename:
                      </Text>
                      <Text style={{ 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        fontSize: 14,
                        backgroundColor: isDark ? '#374151' : '#F3F4F6',
                        padding: 8,
                        borderRadius: 6
                      }}>
                        {analysisResult.filename || 'N/A'}
                      </Text>
                    </View>
                    
                    <View style={{ marginBottom: 16 }}>
                      <Text style={{ 
                        fontWeight: '600', 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        marginBottom: 8,
                        fontSize: 16
                      }}>
                        Timestamp:
                      </Text>
                      <Text style={{ 
                        color: isDark ? '#D1D5DB' : '#374151', 
                        fontSize: 14,
                        backgroundColor: isDark ? '#374151' : '#F3F4F6',
                        padding: 8,
                        borderRadius: 6
                      }}>
                        {analysisResult.timestamp || 'N/A'}
                      </Text>
                    </View>
                  </ScrollView>
                )}
                
                <View style={{ marginTop: 20, flexDirection: 'row', justifyContent: 'center' }}>
                  <TouchableOpacity
                    onPress={() => setAnalysisModalVisible(false)}
                    style={{
                      backgroundColor: '#2563EB',
                      paddingHorizontal: 24,
                      paddingVertical: 12,
                      borderRadius: 8,
                      alignItems: 'center',
                      minWidth: 100
                    }}
                  >
                    <Text style={{ color: 'white', fontWeight: '600', fontSize: 16 }}>
                      Close
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </View>
      </ScrollView>
    </Screen>
  );
}
