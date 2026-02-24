import { useColorScheme as useNativeColorScheme } from 'react-native';

export function useColorScheme() {
  return 'dark' as const; // Force dark for Midnight Elegance theme
}