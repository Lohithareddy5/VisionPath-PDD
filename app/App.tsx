import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Modal, SafeAreaView, Dimensions, KeyboardAvoidingView, Platform } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { Compass, Navigation, Search, User, MapPin, PlusCircle, Bookmark, X, Save, Car, Train, Footprints } from 'lucide-react-native';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from './src/services/firebase';
import { collection, addDoc, getDocs, query, where, Timestamp } from 'firebase/firestore';

const GOOGLE_MAPS_API_KEY = "YOUR_API_KEY_HERE"; // The user will need to provide this in an .env file or hardcode it

export default function App() {
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.4221,
    longitude: -122.0841,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  
  const [permission, requestPermission] = useCameraPermissions();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  
  const [uiState, setUiState] = useState<'explore' | 'planning' | 'navigating'>('explore');
  const [travelMode, setTravelMode] = useState<'DRIVING' | 'WALKING' | 'TRANSIT'>('DRIVING');
  
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  
  const [isTfReady, setIsTfReady] = useState(false);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const cameraRef = useRef<CameraView>(null);

  // Ask for Permissions
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access location was denied');
        return;
      }

      let currentLoc = await Location.getCurrentPositionAsync({});
      setLocation(currentLoc);
      setMapRegion({
        latitude: currentLoc.coords.latitude,
        longitude: currentLoc.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      if (!permission?.granted) {
        requestPermission();
      }
      
      await tf.ready();
      setIsTfReady(true);
      const loadedModel = await cocoSsd.load();
      setModel(loadedModel);
    })();
  }, []);

  const centerOnUser = async () => {
    let currentLoc = await Location.getCurrentPositionAsync({});
    setLocation(currentLoc);
    setMapRegion({
      latitude: currentLoc.coords.latitude,
      longitude: currentLoc.coords.longitude,
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    });
  };

  const calculateRoute = () => {
    if (!destination) return;
    setUiState('planning');
  };
  
  const startNavigation = () => {
    setUiState('navigating');
    Speech.speak("Starting navigation. Head towards " + destination);
  };

  const exitNavigation = () => {
    setUiState('planning');
    Speech.stop();
  };

  if (!permission) {
    return <View />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Half: Google Maps */}
      <View style={styles.mapContainer}>
        <MapView 
          style={styles.map} 
          region={mapRegion}
          provider={PROVIDER_GOOGLE}
          showsUserLocation={true}
          showsMyLocationButton={false}
        >
          {uiState !== 'explore' && destination && (
            <MapViewDirections
              origin={location ? {latitude: location.coords.latitude, longitude: location.coords.longitude} : "San Francisco"}
              destination={destination}
              apikey={GOOGLE_MAPS_API_KEY}
              strokeWidth={5}
              strokeColor="#1a73e8"
              mode={travelMode}
              onReady={result => {
                setRouteCoordinates(result.coordinates);
              }}
            />
          )}
        </MapView>
        
        {/* Overlays for Explore State */}
        {uiState === 'explore' && (
          <View style={styles.searchBox}>
            <TextInput 
              style={styles.searchInput}
              placeholder="Search here"
              value={destination}
              onChangeText={setDestination}
              onSubmitEditing={calculateRoute}
            />
            <TouchableOpacity onPress={calculateRoute} style={styles.searchIcon}>
              <Search size={24} color="#5f6368" />
            </TouchableOpacity>
          </View>
        )}
        
        {uiState === 'explore' && (
          <TouchableOpacity style={styles.fab} onPress={centerOnUser}>
            <Compass size={24} color="#5f6368" />
          </TouchableOpacity>
        )}

        {/* Planning State Overlays */}
        {uiState === 'planning' && (
          <View style={styles.planningCard}>
            <View style={styles.modeSelector}>
              <TouchableOpacity onPress={() => setTravelMode('DRIVING')} style={[styles.modeBtn, travelMode === 'DRIVING' && styles.modeBtnActive]}>
                <Car size={24} color={travelMode === 'DRIVING' ? '#1a73e8' : '#5f6368'} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setTravelMode('TRANSIT')} style={[styles.modeBtn, travelMode === 'TRANSIT' && styles.modeBtnActive]}>
                <Train size={24} color={travelMode === 'TRANSIT' ? '#1a73e8' : '#5f6368'} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setTravelMode('WALKING')} style={[styles.modeBtn, travelMode === 'WALKING' && styles.modeBtnActive]}>
                <Footprints size={24} color={travelMode === 'WALKING' ? '#1a73e8' : '#5f6368'} />
              </TouchableOpacity>
            </View>
            <TextInput 
              style={styles.inputField}
              placeholder="Your location"
              value="Your location"
              editable={false}
            />
            <TextInput 
              style={styles.inputField}
              placeholder="Choose destination"
              value={destination}
              onChangeText={setDestination}
            />
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.startBtn} onPress={startNavigation}>
                <Navigation size={20} color="white" />
                <Text style={styles.startBtnText}>Start</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Navigating State Overlays */}
        {uiState === 'navigating' && (
          <>
            <View style={styles.navBanner}>
              <Text style={styles.navText}>Head towards {destination}</Text>
            </View>
            <View style={styles.navBottomBar}>
              <TouchableOpacity style={styles.closeBtn} onPress={exitNavigation}>
                <X size={28} color="#d93025" />
              </TouchableOpacity>
              <View>
                <Text style={styles.navTime}>12 min</Text>
                <Text style={styles.navDistance}>0.5 mi</Text>
              </View>
              <View style={{width: 50}} />
            </View>
          </>
        )}
      </View>

      {/* Bottom Half: Camera & AI */}
      <View style={styles.cameraContainer}>
        {permission.granted ? (
          <CameraView 
            style={styles.camera} 
            facing="back"
            ref={cameraRef}
          >
            {!isTfReady && (
              <View style={styles.loadingOverlay}>
                <Text style={{color: 'white', fontSize: 18}}>Loading AI Model...</Text>
              </View>
            )}
          </CameraView>
        ) : (
          <Text style={{color: 'white'}}>No access to camera</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
    position: 'relative',
  },
  camera: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchBox: {
    position: 'absolute',
    top: 15,
    left: 15,
    right: 15,
    backgroundColor: 'white',
    borderRadius: 30,
    flexDirection: 'row',
    padding: 10,
    paddingHorizontal: 15,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
  },
  searchIcon: {
    marginLeft: 10,
  },
  fab: {
    position: 'absolute',
    bottom: 20,
    right: 15,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  planningCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 15,
    elevation: 5,
  },
  modeSelector: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  modeBtn: {
    padding: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  modeBtnActive: {
    borderBottomColor: '#1a73e8',
  },
  inputField: {
    borderWidth: 1,
    borderColor: '#dadce0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  startBtn: {
    backgroundColor: '#00838F',
    flexDirection: 'row',
    padding: 15,
    paddingHorizontal: 30,
    borderRadius: 30,
    alignItems: 'center',
  },
  startBtnText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  navBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0F9D58',
    padding: 20,
    paddingTop: 40,
    elevation: 5,
  },
  navText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  navBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    elevation: 10,
  },
  closeBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#fce8e6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navTime: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#188038',
    textAlign: 'center',
  },
  navDistance: {
    fontSize: 14,
    color: '#5f6368',
    textAlign: 'center',
  },
});
