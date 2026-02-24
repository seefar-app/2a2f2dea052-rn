import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Animated,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';

export default function OTPScreen() {
  const insets = useSafeAreaInsets();
  const { verifyOTP, isLoading, phoneNumber, sendOTP } = useAuthStore();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const contentOpacity = useRef(new Animated.Value(0)).current;
  const contentY = useRef(new Animated.Value(30)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentOpacity, { toValue: 1, duration: 500, delay: 100, useNativeDriver: true }),
      Animated.timing(contentY, { toValue: 0, duration: 500, delay: 100, useNativeDriver: true }),
    ]).start();

    const interval = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) { clearInterval(interval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleOTPChange = (value: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    setError('');

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    if (newOtp.every((d) => d !== '') && value) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyPress = (key: string, index: number) => {
    if (key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleVerify = async (code: string) => {
    const success = await verifyOTP(code);
    if (success) {
      router.replace('/(tabs)');
    } else {
      setError('Invalid code. Try 123456 for demo.');
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      triggerShake();
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0) return;
    await sendOTP(phoneNumber);
    setResendCooldown(60);
  };

  return (
    <LinearGradient colors={['#0f172a', '#0f172a']} style={{ flex: 1 }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <View style={{ flex: 1, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 30, paddingHorizontal: 24 }}>
          {/* Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: '#1e293b',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 40,
            }}
          >
            <Ionicons name="chevron-back" size={22} color="#f8fafc" />
          </TouchableOpacity>

          <Animated.View
            style={{
              flex: 1,
              opacity: contentOpacity,
              transform: [{ translateY: contentY }],
            }}
          >
            {/* Header */}
            <View style={{ marginBottom: 48 }}>
              <View
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 22,
                  backgroundColor: 'rgba(139,92,246,0.15)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                  borderWidth: 1,
                  borderColor: 'rgba(139,92,246,0.3)',
                }}
              >
                <Ionicons name="shield-checkmark" size={36} color="#8b5cf6" />
              </View>
              <Text style={{ color: '#f8fafc', fontSize: 32, fontWeight: '900', letterSpacing: -0.5, marginBottom: 12 }}>
                Verify Your{'\n'}Identity
              </Text>
              <Text style={{ color: '#64748b', fontSize: 15, lineHeight: 22 }}>
                We sent a 6-digit code to{'\n'}
                <Text style={{ color: '#8b5cf6', fontWeight: '600' }}>
                  {phoneNumber || '+1 (555) 234-5678'}
                </Text>
              </Text>
            </View>

            {/* OTP Inputs */}
            <Animated.View
              style={{
                flexDirection: 'row',
                gap: 10,
                marginBottom: 32,
                transform: [{ translateX: shakeAnim }],
              }}
            >
              {otp.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(ref) => { inputRefs.current[index] = ref; }}
                  value={digit}
                  onChangeText={(text) => handleOTPChange(text.slice(-1), index)}
                  onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  style={{
                    flex: 1,
                    height: 64,
                    backgroundColor: digit ? 'rgba(139,92,246,0.15)' : '#1e293b',
                    borderRadius: 16,
                    textAlign: 'center',
                    color: '#f8fafc',
                    fontSize: 28,
                    fontWeight: '800',
                    borderWidth: 2,
                    borderColor: digit ? '#8b5cf6' : error ? '#f87171' : 'rgba(255,255,255,0.06)',
                  }}
                  autoFocus={index === 0}
                  selectTextOnFocus
                />
              ))}
            </Animated.View>

            {error ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 20 }}>
                <Ionicons name="alert-circle" size={16} color="#f87171" />
                <Text style={{ color: '#f87171', fontSize: 14 }}>{error}</Text>
              </View>
            ) : null}

            <Button
              title="Verify Code"
              onPress={() => handleVerify(otp.join(''))}
              loading={isLoading}
              size="lg"
              disabled={otp.some((d) => d === '')}
              style={{ marginBottom: 24 }}
            />

            {/* Resend */}
            <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
              <Text style={{ color: '#64748b', fontSize: 14 }}>Didn't receive the code?</Text>
              <TouchableOpacity onPress={handleResend} disabled={resendCooldown > 0}>
                <Text
                  style={{
                    color: resendCooldown > 0 ? '#475569' : '#8b5cf6',
                    fontSize: 14,
                    fontWeight: '700',
                  }}
                >
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : 'Resend'}
                </Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}