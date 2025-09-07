export type Theme = {
  background: string;
  foreground: string;
  card: string;
  cardBorder: string;
  muted: string;
  primary: string;
  danger: string;
  success: string;
  white: string;
  black: string;
};

export const lightTheme: Theme = {
  background: '#ffffff',
  foreground: '#111827',
  card: '#ffffff',
  cardBorder: '#e5e7eb',
  muted: '#6b7280',
  primary: '#2563EB',
  danger: '#ef4444',
  success: '#10b981',
  white: '#ffffff',
  black: '#000000',
};

export const darkTheme: Theme = {
  background: '#0b0f17',
  foreground: '#E5E7EB',
  card: '#111827',
  cardBorder: '#374151',
  muted: '#9CA3AF',
  primary: '#2563EB',
  danger: '#ef4444',
  white: '#ffffff',
  success: '#10b981',
  black: '#000000',
}; 