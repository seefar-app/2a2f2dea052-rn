import React from 'react';
import { View, ViewProps } from 'react-native';

interface ThemedViewProps extends ViewProps {
  variant?: 'background' | 'surface' | 'card';
}

export function ThemedView({ style, variant = 'background', ...props }: ThemedViewProps) {
  const bgColors = {
    background: '#0f172a',
    surface: '#1e293b',
    card: '#172033',
  };

  return <View style={[{ backgroundColor: bgColors[variant] }, style]} {...props} />;
}