import React from 'react';
import { View, Text, ViewStyle } from 'react-native';
import { OrderStatus } from '@/types';
import { StatusColors } from '@/constants/Colors';

interface BadgeProps {
  status: OrderStatus | string;
  style?: ViewStyle;
}

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  arrived_pickup: 'At Pickup',
  loading: 'Loading',
  in_transit: 'In Transit',
  arrived_delivery: 'At Destination',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export function Badge({ status, style }: BadgeProps) {
  const colors = StatusColors[status] || { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8', dot: '#94a3b8' };
  const label = statusLabels[status] || status;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 10,
          paddingVertical: 5,
          borderRadius: 50,
          backgroundColor: colors.bg,
          gap: 5,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors.dot,
        }}
      />
      <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700', letterSpacing: 0.5 }}>
        {label.toUpperCase()}
      </Text>
    </View>
  );
}