import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, ImageBackground, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuthStore } from '@/store/useAuthStore';
import { StatusIndicator } from '@/components/shared/StatusIndicator';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const { isAuthenticated } = useAuthStore();

  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const taglineY = useRef(new Animated.Value(20)).current;
  const indicatorOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 7, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(taglineOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(taglineY, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
      Animated.timing(indicatorOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    const timer = setTimeout(() => {
      if (isAuthenticated) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    }, 2800);

    return () => clearTimeout(timer);
  }, []);

  return (
    <ImageBackground
      source={{ uri: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200' }}
      style={{ flex: 1, width, height }}
      resizeMode="cover"
    >
      <LinearGradient
        colors={['rgba(15,23,42,0.6)', '#0f172a', '#0f172a']}
        locations={[0, 0.55, 1]}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        {/* Ambient glow */}
        <View
          style={{
            position: 'absolute',
            top: height * 0.3,
            width: 300,
            height: 300,
            borderRadius: 150,
            backgroundColor: '#4c1d95',
            opacity: 0.15,
            transform: [{ scaleX: 2 }],
          }}
        />

        <Animated.View
          style={{
            alignItems: 'center',
            transform: [{ scale: logoScale }],
            opacity: logoOpacity,
          }}
        >
          {/* Logo Icon */}
          <View
            style={{
              width: 100,
              height: 100,
              borderRadius: 28,
              backgroundColor: '#1e1b4b',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 2,
              borderColor: 'rgba(139,92,246,0.4)',
              marginBottom: 24,
              shadowColor: '#8b5cf6',
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.5,
              shadowRadius: 20,
              elevation: 20,
            }}
          >
            <Text style={{ fontSize: 48 }}>🚛</Text>
          </View>

          {/* App Name */}
          <Text
            style={{
              color: '#f8fafc',
              fontSize: 42,
              fontWeight: '900',
              letterSpacing: -1,
              marginBottom: 4,
            }}
          >
            Mat
            <Text style={{ color: '#8b5cf6' }}>Logix</Text>
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <View style={{ height: 1, width: 30, backgroundColor: 'rgba(139,92,246,0.4)' }} />
            <Text style={{ color: '#fbbf24', fontSize: 11, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' }}>
              Driver Platform
            </Text>
            <View style={{ height: 1, width: 30, backgroundColor: 'rgba(139,92,246,0.4)' }} />
          </View>
        </Animated.View>

        <Animated.View
          style={{
            alignItems: 'center',
            opacity: taglineOpacity,
            transform: [{ translateY: taglineY }],
            marginTop: 16,
          }}
        >
          <Text
            style={{
              color: '#94a3b8',
              fontSize: 16,
              fontWeight: '400',
              textAlign: 'center',
              letterSpacing: 0.3,
              paddingHorizontal: 40,
            }}
          >
            Building Materials Delivery,{'\n'}Reimagined.
          </Text>
        </Animated.View>

        {/* Loading indicator */}
        <Animated.View
          style={{
            position: 'absolute',
            bottom: 80,
            alignItems: 'center',
            opacity: indicatorOpacity,
            gap: 16,
          }}
        >
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[0, 1, 2].map((i) => (
              <LoadingDot key={i} delay={i * 200} />
            ))}
          </View>
          <Text style={{ color: '#475569', fontSize: 12, letterSpacing: 1 }}>LOADING</Text>
        </Animated.View>
      </LinearGradient>
    </ImageBackground>
  );
}

function LoadingDot({ delay }: { delay: number }) {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 400, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View
      style={{
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#8b5cf6',
        opacity,
      }}
    />
  );
}