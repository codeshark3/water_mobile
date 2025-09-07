import React, { useState } from "react";
import { Modal, Text, TextStyle, TouchableOpacity, View, ViewStyle } from "react-native";
import { useTheme } from "../../theme/ThemeProvider";
import AppText from "./AppText";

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
  const theme = useTheme();

  return (
    <View style={[{ width: '100%', marginBottom: 16 }, containerStyle]}>
      {label && <AppText style={[{ fontSize: 14, fontWeight: '500', marginBottom: 6 }, labelStyle]}>{label}</AppText>}
      <TouchableOpacity
        style={[
          {
            width: '100%',
            height: 44,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: error ? theme.danger : theme.cardBorder,
            paddingHorizontal: 14,
            justifyContent: 'center',
            backgroundColor: theme.card,
          },
          selectStyle
        ]}
        onPress={() => setModalVisible(true)}
      >
        <AppText style={{ fontSize: 16 }} color={value ? undefined : 'muted'}>
          {selectedOption?.label || placeholder}
        </AppText>
      </TouchableOpacity>
      {error && <AppText color="danger" style={{ fontSize: 13, marginTop: 4 }}>{error}</AppText>}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <View style={{ borderTopLeftRadius: 20, borderTopRightRadius: 20, backgroundColor: theme.card, padding: 20 }}>
            <AppText style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' }}>{label || 'Select'}</AppText>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[{ paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: theme.cardBorder }, optionStyle]}
                onPress={() => {
                  onValueChange(option.value);
                  setModalVisible(false);
                }}
              >
                <AppText
                  style={[{ fontSize: 16, textAlign: 'center', fontWeight: value === option.value ? 'bold' : 'normal' }, optionTextStyle]}
                  color={value === option.value ? 'primary' : undefined}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={{ marginTop: 16, paddingVertical: 14 }} onPress={() => setModalVisible(false)}>
              <AppText color="danger" style={{ fontSize: 16, textAlign: 'center', fontWeight: 'bold' }}>Cancel</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
