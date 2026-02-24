import React from 'react';
import { View, Text, TouchableOpacity, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface LocationInputProps {
  label: string;
  address: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
  sublabel?: string;
}

export function LocationInput({
  label,
  address,
  icon = 'location',
  iconColor = '#8b5cf6',
  onPress,
  style,
  sublabel,
}: LocationInputProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          backgroundColor: '#1e293b',
          borderRadius: 16,
          padding: 14,
          borderWidth: 1,
          borderColor: 'rgba(255,255,255,0.06)',
          gap: 12,
        },
        style,
      ]}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: `${iconColor}20`,
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: 2,
        }}
      >
        <Ionicons name={icon} size={18} color={iconColor} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase', marginBottom: 3 }}>
          {label}
        </Text>
        <Text style={{ color: '#f8fafc', fontSize: 14, fontWeight: '500', lineHeight: 20 }} numberOfLines={2}>
          {address}
        </Text>
        {sublabel && (
          <Text style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>{sublabel}</Text>
        )}
      </View>
      {onPress && (
        <Ionicons name="chevron-forward" size={16} color="#475569" style={{ marginTop: 8 }} />
      )}
    </TouchableOpacity>
  );
}