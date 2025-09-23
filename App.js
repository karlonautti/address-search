import React, { useEffect, useState } from "react";
import { Alert, Button, Keyboard, View, TextInput, StyleSheet } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from 'expo-location';

const apiKey = process.env.EXPO_PUBLIC_API_KEY;

export default function App() {
  const [address, setAddress] = useState('');
  const [region, setRegion] = useState({
    latitude: 60.200692,
    longitude: 24.934302,
    latitudeDelta: 0.0322,
    longitudeDelta: 0.0221,
  });
  const [markerCoord, setMarkerCoord] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          Alert.alert("Permission denied", "No permission to access location");
          return;
        }

        let location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;

        setRegion((prev) => ({
          ...prev,
          latitude,
          longitude,
        }));

        setMarkerCoord({ latitude, longitude });
      } catch (error) {
        Alert.alert("Error", "Failed to get current location");
      }
    })();
  }, []);

  const fetchCoordinates = async () => {
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter an address');
      return;
    }

    try {
      const query = encodeURIComponent(address.trim());

      const response = await fetch(
        `https://geocode.maps.co/search?q=${query}&api_key=${apiKey}`
      );
      const data = await response.json();

      if (data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);

        setRegion({
          latitude: lat,
          longitude: lon,
          latitudeDelta: 0.0322,
          longitudeDelta: 0.0221,
        });
        setMarkerCoord({ latitude: lat, longitude: lon});
        Keyboard.dismiss();
      } else {
        Alert.alert('Adress not found');
      }  
    } catch (error) {
      Alert.alert('Error');
    }
  };

  return (
    <View style={styles.container}>
      <MapView style={styles.map} region={region}>
        {markerCoord && (
          <Marker
            coordinate={markerCoord}
            title={address || "Current location"}
          />
        )}
      </MapView>

      <View style={styles.inputContainer} >
        <TextInput
          style={styles.input}
          placeholder="Enter Address"
          value={address}
          onChangeText={setAddress}
        />
        <Button title="show" onPress={fetchCoordinates} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  inputContainer: {
    position: 'absolute',
    top: 40,
    left: 10,
    right: 10,
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 5,
    elevation: 3,
  },
  input: {
    flex: 1,
    paddingHorizontal: 10,
  },
});
