import { Text, View, ViewProps } from "react-native";

interface FormFieldProps extends ViewProps {
  label?: string;
  error?: string;
  labelStyle?: any;
  errorStyle?: any;
  containerStyle?: any;
}

export function FormField({
  label,
  error,
  labelStyle,
  errorStyle,
  containerStyle,
  children,
  ...props
}: FormFieldProps) {
  return (
    <View style={[{ width: '100%', marginBottom: 16 }, containerStyle]} {...props}>
      {label && (
        <Text style={[{ fontSize: 14, fontWeight: '500', marginBottom: 6, color: '#374151' }, labelStyle]}>
          {label}
        </Text>
      )}
      {children}
      {error && <Text style={[{ color: '#ef4444', fontSize: 13, marginTop: 4 }, errorStyle]}>{error}</Text>}
    </View>
  );
}
