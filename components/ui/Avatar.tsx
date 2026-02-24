import React from 'react';
import { View, Text, Image } from 'react-native';

interface AvatarProps {
  uri?: string;
  name?: string;
  size?: number;
  showStatus?: boolean;
  isOnline?: boolean;
}

export function Avatar({ uri, name, size = 48, showStatus = false, isOnline = false }: AvatarProps) {
  const getInitials = (n: string) => {
    return n
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const fontSize = size * 0.35;

  return (
    <View style={{ position: 'relative', width: size, height: size }}>
      {uri ? (
        <Image
          source={{ uri }}
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: 2,
            borderColor: 'rgba(139,92,246,0.4)',
          }}
          resizeMode="cover"
        />
      ) : (
        <View
          style={{
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: '#312e81',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: 'rgba(139,92,246,0.4)',
          }}
        >
          <Text style={{ color: '#a78bfa', fontSize, fontWeight: '700' }}>
            {name ? getInitials(name) : '?'}
          </Text>
        </View>
      )}
      {showStatus && (
        <View
          style={{
            position: 'absolute',
            bottom: 1,
            right: 1,
            width: size * 0.28,
            height: size * 0.28,
            borderRadius: (size * 0.28) / 2,
            backgroundColor: isOnline ? '#10b981' : '#64748b',
            borderWidth: 2,
            borderColor: '#0f172a',
          }}
        />
      )}
    </View>
  );
}