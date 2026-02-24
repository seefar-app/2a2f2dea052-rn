import { useColorScheme } from 'react-native';
import { Colors } from '@/constants/Colors';

export function useTheme() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = isDark ? Colors.dark : Colors.dark; // Force dark for Midnight Elegance theme
  return { colors, isDark: true, scheme: 'dark' as const };
}