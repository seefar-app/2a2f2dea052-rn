import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/store/useStore';

function TabIcon({ name, label, focused, badge }: { name: any; label: string; focused: boolean; badge?: number }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', gap: 3, position: 'relative' }}>
      <View
        style={{
          width: 44,
          height: 32,
          borderRadius: 12,
          backgroundColor: focused ? 'rgba(139,92,246,0.2)' : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Ionicons
          name={focused ? name : `${name}-outline`}
          size={22}
          color={focused ? '#8b5cf6' : '#475569'}
        />
        {badge && badge > 0 ? (
          <View
            style={{
              position: 'absolute',
              top: -2,
              right: -4,
              backgroundColor: '#f87171',
              borderRadius: 8,
              minWidth: 16,
              height: 16,
              alignItems: 'center',
              justifyContent: 'center',
              paddingHorizontal: 3,
            }}
          >
            <Text style={{ color: '#fff', fontSize: 9, fontWeight: '800' }}>
              {badge > 9 ? '9+' : badge}
            </Text>
          </View>
        ) : null}
      </View>
      <Text
        style={{
          color: focused ? '#8b5cf6' : '#475569',
          fontSize: 11,
          fontWeight: focused ? '700' : '500',
        }}
      >
        {label}
      </Text>
    </View>
  );
}

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { notifications } = useStore();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#0f172a',
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.06)',
          height: 70 + insets.bottom,
          paddingBottom: insets.bottom,
          paddingTop: 8,
          elevation: 20,
          shadowColor: '#8b5cf6',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="map" label="Home" focused={focused} badge={unreadCount} />
          ),
        }}
      />
      <Tabs.Screen
        name="earnings"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="wallet" label="Earnings" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon name="person-circle" label="Profile" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}