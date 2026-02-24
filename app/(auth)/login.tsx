import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  Animated,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { sendOTP, isLoading, setPhoneNumber, phoneNumber } = useAuthStore();

  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const formY = useRef(new Animated.Value(40)).current;
  const formOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 600, delay: 200, useNativeDriver: true }),
      Animated.timing(formOpacity, { toValue: 1, duration: 600, delay: 400, useNativeDriver: true }),
      Animated.timing(formY, { toValue: 0, duration: 600, delay: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleSendOTP = async () => {
    if (phone.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }
    setError('');
    await sendOTP(phone);
    router.push('/(auth)/otp');
  };

  const formatPhone = (text: string) => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length <= 3) return cleaned;
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=1200' }}
      style={{ flex: 1 }}
      resizeMode="cover"
    >
      <LinearGradient
        colors={['rgba(15,23,42,0.7)', '#0f172a', '#0f172a']}
        locations={[0, 0.4, 1]}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              paddingTop: insets.top + 20,
              paddingBottom: insets.bottom + 30,
              paddingHorizontal: 24,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <Animated.View style={{ opacity: headerOpacity, marginTop: 40, marginBottom: 60 }}>
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 18,
                  backgroundColor: '#1e1b4b',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1.5,
                  borderColor: 'rgba(139,92,246,0.4)',
                  marginBottom: 24,
                }}
              >
                <Text style={{ fontSize: 28 }}>🚛</Text>
              </View>

              <Text style={{ color: '#f8fafc', fontSize: 36, fontWeight: '900', letterSpacing: -1, marginBottom: 8 }}>
                Welcome{'\n'}Back, Driver
              </Text>
              <Text style={{ color: '#64748b', fontSize: 16, lineHeight: 24 }}>
                Enter your phone number to{'\n'}access your account.
              </Text>
            </Animated.View>

            {/* Form */}
            <Animated.View
              style={{
                opacity: formOpacity,
                transform: [{ translateY: formY }],
              }}
            >
              <Input
                label="Phone Number"
                value={phone}
                onChangeText={(text) => {
                  setPhone(formatPhone(text.replace(/\D/g, '')));
                  setError('');
                }}
                keyboardType="phone-pad"
                placeholder="(555) 234-5678"
                icon="call"
                error={error}
                maxLength={14}
              />

              <Button
                title="Send Verification Code"
                onPress={handleSendOTP}
                loading={isLoading}
                size="lg"
                style={{ marginTop: 8, marginBottom: 24 }}
              />

              {/* Divider */}
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 12 }}>
                <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' }} />
                <Text style={{ color: '#475569', fontSize: 13 }}>OR CONTINUE WITH</Text>
                <View style={{ flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.06)' }} />
              </View>

              {/* Demo Access */}
              <TouchableOpacity
                onPress={() => {
                  setPhone('(555) 234-5678');
                }}
                style={{
                  backgroundColor: 'rgba(139,92,246,0.1)',
                  borderRadius: 16,
                  padding: 16,
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(139,92,246,0.2)',
                  gap: 12,
                  marginBottom: 16,
                }}
              >
                <View style={{ backgroundColor: 'rgba(139,92,246,0.2)', borderRadius: 10, padding: 8 }}>
                  <Ionicons name="flash" size={20} color="#8b5cf6" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: '#f8fafc', fontWeight: '700', fontSize: 15 }}>Demo Access</Text>
                  <Text style={{ color: '#64748b', fontSize: 13 }}>Use OTP: 123456</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#475569" />
              </TouchableOpacity>

              {/* Terms */}
              <Text style={{ color: '#475569', fontSize: 12, textAlign: 'center', lineHeight: 18 }}>
                By continuing, you agree to our{' '}
                <Text style={{ color: '#8b5cf6' }}>Terms of Service</Text> and{' '}
                <Text style={{ color: '#8b5cf6' }}>Privacy Policy</Text>
              </Text>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </LinearGradient>
    </ImageBackground>
  );
}