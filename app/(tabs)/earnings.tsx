import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useStore } from '@/store/useStore';
import { useAuthStore } from '@/store/useAuthStore';
import { format, isToday, isYesterday, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { Earning } from '@/types';

const { width } = Dimensions.get('window');

type Period = 'today' | 'week' | 'month' | 'all';

export default function EarningsScreen() {
  const insets = useSafeAreaInsets();
  const { earnings } = useStore();
  const { driver } = useAuthStore();
  const [period, setPeriod] = useState<Period>('today');

  const headerOpacity = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(headerOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
    ]).start();
  }, []);

  const getFilteredEarnings = () => {
    const now = new Date();
    switch (period) {
      case 'today':
        return earnings.filter((e) => isToday(new Date(e.date)));
      case 'week':
        return earnings.filter((e) =>
          isWithinInterval(new Date(e.date), {
            start: startOfWeek(now),
            end: endOfWeek(now),
          })
        );
      case 'month':
        return earnings.filter((e) => {
          const d = new Date(e.date);
          return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
        });
      default:
        return earnings;
    }
  };

  const filteredEarnings = getFilteredEarnings();
  const totalAmount = filteredEarnings.reduce((sum, e) => sum + e.amount, 0);
  const todayAmount = earnings.filter((e) => isToday(new Date(e.date))).reduce((s, e) => s + e.amount, 0);
  const weekAmount = earnings
    .filter((e) =>
      isWithinInterval(new Date(e.date), { start: startOfWeek(new Date()), end: endOfWeek(new Date()) })
    )
    .reduce((s, e) => s + e.amount, 0);

  const getDateLabel = (date: Date) => {
    const d = new Date(date);
    if (isToday(d)) return 'Today';
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMM d, yyyy');
  };

  const groupedEarnings = filteredEarnings.reduce<Record<string, Earning[]>>((acc, earning) => {
    const label = getDateLabel(earning.date);
    if (!acc[label]) acc[label] = [];
    acc[label].push(earning);
    return acc;
  }, {});

  const periods: { value: Period; label: string }[] = [
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'Month' },
    { value: 'all', label: 'All Time' },
  ];

  // Weekly bar data
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weeklyData = weekDays.map((day, i) => {
    const dayEarnings = earnings.filter((e) => {
      const d = new Date(e.date);
      return d.getDay() === (i + 1) % 7;
    });
    return dayEarnings.reduce((s, e) => s + e.amount, 0);
  });
  const maxWeeklyAmount = Math.max(...weeklyData, 1);

  return (
    <View style={{ flex: 1, backgroundColor: '#0f172a' }}>
      {/* Header */}
      <Animated.View style={{ opacity: headerOpacity }}>
        <LinearGradient
          colors={['#1e1b4b', '#0f172a']}
          style={{ paddingTop: insets.top + 12, paddingBottom: 20, paddingHorizontal: 20 }}
        >
          <Text style={{ color: '#64748b', fontSize: 13, marginBottom: 4 }}>Driver Earnings</Text>
          <Text style={{ color: '#f8fafc', fontSize: 28, fontWeight: '900', letterSpacing: -0.5 }}>
            Your Dashboard
          </Text>
        </LinearGradient>
      </Animated.View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Main Earnings Card */}
        <Animated.View
          style={{
            transform: [{ scale: cardScale }],
            marginHorizontal: 16,
            marginBottom: 20,
          }}
        >
          <LinearGradient
            colors={['#312e81', '#4c1d95', '#5b21b6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 28,
              padding: 24,
              borderWidth: 1,
              borderColor: 'rgba(139,92,246,0.3)',
              overflow: 'hidden',
            }}
          >
            {/* Background decoration */}
            <View
              style={{
                position: 'absolute',
                right: -30,
                top: -30,
                width: 150,
                height: 150,
                borderRadius: 75,
                backgroundColor: 'rgba(255,255,255,0.05)',
              }}
            />
            <View
              style={{
                position: 'absolute',
                left: -20,
                bottom: -20,
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: 'rgba(255,255,255,0.03)',
              }}
            />

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View>
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 8, fontWeight: '500' }}>
                  Total Earnings
                </Text>
                <Text style={{ color: '#fff', fontSize: 42, fontWeight: '900', letterSpacing: -1 }}>
                  ${driver?.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>
                  All time · {driver?.totalDeliveries} deliveries
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  borderRadius: 18,
                  padding: 14,
                }}
              >
                <Text style={{ fontSize: 28 }}>💰</Text>
              </View>
            </View>

            {/* Divider */}
            <View style={{ height: 1, backgroundColor: 'rgba(255,255,255,0.1)', marginVertical: 20 }} />

            {/* Quick Stats */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: '#fbbf24', fontWeight: '900', fontSize: 22 }}>
                  ${todayAmount.toFixed(0)}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>Today</Text>
              </View>
              <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.1)' }} />
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: '#34d399', fontWeight: '900', fontSize: 22 }}>
                  ${weekAmount.toFixed(0)}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>This Week</Text>
              </View>
              <View style={{ width: 1, backgroundColor: 'rgba(255,255,255,0.1)' }} />
              <View style={{ alignItems: 'center' }}>
                <Text style={{ color: '#a78bfa', fontWeight: '900', fontSize: 22 }}>
                  {driver?.rating?.toFixed(1)}⭐
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>Rating</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Performance Metrics */}
        <View style={{ marginHorizontal: 16, marginBottom: 20 }}>
          <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
            Performance
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[
              { label: 'Acceptance', value: driver?.acceptanceRate || 0, color: '#8b5cf6', icon: '✅' },
              { label: 'Completion', value: driver?.completionRate || 0, color: '#10b981', icon: '🎯' },
              { label: 'Cancellation', value: driver?.cancellationRate || 0, color: '#f87171', icon: '❌' },
            ].map((metric) => (
              <View
                key={metric.label}
                style={{
                  flex: 1,
                  backgroundColor: '#1e293b',
                  borderRadius: 18,
                  padding: 14,
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.06)',
                }}
              >
                <Text style={{ fontSize: 20, marginBottom: 6 }}>{metric.icon}</Text>
                <Text style={{ color: metric.color, fontWeight: '900', fontSize: 22 }}>
                  {metric.value}%
                </Text>
                <Text style={{ color: '#64748b', fontSize: 10, marginTop: 2, textAlign: 'center' }}>
                  {metric.label}
                </Text>
                {/* Progress bar */}
                <View style={{ width: '100%', height: 3, backgroundColor: '#0f172a', borderRadius: 2, marginTop: 8 }}>
                  <View
                    style={{
                      height: 3,
                      borderRadius: 2,
                      backgroundColor: metric.color,
                      width: `${metric.value}%`,
                    }}
                  />
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Weekly Chart */}
        <View style={{ marginHorizontal: 16, marginBottom: 20 }}>
          <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 }}>
            Weekly Overview
          </Text>
          <View
            style={{
              backgroundColor: '#1e293b',
              borderRadius: 20,
              padding: 20,
              borderWidth: 1,
              borderColor: 'rgba(255,255,255,0.06)',
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 80, marginBottom: 8 }}>
              {weeklyData.map((amount, i) => {
                const barHeight = amount > 0 ? (amount / maxWeeklyAmount) * 72 + 8 : 8;
                const isToday_ = new Date().getDay() === (i + 1) % 7;
                return (
                  <View key={i} style={{ alignItems: 'center', flex: 1 }}>
                    <View
                      style={{
                        width: 28,
                        height: barHeight,
                        borderRadius: 8,
                        backgroundColor: isToday_ ? '#8b5cf6' : amount > 0 ? 'rgba(139,92,246,0.3)' : '#0f172a',
                        borderWidth: isToday_ ? 1.5 : 0,
                        borderColor: '#a78bfa',
                      }}
                    />
                  </View>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              {weekDays.map((day, i) => (
                <View key={day} style={{ flex: 1, alignItems: 'center' }}>
                  <Text
                    style={{
                      color: new Date().getDay() === (i + 1) % 7 ? '#8b5cf6' : '#475569',
                      fontSize: 11,
                      fontWeight: new Date().getDay() === (i + 1) % 7 ? '700' : '500',
                    }}
                  >
                    {day}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Transaction History */}
        <View style={{ marginHorizontal: 16 }}>
          {/* Period Filter */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <Text style={{ color: '#94a3b8', fontSize: 12, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' }}>
              Transactions
            </Text>
            <View style={{ flexDirection: 'row', backgroundColor: '#1e293b', borderRadius: 12, padding: 3, gap: 2 }}>
              {periods.map((p) => (
                <TouchableOpacity
                  key={p.value}
                  onPress={() => setPeriod(p.value)}
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 9,
                    backgroundColor: period === p.value ? '#8b5cf6' : 'transparent',
                  }}
                >
                  <Text
                    style={{
                      color: period === p.value ? '#fff' : '#64748b',
                      fontSize: 11,
                      fontWeight: '700',
                    }}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Total for period */}
          {filteredEarnings.length > 0 && (
            <View
              style={{
                backgroundColor: 'rgba(16,185,129,0.08)',
                borderRadius: 14,
                padding: 14,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
                borderWidth: 1,
                borderColor: 'rgba(16,185,129,0.15)',
              }}
            >
              <Text style={{ color: '#94a3b8', fontSize: 14 }}>
                {filteredEarnings.length} deliveries
              </Text>
              <Text style={{ color: '#10b981', fontWeight: '900', fontSize: 20 }}>
                +${totalAmount.toFixed(2)}
              </Text>
            </View>
          )}

          {filteredEarnings.length === 0 ? (
            <View style={{ alignItems: 'center', paddingVertical: 60, gap: 12 }}>
              <Text style={{ fontSize: 48 }}>📊</Text>
              <Text style={{ color: '#f8fafc', fontWeight: '700', fontSize: 18 }}>No Earnings</Text>
              <Text style={{ color: '#64748b', textAlign: 'center' }}>No transactions for this period.</Text>
            </View>
          ) : (
            Object.entries(groupedEarnings).map(([dateLabel, dayEarnings]) => (
              <View key={dateLabel} style={{ marginBottom: 20 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
                  <Text style={{ color: '#64748b', fontSize: 12, fontWeight: '700', letterSpacing: 0.5 }}>
                    {dateLabel.toUpperCase()}
                  </Text>
                  <Text style={{ color: '#10b981', fontWeight: '700', fontSize: 13 }}>
                    +${dayEarnings.reduce((s, e) => s + e.amount, 0).toFixed(2)}
                  </Text>
                </View>

                {dayEarnings.map((earning, i) => (
                  <EarningRow key={earning.id} earning={earning} index={i} />
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function EarningRow({ earning, index }: { earning: Earning; index: number }) {
  const slideX = useRef(new Animated.Value(-20)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 300, delay: index * 60, useNativeDriver: true }),
      Animated.timing(slideX, { toValue: 0, duration: 300, delay: index * 60, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        opacity,
        transform: [{ translateX: slideX }],
        backgroundColor: '#1e293b',
        borderRadius: 16,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.04)',
        gap: 12,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 14,
          backgroundColor: 'rgba(16,185,129,0.1)',
          alignItems: 'center',
          justifyContent: 'center',
          borderWidth: 1,
          borderColor: 'rgba(16,185,129,0.15)',
        }}
      >
        <Text style={{ fontSize: 20 }}>📦</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: '#f8fafc', fontWeight: '600', fontSize: 14 }} numberOfLines={1}>
          {earning.orderAddress}
        </Text>
        <Text style={{ color: '#64748b', fontSize: 12, marginTop: 2 }}>
          {earning.orderId} · {earning.status === 'paid' ? '✓ Paid' : '⏳ Pending'}
        </Text>
      </View>
      <Text style={{ color: '#10b981', fontWeight: '900', fontSize: 17 }}>
        +${earning.amount.toFixed(2)}
      </Text>
    </Animated.View>
  );
}