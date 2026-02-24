import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Alert,
  Image,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/useAuthStore';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { StatusIndicator } from '@/components/shared/StatusIndicator';

interface SettingItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  toggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  color?: string;
  danger?: boolean;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { driver, logout, toggleOnlineStatus } = useAuthStore();

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [locationSharing, setLocationSharing] = useState(true);

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const avatarScale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(avatarScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  const settingsSections = [
    {
      title: 'Account',
      items: [
        {
          icon: 'person' as const,
          label: 'Personal Information',
          value: driver?.name,
          onPress: () => {},
          color: '#8b5cf6',
        },
        {
          icon: 'card' as const,
          label: "Driver's License",
          value: driver?.licenseNumber,
          onPress: () => {},
          color: '#fbbf24',
        },
        {
          icon: 'shield-checkmark' as const,
          label: 'Insurance',
          value: driver?.insuranceNumber,
          onPress: () => {},
          color: '#10b981',
        },
        {
          icon: 'car' as const,
          label: 'Vehicle',
          value: `${driver?.vehicleType || 'Flatbed'} · ${driver?.vehiclePlate || 'TRK-4521'}`,
          onPress: () => {},
          color: '#3b82f6',
        },
        {
          icon: 'wallet' as const,
          label: 'Payment Info',
          value: driver?.bankAccount?.accountNumber || '****4521',
          onPress: () => {},
          color: '#f97316',
        },
      ],
    },
    {
      title: 'Preferences',
      items: [
        {
          icon: 'notifications' as const,
          label: 'Push Notifications',
          toggle: true,
          toggleValue: notificationsEnabled,
          onToggle: setNotificationsEnabled,
          color: '#8b5cf6',
        },
        {
          icon: 'volume-high' as const,
          label: 'Sound Alerts',
          toggle: true,
          toggleValue: soundEnabled,
          onToggle: setSoundEnabled,
          color: '#fbbf24',
        },
        {
          icon: 'location' as const,
          label: 'Location Sharing',
          toggle: true,
          toggleValue: locationSharing,
          onToggle: setLocationSharing,
          color: '#10b981',
        },
      ],
    },
    {
      title: 'Support',
      items: [
        {
          icon: 'headset' as const,
          label: 'Contact Support',
          onPress: () => {},
          color: '#8b5cf6',
        },
        {
          icon: 'help-circle' as const,
          label: 'Help Center',
          onPress: () => {},
          color: '#64748b',
        },
        {
          icon: 'document-text' as const,
          label: 'Terms & Privacy',
          onPress: () => {},
          color: '#64748b',
        },
      ],
    },
    {
      title: 'Account Actions',
      items: [
        {
          icon: 'log-out' as const,
          label: 'Sign Out',
          onPress: handleLogout,
          color: '#f87171',
          danger: true,
        },
      ],
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      {/* Header Profile Card */}
      <Animated.View style={{ opacity: headerOpacity }}>
        <LinearGradient
          colors={['#1e1b4b', '#312e81', '#0f172a']}
          locations={[0, 0.5, 1]}
          style={{
            paddingTop: insets.top + 16,
            paddingBottom: 32,
            paddingHorizontal: 20,
            alignItems: 'center',
          }}
        >
          <Animated.View style={{ transform: [{ scale: avatarScale }], marginBottom: 16 }}>
            <Avatar
              uri={driver?.avatar}
              name={driver?.name}
              size={90}
              showStatus
              isOnline={driver?.isOnline}
            />

            {/* Edit button */}
            <TouchableOpacity
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                backgroundColor: '#8b5cf6',
                borderRadius: 14,
                padding: 6,
                borderWidth: 2,
                borderColor: '#0f172a',
              }}
            >
              <Ionicons name="camera" size={14} color="#fff" />
            </TouchableOpacity>
          </Animated.View>

          <Text style={{ color: '#f8fafc', fontSize: 24, fontWeight: '900', letterSpacing: -0.5, marginBottom: 4 }}>
            {driver?.name || 'Driver'}
          </Text>
          <Text style={{ color: '#64748b', fontSize: 14, marginBottom: 12 }}>
            {driver?.phone || '+1 (555) 234-5678'}
          </Text>

          {/* Rating & Status */}
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(251,191,36,0.15)',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
                gap: 4,
              }}
            >
              <Text style={{ fontSize: 14 }}>⭐</Text>
              <Text style={{ color: '#fbbf24', fontWeight: '800', fontSize: 15 }}>
                {driver?.rating?.toFixed(2)}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: 'rgba(139,92,246,0.15)',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
                gap: 4,
              }}
            >
              <Text style={{ fontSize: 14 }}>🚛</Text>
              <Text style={{ color: '#a78bfa', fontWeight: '800', fontSize: 15 }}>
                {driver?.totalDeliveries} trips
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                backgroundColor: driver?.isOnline ? 'rgba(16,185,129,0.15)' : 'rgba(100,116,139,0.15)',
                borderRadius: 20,
                paddingHorizontal: 12,
                paddingVertical: 6,
              }}
            >
              <StatusIndicator isActive={driver?.isOnline} size={6} />
              <Text
                style={{
                  color: driver?.isOnline ? '#10b981' : '#64748b',
                  fontWeight: '700',
                  fontSize: 13,
                }}
              >
                {driver?.isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>
          </View>

          {/* Online Toggle */}
          <TouchableOpacity
            onPress={toggleOnlineStatus}
            style={{
              marginTop: 16,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              backgroundColor: 'rgba(255,255,255,0.05)',
              borderRadius: 16,
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.08)',
            }}
          >
            <Switch
              value={driver?.isOnline || false}
              onValueChange={toggleOnlineStatus}
              trackColor={{ false: '#334155', true: 'rgba(16,185,129,0.4)' }}
              thumbColor={driver?.isOnline ? '#10b981' : '#64748b'}
            />
            <Text style={{ color: driver?.isOnline ? '#10b981' : '#94a3b8', fontWeight: '700', fontSize: 15 }}>
              {driver?.isOnline ? 'Available for deliveries' : 'Go online to receive orders'}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </Animated.View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100, paddingTop: 8 }}
      >
        {settingsSections.map((section, si) => (
          <View key={section.title} style={{ marginBottom: 24 }}>
            <Text
              style={{
                color: '#64748b',
                fontSize: 11,
                fontWeight: '700',
                letterSpacing: 1.5,
                textTransform: 'uppercase',
                marginBottom: 10,
                paddingLeft: 4,
              }}
            >
              {section.title}
            </Text>

            <View
              style={{
                backgroundColor: '#1e293b',
                borderRadius: 20,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: 'rgba(255,255,255,0.06)',
              }}
            >
              {section.items.map((item, i) => (
                <SettingRow
                  key={item.label}
                  item={item}
                  isLast={i === section.items.length - 1}
                />
              ))}
            </View>
          </View>
        ))}

        {/* App Version */}
        <Text style={{ color: '#334155', fontSize: 12, textAlign: 'center', marginBottom: 20 }}>
          MatLogix Driver v1.0.0 · Build 2024.12
        </Text>
      </ScrollView>
    </View>
  );
}

function SettingRow({ item, isLast }: { item: SettingItem; isLast: boolean }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (item.onPress) {
      Animated.spring(scale, { toValue: 0.98, useNativeDriver: true }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        onPress={item.onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={item.toggle}
        activeOpacity={0.8}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 14,
          borderBottomWidth: isLast ? 0 : 1,
          borderBottomColor: 'rgba(255,255,255,0.04)',
          gap: 14,
        }}
      >
        <View
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: `${item.color || '#64748b'}18`,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name={item.icon} size={18} color={item.color || '#64748b'} />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: item.danger ? '#f87171' : '#f1f5f9',
              fontWeight: '600',
              fontSize: 15,
            }}
          >
            {item.label}
          </Text>
          {item.value && (
            <Text style={{ color: '#475569', fontSize: 13, marginTop: 1 }} numberOfLines={1}>
              {item.value}
            </Text>
          )}
        </View>

        {item.toggle ? (
          <Switch
            value={item.toggleValue}
            onValueChange={item.onToggle}
            trackColor={{ false: '#334155', true: 'rgba(139,92,246,0.4)' }}
            thumbColor={item.toggleValue ? '#8b5cf6' : '#64748b'}
          />
        ) : (
          <Ionicons
            name="chevron-forward"
            size={16}
            color={item.danger ? 'rgba(248,113,113,0.5)' : '#334155'}
          />
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}