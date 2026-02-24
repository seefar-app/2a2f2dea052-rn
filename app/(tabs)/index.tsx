import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  RefreshControl,
  Platform,
  Dimensions,
  Switch,
} from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useLocation } from '@/hooks/useLocation';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { StatusIndicator } from '@/components/shared/StatusIndicator';
import { OrderSkeleton } from '@/components/ui/Skeleton';
import { Order, OrderStatus } from '@/types';
import { format } from 'date-fns';

const { width } = Dimensions.get('window');

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1a2332' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca5b3' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#746855' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
];

const filterOptions: { label: string; value: OrderStatus | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Available', value: 'pending' },
  { label: 'Active', value: 'accepted' },
  { label: 'Completed', value: 'completed' },
];

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { driver, toggleOnlineStatus } = useAuthStore();
  const { orders, isLoadingOrders, activeOrder, fetchOrders, filterStatus, setFilterStatus, simulateNewOrder } = useStore();
  const { location } = useLocation();

  const [refreshing, setRefreshing] = useState(false);
  const [showMap, setShowMap] = useState(true);

  const headerY = useRef(new Animated.Value(-20)).current;
  const headerOpacity = useRef(new Animated.Value(0)).current;
  const mapHeight = useRef(new Animated.Value(showMap ? 220 : 0)).current;
  const newOrderBounce = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(headerY, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.timing(mapHeight, {
      toValue: showMap ? 220 : 0,
      duration: 400,
      useNativeDriver: false,
    }).start();
  }, [showMap]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchOrders();
    setRefreshing(false);
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'pending') return o.status === 'pending';
    if (filterStatus === 'accepted') return ['accepted', 'arrived_pickup', 'loading', 'in_transit', 'arrived_delivery'].includes(o.status);
    return o.status === filterStatus;
  });

  const pendingOrders = orders.filter((o) => o.status === 'pending');

  const getTimeAgo = (date: Date) => {
    const mins = Math.floor((Date.now() - new Date(date).getTime()) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    return `${Math.floor(mins / 60)}h ago`;
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      {/* Header */}
      <Animated.View
        style={{
          opacity: headerOpacity,
          transform: [{ translateY: headerY }],
        }}
      >
        <LinearGradient
          colors={['#1e1b4b', '#0f172a']}
          style={{
            paddingTop: insets.top + 12,
            paddingBottom: 16,
            paddingHorizontal: 20,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <Avatar
                uri={driver?.avatar}
                name={driver?.name}
                size={46}
                showStatus
                isOnline={driver?.isOnline}
              />
              <View>
                <Text style={{ color: '#64748b', fontSize: 13, fontWeight: '500' }}>
                  {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}
                </Text>
                <Text style={{ color: '#f8fafc', fontSize: 17, fontWeight: '800' }} numberOfLines={1}>
                  {driver?.name?.split(' ')[0] || 'Driver'} 👋
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {/* Simulate new order (demo button) */}
              <TouchableOpacity
                onPress={simulateNewOrder}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 13,
                  backgroundColor: 'rgba(251,191,36,0.1)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(251,191,36,0.2)',
                }}
              >
                <Ionicons name="add" size={20} color="#fbbf24" />
              </TouchableOpacity>

              {/* Notifications */}
              <TouchableOpacity
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 13,
                  backgroundColor: '#1e293b',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name="notifications" size={20} color="#f8fafc" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Online Status Toggle */}
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              backgroundColor: driver?.isOnline ? 'rgba(16,185,129,0.1)' : 'rgba(100,116,139,0.1)',
              borderRadius: 16,
              padding: 14,
              marginTop: 16,
              borderWidth: 1,
              borderColor: driver?.isOnline ? 'rgba(16,185,129,0.2)' : 'rgba(100,116,139,0.15)',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <StatusIndicator isActive={driver?.isOnline} size={8} />
              <View>
                <Text style={{ color: '#f8fafc', fontWeight: '700', fontSize: 15 }}>
                  {driver?.isOnline ? 'Online — Receiving Orders' : 'Offline'}
                </Text>
                <Text style={{ color: '#64748b', fontSize: 12 }}>
                  {driver?.isOnline ? `${pendingOrders.length} orders available nearby` : 'Toggle to start receiving orders'}
                </Text>
              </View>
            </View>
            <Switch
              value={driver?.isOnline || false}
              onValueChange={toggleOnlineStatus}
              trackColor={{ false: '#334155', true: 'rgba(16,185,129,0.4)' }}
              thumbColor={driver?.isOnline ? '#10b981' : '#64748b'}
            />
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Active Order Banner */}
      {activeOrder && (
        <TouchableOpacity
          onPress={() => router.push(`/order/${activeOrder.id}`)}
          style={{ marginHorizontal: 16, marginTop: 8 }}
        >
          <LinearGradient
            colors={['#312e81', '#4c1d95']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              borderRadius: 18,
              padding: 14,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              borderWidth: 1,
              borderColor: 'rgba(139,92,246,0.3)',
            }}
          >
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'rgba(139,92,246,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 20 }}>🚛</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: '#a78bfa', fontSize: 11, fontWeight: '700', letterSpacing: 1 }}>
                ACTIVE DELIVERY
              </Text>
              <Text style={{ color: '#f8fafc', fontWeight: '700', fontSize: 14 }} numberOfLines={1}>
                {activeOrder.orderId} · {activeOrder.customerName}
              </Text>
              <Badge status={activeOrder.status} style={{ alignSelf: 'flex-start', marginTop: 4 }} />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: '#10b981', fontWeight: '800', fontSize: 16 }}>
                ${activeOrder.estimatedPay.toFixed(0)}
              </Text>
              <Ionicons name="chevron-forward" size={18} color="#a78bfa" style={{ marginTop: 4 }} />
            </View>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Map */}
      <View style={{ marginHorizontal: 16, marginTop: 12 }}>
        <TouchableOpacity
          onPress={() => setShowMap(!showMap)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 8,
          }}
        >
          <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' }}>
            📍 Your Location
          </Text>
          <Ionicons name={showMap ? 'chevron-up' : 'chevron-down'} size={16} color="#475569" />
        </TouchableOpacity>

        <Animated.View style={{ height: mapHeight, borderRadius: 20, overflow: 'hidden' }}>
          <MapView
            style={{ flex: 1 }}
            provider={PROVIDER_DEFAULT}
            customMapStyle={darkMapStyle}
            initialRegion={{
              latitude: location?.latitude || 37.7749,
              longitude: location?.longitude || -122.4194,
              latitudeDelta: 0.04,
              longitudeDelta: 0.04,
            }}
            showsUserLocation
            showsMyLocationButton={false}
          >
            {orders
              .filter((o) => o.status === 'pending')
              .map((order) => (
                <Marker
                  key={order.id}
                  coordinate={{ latitude: order.pickupLat, longitude: order.pickupLng }}
                  onPress={() => router.push(`/order/${order.id}`)}
                >
                  <View
                    style={{
                      backgroundColor: '#fbbf24',
                      borderRadius: 20,
                      padding: 6,
                      borderWidth: 2,
                      borderColor: '#fff',
                    }}
                  >
                    <Text style={{ fontSize: 12 }}>🚛</Text>
                  </View>
                </Marker>
              ))}
          </MapView>

          {/* Map overlay */}
          <View style={{ position: 'absolute', bottom: 10, right: 10 }}>
            <View style={{ backgroundColor: 'rgba(15,23,42,0.8)', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Text style={{ color: '#f8fafc', fontSize: 11, fontWeight: '600' }}>
                📦 {pendingOrders.length} orders nearby
              </Text>
            </View>
          </View>
        </Animated.View>
      </View>

      {/* Orders List */}
      <View style={{ flex: 1, marginTop: 16 }}>
        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingBottom: 12 }}
        >
          {filterOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => setFilterStatus(opt.value)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 50,
                backgroundColor: filterStatus === opt.value ? '#8b5cf6' : '#1e293b',
                borderWidth: 1,
                borderColor: filterStatus === opt.value ? '#8b5cf6' : '#334155',
              }}
            >
              <Text
                style={{
                  color: filterStatus === opt.value ? '#fff' : '#64748b',
                  fontWeight: '700',
                  fontSize: 13,
                }}
              >
                {opt.label}
                {opt.value === 'pending' && pendingOrders.length > 0 ? ` (${pendingOrders.length})` : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#8b5cf6" />}
        >
          {isLoadingOrders ? (
            <>
              <OrderSkeleton />
              <OrderSkeleton />
              <OrderSkeleton />
            </>
          ) : filteredOrders.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 60, gap: 12 }}>
              <Text style={{ fontSize: 48 }}>📭</Text>
              <Text style={{ color: '#f8fafc', fontSize: 18, fontWeight: '700' }}>No Orders Found</Text>
              <Text style={{ color: '#64748b', textAlign: 'center', lineHeight: 22 }}>
                {filterStatus === 'pending' ? 'No available orders right now.\nPull to refresh.' : 'Nothing to show here.'}
              </Text>
            </View>
          ) : (
            filteredOrders.map((order, index) => (
              <OrderCard key={order.id} order={order} index={index} timeAgo={getTimeAgo(order.createdAt)} />
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

function OrderCard({ order, index, timeAgo }: { order: Order; index: number; timeAgo: string }) {
  const slideY = useRef(new Animated.Value(30)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 350, delay: index * 80, useNativeDriver: true }),
      Animated.timing(slideY, { toValue: 0, duration: 350, delay: index * 80, useNativeDriver: true }),
    ]).start();
  }, []);

  const isNew = order.status === 'pending';
  const isActive = ['accepted', 'arrived_pickup', 'loading', 'in_transit', 'arrived_delivery'].includes(order.status);

  const materialSummary = order.materials.map((m) => m.type).slice(0, 2).join(', ');

  return (
    <Animated.View style={{ opacity, transform: [{ translateY: slideY }], marginBottom: 12 }}>
      <TouchableOpacity
        onPress={() => router.push(`/order/${order.id}`)}
        activeOpacity={0.9}
        style={{
          backgroundColor: '#1e293b',
          borderRadius: 20,
          padding: 16,
          borderWidth: 1.5,
          borderColor: isNew
            ? 'rgba(251,191,36,0.25)'
            : isActive
            ? 'rgba(139,92,246,0.25)'
            : 'rgba(255,255,255,0.06)',
        }}
      >
        {/* Top Row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <Text style={{ color: '#64748b', fontSize: 11, fontWeight: '600', letterSpacing: 1 }}>
                {order.orderId}
              </Text>
              <Text style={{ color: '#334155', fontSize: 11 }}>·</Text>
              <Text style={{ color: '#475569', fontSize: 11 }}>{timeAgo}</Text>
            </View>
            <Text style={{ color: '#f8fafc', fontWeight: '700', fontSize: 15 }} numberOfLines={1}>
              {order.customerName}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end', gap: 6 }}>
            <Text style={{ color: '#10b981', fontWeight: '900', fontSize: 20 }}>
              ${order.estimatedPay.toFixed(0)}
            </Text>
            <Badge status={order.status} />
          </View>
        </View>

        {/* Locations */}
        <View style={{ gap: 8, marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#fbbf24', borderWidth: 2, borderColor: 'rgba(251,191,36,0.3)' }} />
            <Text style={{ color: '#cbd5e1', fontSize: 13, flex: 1 }} numberOfLines={1}>
              {order.pickupAddress}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingLeft: 4 }}>
            <View style={{ width: 2, height: 16, backgroundColor: '#334155', marginLeft: 4 }} />
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#8b5cf6', borderWidth: 2, borderColor: 'rgba(139,92,246,0.3)' }} />
            <Text style={{ color: '#cbd5e1', fontSize: 13, flex: 1 }} numberOfLines={1}>
              {order.destinationAddress}
            </Text>
          </View>
        </View>

        {/* Stats Row */}
        <View
          style={{
            flexDirection: 'row',
            backgroundColor: '#0f172a',
            borderRadius: 14,
            padding: 12,
            gap: 0,
          }}
        >
          {[
            { icon: '📦', value: `${order.totalWeight.toLocaleString()} kg`, label: 'Weight' },
            { icon: '📏', value: `${order.distance} km`, label: 'Distance' },
            { icon: '⏱️', value: `${order.estimatedDuration} min`, label: 'ETA' },
          ].map((stat, i) => (
            <View
              key={stat.label}
              style={{
                flex: 1,
                alignItems: 'center',
                borderRightWidth: i < 2 ? 1 : 0,
                borderRightColor: '#1e293b',
              }}
            >
              <Text style={{ fontSize: 12 }}>{stat.icon}</Text>
              <Text style={{ color: '#f8fafc', fontWeight: '700', fontSize: 13, marginTop: 2 }}>
                {stat.value}
              </Text>
              <Text style={{ color: '#475569', fontSize: 10 }}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Materials */}
        {materialSummary ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 6 }}>
            <Ionicons name="construct" size={12} color="#64748b" />
            <Text style={{ color: '#64748b', fontSize: 12 }} numberOfLines={1}>
              {materialSummary}
              {order.materials.length > 2 ? ` +${order.materials.length - 2} more` : ''}
            </Text>
          </View>
        ) : null}

        {/* Action hint */}
        {isNew && (
          <View
            style={{
              marginTop: 12,
              backgroundColor: 'rgba(251,191,36,0.08)',
              borderRadius: 10,
              padding: 10,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
            }}
          >
            <Ionicons name="flash" size={14} color="#fbbf24" />
            <Text style={{ color: '#fbbf24', fontWeight: '700', fontSize: 13 }}>
              Tap to view & accept this order
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}