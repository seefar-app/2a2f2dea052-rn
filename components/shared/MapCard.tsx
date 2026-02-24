import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';

interface MapCardProps {
  pickupLat: number;
  pickupLng: number;
  destinationLat: number;
  destinationLng: number;
  height?: number;
  showLabels?: boolean;
}

export function MapCard({
  pickupLat,
  pickupLng,
  destinationLat,
  destinationLng,
  height = 180,
  showLabels = true,
}: MapCardProps) {
  const midLat = (pickupLat + destinationLat) / 2;
  const midLng = (pickupLng + destinationLng) / 2;
  const latDelta = Math.abs(pickupLat - destinationLat) * 1.5 + 0.05;
  const lngDelta = Math.abs(pickupLng - destinationLng) * 1.5 + 0.05;

  return (
    <View style={{ height, borderRadius: 16, overflow: 'hidden', backgroundColor: '#1e293b' }}>
      <MapView
        style={{ flex: 1 }}
        provider={PROVIDER_DEFAULT}
        initialRegion={{
          latitude: midLat,
          longitude: midLng,
          latitudeDelta: latDelta,
          longitudeDelta: lngDelta,
        }}
        scrollEnabled={false}
        zoomEnabled={false}
        rotateEnabled={false}
        customMapStyle={darkMapStyle}
      >
        <Marker coordinate={{ latitude: pickupLat, longitude: pickupLng }}>
          <View style={styles.pickupMarker}>
            <Ionicons name="cube" size={14} color="#fff" />
          </View>
        </Marker>
        <Marker coordinate={{ latitude: destinationLat, longitude: destinationLng }}>
          <View style={styles.destinationMarker}>
            <Ionicons name="location" size={14} color="#fff" />
          </View>
        </Marker>
        <Polyline
          coordinates={[
            { latitude: pickupLat, longitude: pickupLng },
            { latitude: destinationLat, longitude: destinationLng },
          ]}
          strokeColor="#8b5cf6"
          strokeWidth={2.5}
          lineDashPattern={[8, 4]}
        />
      </MapView>
      {showLabels && (
        <View style={styles.labelsContainer}>
          <View style={styles.label}>
            <View style={[styles.labelDot, { backgroundColor: '#fbbf24' }]} />
            <Text style={styles.labelText}>Pickup</Text>
          </View>
          <View style={styles.label}>
            <View style={[styles.labelDot, { backgroundColor: '#10b981' }]} />
            <Text style={styles.labelText}>Delivery</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pickupMarker: {
    backgroundColor: '#fbbf24',
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  destinationMarker: {
    backgroundColor: '#10b981',
    borderRadius: 20,
    padding: 6,
    borderWidth: 2,
    borderColor: '#fff',
  },
  labelsContainer: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    gap: 10,
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15,23,42,0.85)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  labelDot: { width: 6, height: 6, borderRadius: 3 },
  labelText: { color: '#f8fafc', fontSize: 11, fontWeight: '600' },
});

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#1a2332' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#38414e' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
  { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#9ca5b3' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#746855' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#17263c' }] },
];