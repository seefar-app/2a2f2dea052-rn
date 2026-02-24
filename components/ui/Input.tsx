import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  Animated,
  TextInputProps,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  onIconRightPress?: () => void;
  containerStyle?: ViewStyle;
  helper?: string;
}

export function Input({
  label,
  error,
  icon,
  iconRight,
  onIconRightPress,
  containerStyle,
  helper,
  secureTextEntry,
  ...props
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [secure, setSecure] = useState(secureTextEntry);
  const borderAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = () => {
    setFocused(true);
    Animated.timing(borderAnim, { toValue: 1, duration: 200, useNativeDriver: false }).start();
    props.onFocus?.(undefined as any);
  };

  const handleBlur = () => {
    setFocused(false);
    Animated.timing(borderAnim, { toValue: 0, duration: 200, useNativeDriver: false }).start();
    props.onBlur?.(undefined as any);
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,255,255,0.1)', '#8b5cf6'],
  });

  return (
    <View style={[{ marginBottom: 16 }, containerStyle]}>
      {label && (
        <Text style={{ color: '#94a3b8', fontSize: 13, fontWeight: '600', marginBottom: 8, letterSpacing: 0.5 }}>
          {label.toUpperCase()}
        </Text>
      )}
      <Animated.View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: '#1e293b',
          borderRadius: 16,
          borderWidth: 1.5,
          borderColor: error ? '#f87171' : borderColor,
          paddingHorizontal: 16,
          paddingVertical: 4,
        }}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={focused ? '#8b5cf6' : '#64748b'}
            style={{ marginRight: 12 }}
          />
        )}
        <TextInput
          {...props}
          secureTextEntry={secure}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor="#475569"
          style={{
            flex: 1,
            color: '#f8fafc',
            fontSize: 16,
            paddingVertical: 14,
            fontWeight: '400',
          }}
        />
        {secureTextEntry && (
          <TouchableOpacity onPress={() => setSecure(!secure)}>
            <Ionicons name={secure ? 'eye-off' : 'eye'} size={20} color="#64748b" />
          </TouchableOpacity>
        )}
        {iconRight && !secureTextEntry && (
          <TouchableOpacity onPress={onIconRightPress}>
            <Ionicons name={iconRight} size={20} color="#64748b" />
          </TouchableOpacity>
        )}
      </Animated.View>
      {error && (
        <Text style={{ color: '#f87171', fontSize: 12, marginTop: 6, marginLeft: 4 }}>{error}</Text>
      )}
      {helper && !error && (
        <Text style={{ color: '#64748b', fontSize: 12, marginTop: 6, marginLeft: 4 }}>{helper}</Text>
      )}
    </View>
  );
}