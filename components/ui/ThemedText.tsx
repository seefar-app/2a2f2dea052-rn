import React from 'react';
import { Text, TextProps } from 'react-native';

interface ThemedTextProps extends TextProps {
  variant?: 'heading' | 'subheading' | 'body' | 'caption' | 'label' | 'accent';
}

export function ThemedText({ style, variant = 'body', ...props }: ThemedTextProps) {
  const textStyles = {
    heading: { color: '#f8fafc', fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
    subheading: { color: '#f8fafc', fontSize: 20, fontWeight: '700' as const },
    body: { color: '#e2e8f0', fontSize: 15, fontWeight: '400' as const },
    caption: { color: '#94a3b8', fontSize: 13, fontWeight: '400' as const },
    label: { color: '#64748b', fontSize: 12, fontWeight: '600' as const, letterSpacing: 0.8, textTransform: 'uppercase' as const },
    accent: { color: '#8b5cf6', fontSize: 15, fontWeight: '600' as const },
  };

  return <Text style={[textStyles[variant], style]} {...props} />;
}