import { AddressType, Cafe } from '@/types/types';
import Mapbox, { Camera, LocationPuck, MapView, MarkerView } from '@rnmapbox/maps';
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

Mapbox.setAccessToken('pk.eyJ1IjoiaGNsZW1lbmNlIiwiYSI6ImNtZjJsMzRxMDFmYXEybXIxaGFxZ3g4OGUifQ.NJEpxsJP_PoQd-vrej9Ugg');

const App = () => {
  const cameraRef = useRef<Camera>(null);
  const [userLocation, setUserLocation] = useState<[number, number]>([-79.4512, 43.6568]); // Default: Toronto
  const [address, setAddress] = useState<AddressType | null>(null);
  const [cafes, setCafes] = useState<Cafe[]>([]);

  // Request location permissions and get user location
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation([location.coords.longitude, location.coords.latitude]);
    })();
  }, []);

  // Reverse geocode function
  const reverseGeocode = async (longitude: number, latitude: number) => {
    try {
      const accessToken = 'pk.eyJ1IjoiaGNsZW1lbmNlIiwiYSI6ImNtZjJsMzRxMDFmYXEybXIxaGFxZ3g4OGUifQ.NJEpxsJP_PoQd-vrej9Ugg';
      const response = await fetch(
        `https://api.mapbox.com/search/geocode/v6/reverse?longitude=${longitude}&latitude=${latitude}&access_token=${accessToken}`
      );

      if (!response.ok) {
        throw new Error('Failed to reverse geocode');
      }

      const data = await response.json();

      if (data.features && data.features.length > 0) {
        const feature = data.features[0];
        const properties = feature.properties || {};
        const context = properties.context || {};

        setAddress({
          address1: properties.address_line1 || '',
          address2: properties.address_line2 || '',
          formattedAddress: properties.formatted || feature.place_name || '',
          city: context.place?.name || '',
          region: context.region?.name || '',
          postalCode: context.postcode?.name || '',
          country: context.country?.name || '',
          lat: latitude,
          lng: longitude,
        });
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };

  return (
    <View style={styles.page}>
      <MapView
        style={styles.map}
        styleURL="mapbox://styles/hclemence/cmf1d9fji000n01s8g7wpcfd9"
      >
        <Camera
          ref={cameraRef}
          zoomLevel={13}
          centerCoordinate={userLocation}
          animationMode="flyTo"
          animationDuration={2000}
        />

        {/* User location puck */}
        <LocationPuck
          puckBearingEnabled
          puckBearing="heading"
          pulsing={{ isEnabled: true }}
        />

        {/* Cafe markers */}
        {cafes.map((cafe) => {
          if (cafe.longitude == null || cafe.latitude == null) return null;
          
          return (
            <MarkerView
              key={cafe.id}
              coordinate={[cafe.longitude, cafe.latitude]}
            >
              <View style={styles.markerContainer}>
                <View style={styles.marker} />
                <View style={styles.popup}>
                  <Text style={styles.popupText}>{cafe.name}</Text>
                </View>
              </View>
            </MarkerView>
          );
        })}
      </MapView>
    </View>
  );
};

export default App;

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFD151',
    borderWidth: 2,
    borderColor: '#fff',
  },
  popup: {
    backgroundColor: 'white',
    padding: 8,
    borderRadius: 4,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  popupText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  addressContainer: {
    position: 'absolute',
    top: 50,
    left: 10,
    right: 10,
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  addressText: {
    fontSize: 14,
  },
});