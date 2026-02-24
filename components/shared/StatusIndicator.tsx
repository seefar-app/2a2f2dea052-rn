import React, { useEffect, useRef } from 'react';
import { View, Animated } from 'react-native';

interface StatusIndicatorProps {
  isActive?: boolean;
  size?: number;
  color?: string;
}

export function StatusIndicator({ isActive = true, size = 10, color }: StatusIndicatorProps) {
  const pulse = useRef(new Animated.Value(1)).current;
  const pulseOpacity = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (isActive) {
      const animation = Animated.loop(
        Animated.parallel([
          Animated.sequence([
            Animated.timing(pulse, { toValue: 1.8, duration: 1000, useNativeDriver: true }),
            Animated.timing(pulse, { toValue: 1, duration: 1000, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(pulseOpacity, { toValue: 0, duration: 1000, useNativeDriver: true }),
            Animated.timing(pulseOpacity, { toValue: 0.8, duration: 1000, useNativeDriver: true }),
          ]),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [isActive]);

  const dotColor = color || (isActive ? '#10b981' : '#64748b');

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      {isActive && (
        <Animated.View
          style={{
            position: 'absolute',
            width: size * 2,
            height: size * 2,
            borderRadius: size,
            backgroundColor: dotColor,
            opacity: pulseOpacity,
            transform: [{ scale: pulse }],
          }}
        />
      )}
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: dotColor,
        }}
      />
    </View>
  );
}