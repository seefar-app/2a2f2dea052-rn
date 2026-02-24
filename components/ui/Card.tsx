import React, { useRef } from 'react';
import { View, TouchableOpacity, Animated, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  variant?: 'default' | 'elevated' | 'flat' | 'outlined';
  padding?: number;
}

export function Card({ children, style, onPress, variant = 'default', padding = 16 }: CardProps) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (onPress) {
      Animated.spring(scale, { toValue: 0.98, useNativeDriver: true, speed: 50 }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 50 }).start();
  };

  const handlePress = () => {
    if (onPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }
  };

  const getCardStyle = (): ViewStyle => ({
    backgroundColor: '#1e293b',
    borderRadius: 20,
    padding,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    ...(variant === 'elevated' && {
      shadowColor: '#8b5cf6',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    }),
    ...(variant === 'outlined' && {
      backgroundColor: 'transparent',
      borderColor: 'rgba(139,92,246,0.3)',
      borderWidth: 1.5,
    }),
    ...(variant === 'flat' && {
      backgroundColor: 'rgba(255,255,255,0.04)',
      borderColor: 'transparent',
    }),
  });

  if (onPress) {
    return (
      <Animated.View style={{ transform: [{ scale }] }}>
        <TouchableOpacity
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
          style={[getCardStyle(), style]}
        >
          {children}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return <View style={[getCardStyle(), style]}>{children}</View>;
}