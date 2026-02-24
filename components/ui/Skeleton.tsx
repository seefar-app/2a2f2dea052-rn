import React, { useEffect, useRef } from 'react';
import { Animated, View, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style }: SkeletonProps) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 1000, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 1000, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: '#334155',
          opacity,
        },
        style,
      ]}
    />
  );
}

export function OrderSkeleton() {
  return (
    <View style={{ backgroundColor: '#1e293b', borderRadius: 20, padding: 16, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
        <Skeleton width={120} height={16} borderRadius={8} />
        <Skeleton width={80} height={22} borderRadius={11} />
      </View>
      <Skeleton width="90%" height={14} borderRadius={7} style={{ marginBottom: 8 }} />
      <Skeleton width="75%" height={14} borderRadius={7} style={{ marginBottom: 16 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Skeleton width={80} height={30} borderRadius={15} />
        <Skeleton width={80} height={30} borderRadius={15} />
        <Skeleton width={80} height={30} borderRadius={15} />
      </View>
    </View>
  );
}