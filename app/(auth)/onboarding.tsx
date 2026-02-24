import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const steps = [
  { id: 0, title: 'Personal Info', icon: 'person' as const, color: '#8b5cf6' },
  { id: 1, title: "Driver's License", icon: 'card' as const, color: '#fbbf24' },
  { id: 2, title: 'Vehicle Details', icon: 'car' as const, color: '#10b981' },
  { id: 3, title: 'Ready to Drive', icon: 'checkmark-circle' as const, color: '#8b5cf6' },
];

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding, isLoading } = useAuthStore();
  const [step, setStep] = useState(0);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');
  const [insuranceNumber, setInsuranceNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [licensePhoto, setLicensePhoto] = useState<string | null>(null);

  const slideX = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: (step + 1) / steps.length,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [step]);

  const nextStep = () => {
    Animated.sequence([
      Animated.timing(slideX, { toValue: -30, duration: 150, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
    setStep((prev) => Math.min(prev + 1, steps.length - 1));
  };

  const pickLicensePhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 10],
      quality: 0.8,
    });
    if (!result.canceled) {
      setLicensePhoto(result.assets[0].uri);
    }
  };

  const handleComplete = async () => {
    await completeOnboarding({
      name,
      email,
      licenseNumber,
      insuranceNumber,
      vehicleType,
      vehiclePlate,
    });
    router.replace('/(tabs)');
  };

  const vehicleTypes = ['Flatbed Truck', 'Box Truck', 'Dump Truck', 'Crane Truck', 'Semi-Truck'];

  return (
    <LinearGradient colors={['#0f172a', '#0f172a']} style={{ flex: 1 }}>
      <View style={{ flex: 1, paddingTop: insets.top }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <TouchableOpacity
              onPress={() => step > 0 ? setStep((p) => p - 1) : router.back()}
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#1e293b', alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="chevron-back" size={20} color="#f8fafc" />
            </TouchableOpacity>
            <Text style={{ color: '#64748b', fontSize: 14, fontWeight: '600' }}>
              {step + 1} / {steps.length}
            </Text>
            {step < steps.length - 1 && (
              <TouchableOpacity onPress={nextStep}>
                <Text style={{ color: '#8b5cf6', fontSize: 14, fontWeight: '600' }}>Skip</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Progress Bar */}
          <View style={{ height: 4, backgroundColor: '#1e293b', borderRadius: 2 }}>
            <Animated.View
              style={{
                height: 4,
                borderRadius: 2,
                backgroundColor: '#8b5cf6',
                width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
              }}
            />
          </View>

          {/* Step indicators */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
            {steps.map((s, i) => (
              <View key={s.id} style={{ alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    backgroundColor: i <= step ? 'rgba(139,92,246,0.2)' : '#1e293b',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderWidth: 1,
                    borderColor: i <= step ? '#8b5cf6' : '#334155',
                  }}
                >
                  <Ionicons
                    name={i < step ? 'checkmark' : s.icon}
                    size={16}
                    color={i <= step ? '#8b5cf6' : '#475569'}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        <Animated.View style={{ flex: 1, transform: [{ translateX: slideX }] }}>
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 100 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Step Content */}
            {step === 0 && (
              <View>
                <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '900', marginBottom: 8, letterSpacing: -0.5 }}>
                  Tell us about{'\n'}yourself
                </Text>
                <Text style={{ color: '#64748b', fontSize: 15, marginBottom: 32, lineHeight: 22 }}>
                  This information will be visible to clients and dispatchers.
                </Text>
                <Input label="Full Name" value={name} onChangeText={setName} placeholder="Marcus Johnson" icon="person" />
                <Input label="Email Address" value={email} onChangeText={setEmail} placeholder="marcus@email.com" icon="mail" keyboardType="email-address" />
              </View>
            )}

            {step === 1 && (
              <View>
                <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '900', marginBottom: 8, letterSpacing: -0.5 }}>
                  License &{'\n'}Insurance
                </Text>
                <Text style={{ color: '#64748b', fontSize: 15, marginBottom: 32, lineHeight: 22 }}>
                  Required for verification and insurance purposes.
                </Text>
                <Input label="License Number" value={licenseNumber} onChangeText={setLicenseNumber} placeholder="DL-892-45671" icon="card" />
                <Input label="Insurance Number" value={insuranceNumber} onChangeText={setInsuranceNumber} placeholder="INS-2024-XF7829" icon="shield-checkmark" />

                {/* License Upload */}
                <Text style={{ color: '#94a3b8', fontSize: 13, fontWeight: '600', marginBottom: 8, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                  LICENSE PHOTO
                </Text>
                <TouchableOpacity
                  onPress={pickLicensePhoto}
                  style={{
                    height: 120,
                    borderRadius: 16,
                    borderWidth: 2,
                    borderStyle: 'dashed',
                    borderColor: licensePhoto ? '#8b5cf6' : '#334155',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    backgroundColor: '#1e293b',
                  }}
                >
                  {licensePhoto ? (
                    <Image source={{ uri: licensePhoto }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                  ) : (
                    <View style={{ alignItems: 'center', gap: 8 }}>
                      <Ionicons name="cloud-upload" size={32} color="#475569" />
                      <Text style={{ color: '#64748b', fontSize: 14 }}>Tap to upload license photo</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {step === 2 && (
              <View>
                <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '900', marginBottom: 8, letterSpacing: -0.5 }}>
                  Your Vehicle{'\n'}Details
                </Text>
                <Text style={{ color: '#64748b', fontSize: 15, marginBottom: 32, lineHeight: 22 }}>
                  We match orders based on your vehicle type and capacity.
                </Text>

                <Text style={{ color: '#94a3b8', fontSize: 13, fontWeight: '600', marginBottom: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                  VEHICLE TYPE
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                  {vehicleTypes.map((type) => (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setVehicleType(type)}
                      style={{
                        paddingHorizontal: 14,
                        paddingVertical: 10,
                        borderRadius: 12,
                        backgroundColor: vehicleType === type ? 'rgba(139,92,246,0.2)' : '#1e293b',
                        borderWidth: 1.5,
                        borderColor: vehicleType === type ? '#8b5cf6' : '#334155',
                      }}
                    >
                      <Text style={{ color: vehicleType === type ? '#a78bfa' : '#64748b', fontWeight: '600', fontSize: 13 }}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Input label="License Plate" value={vehiclePlate} onChangeText={setVehiclePlate} placeholder="TRK-4521-CA" icon="car" />
              </View>
            )}

            {step === 3 && (
              <View style={{ alignItems: 'center', paddingTop: 20 }}>
                <View
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 60,
                    backgroundColor: 'rgba(16,185,129,0.15)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: 32,
                    borderWidth: 3,
                    borderColor: 'rgba(16,185,129,0.3)',
                  }}
                >
                  <Ionicons name="checkmark-circle" size={60} color="#10b981" />
                </View>
                <Text style={{ color: '#f8fafc', fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 12, letterSpacing: -0.5 }}>
                  You're All Set!
                </Text>
                <Text style={{ color: '#64748b', fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 40 }}>
                  Your profile has been submitted for review. You'll be verified within 24 hours.
                </Text>

                <View style={{ width: '100%', gap: 12 }}>
                  {[
                    { icon: 'shield-checkmark', text: 'Background check pending', color: '#fbbf24' },
                    { icon: 'car', text: 'Vehicle inspection scheduled', color: '#8b5cf6' },
                    { icon: 'card', text: 'Documents under review', color: '#10b981' },
                  ].map((item) => (
                    <View
                      key={item.text}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        backgroundColor: '#1e293b',
                        borderRadius: 14,
                        padding: 14,
                        gap: 12,
                      }}
                    >
                      <Ionicons name={item.icon as any} size={20} color={item.color} />
                      <Text style={{ color: '#cbd5e1', fontSize: 14 }}>{item.text}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}
          </ScrollView>
        </Animated.View>

        {/* Bottom Action */}
        <View
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            paddingHorizontal: 24,
            paddingBottom: insets.bottom + 20,
            paddingTop: 16,
            backgroundColor: '#0f172a',
            borderTopWidth: 1,
            borderTopColor: 'rgba(255,255,255,0.06)',
          }}
        >
          {step < steps.length - 1 ? (
            <Button title="Continue" onPress={nextStep} size="lg" />
          ) : (
            <Button title="Start Driving" onPress={handleComplete} loading={isLoading} size="lg" variant="amber" />
          )}
        </View>
      </View>
    </LinearGradient>
  );
}