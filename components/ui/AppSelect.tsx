import React, { useState } from "react";
import { Modal, Text, TextStyle, TouchableOpacity, View, ViewStyle } from "react-native";

interface Option {
  label: string;
  value: string;
}

interface AppSelectProps {
  label?: string;
  value?: string;
  onValueChange: (value: string) => void;
  options: Option[];
  error?: string;
  placeholder?: string;
  containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
  selectStyle?: ViewStyle;
  optionStyle?: ViewStyle;
  optionTextStyle?: TextStyle;
}

export default function AppSelect({
  label,
  value,
  onValueChange,
  options,
  error,
  placeholder = "Select an option",
  containerStyle,
  labelStyle,
  selectStyle,
  optionStyle,
  optionTextStyle
}: AppSelectProps) {
  const [modalVisible, setModalVisible] = useState(false);
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <View style={[{ width: '100%', marginBottom: 16 }, containerStyle]}>
      {label && <Text style={[{ fontSize: 14, fontWeight: '500', marginBottom: 6, color: '#374151' }, labelStyle]}>{label}</Text>}
      <TouchableOpacity
        style={[
          {
            width: '100%',
            height: 44,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: error ? '#ef4444' : '#d1d5db',
            paddingHorizontal: 14,
            justifyContent: 'center',
            backgroundColor: '#fff',
          },
          selectStyle
        ]}
        onPress={() => setModalVisible(true)}
      >
        <Text style={{ fontSize: 16, color: value ? '#111827' : '#9ca3af' }}>
          {selectedOption?.label || placeholder}
        </Text>
      </TouchableOpacity>
      {error && <Text style={{ color: '#ef4444', fontSize: 13, marginTop: 4 }}>{error}</Text>}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: '#fff', padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center', color: '#111827' }}>{label || 'Select'}</Text>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }, optionStyle]}
                onPress={() => {
                  onValueChange(option.value);
                  setModalVisible(false);
                }}
              >
                <Text style={[
                  { fontSize: 16, textAlign: 'center', color: value === option.value ? '#2563eb' : '#111827', fontWeight: value === option.value ? 'bold' : 'normal' },
                  optionTextStyle
                ]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={{ marginTop: 16, paddingVertical: 14 }} onPress={() => setModalVisible(false)}>
              <Text style={{ fontSize: 16, color: '#ef4444', textAlign: 'center', fontWeight: 'bold' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
