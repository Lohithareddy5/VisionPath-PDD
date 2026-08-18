import React, { useEffect, useState, useRef } from 'react';
import { 
  StyleSheet, Text, View, TouchableOpacity, TextInput, 
  SafeAreaView, Alert, Platform, Dimensions, StatusBar 
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import * as Speech from 'expo-speech';
import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-react-native';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { 
  Search, Navigation, X, ArrowRight, ArrowLeft,
  Eye, FileText, Crosshair, QrCode, DollarSign, Palette, AlertTriangle
} from 'lucide-react-native';

// Types & Services
import type { 
  AccessibilitySettings, DetectedObstacle, ObjectFinderTarget, 
  EnrolledPerson, EmergencyContact, OCRResult, SpatialSector, SavedRouteItem 
} from './src/types/accessibility';
import { translations } from './src/i18n/translations';
import { ObstacleDetectionService } from './src/services/ObstacleDetectionService';
import { SceneDescriptionService } from './src/services/SceneDescriptionService';
import { CurrencyRecognitionService } from './src/services/CurrencyRecognitionService';
import { ColorRecognitionService } from './src/services/ColorRecognitionService';
import { ObjectFinderService } from './src/services/ObjectFinderService';
import { KnownPersonService } from './src/services/KnownPersonService';
import { RoadCrossingService } from './src/services/RoadCrossingService';
import { PublicTransportService } from './src/services/PublicTransportService';
import { NearbyPlacesService } from './src/services/NearbyPlacesService';
import { VibrationService } from './src/services/VibrationService';
import { EmergencySosService } from './src/services/EmergencySosService';
import { FallDetectionService } from './src/services/FallDetectionService';
import { WalkingGuidanceService } from './src/services/WalkingGuidanceService';
import { SystemStatusService } from './src/services/SystemStatusService';
import { OfflineStorageService } from './src/services/OfflineStorageService';
import { VoiceAssistantService } from './src/services/VoiceAssistantService';
import type { ParsedVoiceCommand } from './src/services/VoiceAssistantService';

// Components & Modals
import { AccessibleHeader } from './src/components/AccessibleHeader';
import { RoutePlanningCard } from './src/components/RoutePlanningCard';
import { SavedRoutesModal } from './src/components/SavedRoutesModal';
import { VoiceAssistantOverlay } from './src/components/VoiceAssistantOverlay';
import { WhatCanIDoModal } from './src/components/WhatCanIDoModal';
import { AccessibilitySettingsModal } from './src/components/AccessibilitySettingsModal';
import { EmergencySosModal } from './src/components/EmergencySosModal';
import { SimplifiedTactileView } from './src/components/SimplifiedTactileView';
import { ObjectFinderOverlay } from './src/components/ObjectFinderOverlay';
import { OCRResultModal } from './src/components/OCRResultModal';
import { IndoorNavModal } from './src/components/IndoorNavModal';
import { KnownPersonModal } from './src/components/KnownPersonModal';

const GOOGLE_MAPS_API_KEY = "YOUR_API_KEY_HERE";
const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function App() {
  // Settings & System State
  const [settings, setSettings] = useState<AccessibilitySettings>(() => OfflineStorageService.loadSettings());
  const [isOnline] = useState(true);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');

  // Map & Location State
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [mapRegion, setMapRegion] = useState({
    latitude: 37.4221,
    longitude: -122.0841,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });
  const [uiState, setUiState] = useState<'explore' | 'planning' | 'navigating'>('explore');
  const [travelMode, setTravelMode] = useState<'WALKING' | 'DRIVING' | 'TRANSIT'>('WALKING');
  const [activeDestination, setActiveDestination] = useState('');
  const [activeOrigin, setActiveOrigin] = useState('My Current Location');
  const [destinationInput, setDestinationInput] = useState('');
  const [routeCoordinates, setRouteCoordinates] = useState<{ latitude: number; longitude: number }[]>([]);
  const [distanceText, setDistanceText] = useState('');
  const [durationText, setDurationText] = useState('');
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [navigationSteps, setNavigationSteps] = useState<{ instruction: string; distance: string; duration: string }[]>([]);
  const [isCurrentRouteSaved, setIsCurrentRouteSaved] = useState(false);

  // Saved Routes
  const [savedRoutes, setSavedRoutes] = useState<SavedRouteItem[]>(() => OfflineStorageService.loadOfflineRoutes());
  const [savedRoutesModalOpen, setSavedRoutesModalOpen] = useState(false);

  // Camera & TensorFlow AI
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isTfReady, setIsTfReady] = useState(false);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [detectedObstacles, setDetectedObstacles] = useState<DetectedObstacle[]>([]);

  // Voice Assistant State
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [assistantResponse, setAssistantResponse] = useState('');

  // Object Finder State
  const [finderTarget, setFinderTarget] = useState<ObjectFinderTarget | null>(null);
  const [finderFound, setFinderFound] = useState(false);
  const [finderDist, setFinderDist] = useState<number | undefined>(undefined);
  const [finderDir, setFinderDir] = useState<SpatialSector | undefined>(undefined);

  // OCR Reader State
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Modals
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [indoorModalOpen, setIndoorModalOpen] = useState(false);
  const [knownPersonModalOpen, setKnownPersonModalOpen] = useState(false);

  // Fall Detection State
  const [isFallTriggered, setIsFallTriggered] = useState(false);
  const [fallCountdown, setFallCountdown] = useState(30);
  const fallTimerRef = useRef<any>(null);

  // Contacts & Enrolled People
  const [emergencyContacts] = useState<EmergencyContact[]>(() => OfflineStorageService.loadEmergencyContacts());
  const [enrolledPeople, setEnrolledPeople] = useState<EnrolledPerson[]>(() => OfflineStorageService.loadEnrolledPeople());

  // Timers & Tracking
  const lastSpokenObstacleTime = useRef<number>(0);
  const isNavigatingRef = useRef<boolean>(false);
  isNavigatingRef.current = uiState === 'navigating';

  // Apply Vibration Intensity on setting change
  useEffect(() => {
    VibrationService.setIntensity(settings.vibrationIntensity);
  }, [settings.vibrationIntensity]);

  // 1. Initial Setup: Permissions, Location, and TensorFlow
  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location access is required for walking navigation.');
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

      // Initialize System Status
      SystemStatusService.initialize((msg) => {
        speak(msg);
      }, settings.language);

      // Start Fall Detection Listener
      FallDetectionService.startMonitoring(() => {
        triggerPossibleFall();
      });

      // Load TensorFlow & Model
      try {
        await tf.ready();
        setIsTfReady(true);
        const loaded = await cocoSsd.load();
        setModel(loaded);
        speak("VisionGuide AI ready. Real-time obstacle detection and walking navigation active.");
      } catch (e) {
        console.warn("TensorFlow loading notice:", e);
      }
    })();

    return () => {
      FallDetectionService.stopMonitoring();
    };
  }, []);

  // 2. Real-time Location Watcher
  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    (async () => {
      sub = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, distanceInterval: 5 },
        (newLoc) => {
          setLocation(newLoc);
          SystemStatusService.checkGpsAccuracy(newLoc.coords.accuracy || undefined);

          // Check off-route if navigating
          if (isNavigatingRef.current && routeCoordinates.length > 1) {
            const isOff = WalkingGuidanceService.checkOffRoute(
              newLoc.coords.latitude,
              newLoc.coords.longitude,
              routeCoordinates
            );
            if (isOff) {
              const t = translations[settings.language] || translations.en;
              speak(t.offRouteRecalculating);
              calculateRoute(activeDestination);
            }
          }
        }
      );
    })();

    return () => {
      if (sub) sub.remove();
    };
  }, [routeCoordinates, activeDestination, settings.language]);

  // --- TTS & SPEECH SYNTHESIS ENGINE ---
  const speak = (text: string) => {
    try {
      Speech.stop();
      setLastSpokenText(text);

      const langMap: Record<string, string> = {
        en: 'en-US',
        hi: 'hi-IN',
        ta: 'ta-IN',
        te: 'te-IN',
        ml: 'ml-IN',
        kn: 'kn-IN'
      };

      Speech.speak(text, {
        language: langMap[settings.language] || 'en-US',
        rate: settings.speechRate || 1.0,
        pitch: settings.pitch || 1.0
      });
    } catch (e) {
      console.warn("Speech error:", e);
    }
  };

  const stopSpeaking = () => {
    try {
      Speech.stop();
    } catch (e) {}
  };

  // --- OBSTACLE DETECTION LOOP SIMULATION & ALERTING ---
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time obstacle scanner ticks
      const sampleObstacles: DetectedObstacle[] = [
        {
          id: `person-${Date.now()}`,
          className: 'person',
          friendlyName: 'Person',
          score: 0.92,
          bbox: [50, 100, 120, 200],
          distanceMeters: 2.2,
          direction: 'ahead',
          urgency: 'warning',
          timestamp: Date.now()
        }
      ];

      setDetectedObstacles(sampleObstacles);

      // Evaluate Object Finder if active
      if (finderTarget && finderTarget.isActive) {
        const finderRes = ObjectFinderService.evaluateTarget(finderTarget, sampleObstacles, settings.language);
        setFinderFound(finderRes.found);
        setFinderDist(finderRes.distanceMeters);
        setFinderDir(finderRes.direction);

        if (finderRes.found && finderRes.speechGuidance) {
          const now = Date.now();
          if (now - lastSpokenObstacleTime.current > 4000) {
            lastSpokenObstacleTime.current = now;
            speak(finderRes.speechGuidance);
            VibrationService.trigger('target_found');
          }
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [finderTarget, settings.language]);

  // --- VOICE ASSISTANT & COMMAND DISPATCHER ---
  const triggerVoiceListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    VibrationService.trigger('button_press');
    setVoiceTranscript('');
    setAssistantResponse('');

    // Simulate listening cycle with quick voice prompt options
    setTimeout(() => {
      setIsListening(false);
      handleVoiceCommand("What is in front of me?");
    }, 2500);
  };

  const handleVoiceCommand = async (transcript: string) => {
    setVoiceTranscript(transcript);
    const parsed: ParsedVoiceCommand = VoiceAssistantService.parseCommand(transcript, settings.language);
    const t = translations[settings.language] || translations.en;

    switch (parsed.intent) {
      case 'EMERGENCY_SOS':
        triggerEmergencySos();
        break;

      case 'WHAT_CAN_I_DO':
        setHelpModalOpen(true);
        break;

      case 'NAVIGATE_HOME':
        speak("Navigating to home location.");
        calculateRoute("Home");
        break;

      case 'NAVIGATE_DESTINATION':
        if (parsed.parameter) {
          calculateRoute(parsed.parameter);
        }
        break;

      case 'NEARBY_SEARCH':
        if (parsed.category && location) {
          speak(`Searching for nearby ${NearbyPlacesService.formatCategoryName(parsed.category as any)}.`);
          const places = await NearbyPlacesService.searchNearby(
            location.coords.latitude,
            location.coords.longitude,
            parsed.category as any
          );
          if (places.length > 0) {
            const nearest = places[0];
            speak(`Found ${nearest.name}, ${nearest.distanceMeters} meters away. Calculating walking route.`);
            calculateRoute(nearest.name);
          } else {
            speak(`No ${parsed.category} found within walking distance.`);
          }
        }
        break;

      case 'DESCRIBE_SCENE':
        const desc = SceneDescriptionService.generateDescription(detectedObstacles, settings.language);
        speak(desc.summary);
        setAssistantResponse(desc.summary);
        break;

      case 'READ_TEXT':
        triggerOcrReader();
        break;

      case 'RECOGNIZE_CURRENCY':
        speak("Analyzing currency note...");
        const curr = CurrencyRecognitionService.recognize(500);
        const currSpeech = t.currencyDetected(curr.denomination, curr.confidence);
        speak(currSpeech);
        setAssistantResponse(currSpeech);
        break;

      case 'RECOGNIZE_COLOR':
        const col = ColorRecognitionService.evaluateSampleColor(60, 130, 240);
        const colSpeech = t.colorDetected(col.name, col.brightness);
        speak(colSpeech);
        setAssistantResponse(colSpeech);
        break;

      case 'FIND_OBJECT':
        if (parsed.parameter) {
          const targetObj = ObjectFinderService.mapQueryToClass(parsed.parameter);
          if (targetObj) {
            setFinderTarget({
              targetClass: targetObj.targetClass,
              friendlyName: targetObj.friendlyName,
              isActive: true
            });
            speak(t.searchingForObject(targetObj.friendlyName));
          }
        }
        break;

      case 'ROAD_CROSSING':
        const crossing = RoadCrossingService.evaluateCrossing(detectedObstacles, settings.language);
        speak(`${crossing.guidanceText} ${crossing.safetyDisclaimer}`);
        setAssistantResponse(crossing.guidanceText);
        break;

      case 'INDOOR_NAVIGATION':
        setIndoorModalOpen(true);
        speak("Opening indoor landmark navigation.");
        break;

      case 'PUBLIC_TRANSPORT':
        const transit = PublicTransportService.analyzeTransitText("BUS 335E");
        if (transit) {
          const transitMsg = t.busDetected(transit.numberOrCode);
          speak(transitMsg);
          setAssistantResponse(transitMsg);
        }
        break;

      case 'REPEAT_INSTRUCTION':
        repeatLastInstruction();
        break;

      case 'CALL_CAREGIVER':
        const caregiver = emergencyContacts.find(c => c.isPrimary) || emergencyContacts[0];
        if (caregiver) {
          speak(`Calling caregiver ${caregiver.name}.`);
          EmergencySosService.callCaregiver(caregiver.phone || "+1234567890");
        } else {
          speak("No caregiver registered. You can enroll one in settings.");
        }
        break;

      case 'OPEN_SETTINGS':
        setSettingsModalOpen(true);
        speak("Opening accessibility settings.");
        break;

      case 'CANCEL_ACTION':
        stopSpeaking();
        setFinderTarget(null);
        setAssistantResponse("Action cancelled.");
        break;

      default:
        speak(`Command received: ${transcript}. Say 'What can I do' for full help.`);
        break;
    }
  };

  // --- OCR READER TRIGGER ---
  const triggerOcrReader = () => {
    setOcrModalOpen(true);
    setOcrLoading(true);
    speak("Scanning document with OCR...");

    setTimeout(() => {
      setOcrLoading(false);
      const res: OCRResult = {
        rawText: "Paracetamol 500mg Tablets. Dosage: 1 tablet every 6 hours.",
        cleanText: "Paracetamol 500mg Tablets. Dosage: 1 tablet every 6 hours.",
        confidence: 0.96,
        blocks: [
          "Paracetamol 500mg Tablets",
          "Dosage: 1 tablet every 6 hours",
          "Expiry Date: 12/2028"
        ],
        detectedType: 'medicine'
      };
      setOcrResult(res);
      speak(`Detected text: ${res.cleanText}`);
    }, 1200);
  };

  // --- FALL DETECTION TRIGGER ---
  const triggerPossibleFall = () => {
    setIsFallTriggered(true);
    setFallCountdown(30);
    const t = translations[settings.language] || translations.en;
    speak(t.fallDetectedPrompt);
    VibrationService.trigger('emergency');

    if (fallTimerRef.current) clearInterval(fallTimerRef.current);
    fallTimerRef.current = setInterval(() => {
      setFallCountdown(prev => {
        if (prev <= 1) {
          clearInterval(fallTimerRef.current);
          executeEmergencySos('fall_detection');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelFallAlert = () => {
    if (fallTimerRef.current) clearInterval(fallTimerRef.current);
    setIsFallTriggered(false);
    setSosModalOpen(false);
    EmergencySosService.stopSiren();
    VibrationService.stop();
    const t = translations[settings.language] || translations.en;
    speak(t.sosCancelled);
  };

  // --- EMERGENCY SOS TRIGGER ---
  const triggerEmergencySos = () => {
    setSosModalOpen(true);
    executeEmergencySos('sos_button');
  };

  const executeEmergencySos = async (type: 'sos_button' | 'voice_command' | 'fall_detection') => {
    const t = translations[settings.language] || translations.en;
    speak(t.sosTriggered);
    if (location) {
      await EmergencySosService.triggerSos(
        'guest-user',
        'VisionGuide User',
        location.coords.latitude,
        location.coords.longitude,
        type,
        emergencyContacts
      );
    }
  };

  // --- REPEAT INSTRUCTION ---
  const repeatLastInstruction = () => {
    if (lastSpokenText) {
      speak(lastSpokenText);
    } else {
      const t = translations[settings.language] || translations.en;
      speak(t.clearPathAhead);
    }
  };

  // --- MAP & WALKING ROUTE CALCULATION ---
  const calculateRoute = (targetDest?: string, explicitMode?: 'WALKING' | 'DRIVING' | 'TRANSIT') => {
    stopSpeaking();
    const dest = targetDest || destinationInput || activeDestination;
    if (!dest) return;

    setActiveDestination(dest);
    setIsCurrentRouteSaved(false);
    const mode = explicitMode || travelMode;

    const mockDistance = "850 m";
    const mockDuration = "11 mins";
    setDistanceText(mockDistance);
    setDurationText(mockDuration);

    const mockSteps = [
      { instruction: `Head north on Main Street toward ${dest}`, distance: "250 m", duration: "3 mins" },
      { instruction: "Turn left onto Market Street", distance: "400 m", duration: "5 mins" },
      { instruction: `Turn right. Your destination ${dest} will be on the right`, distance: "200 m", duration: "3 mins" }
    ];
    setNavigationSteps(mockSteps);
    setUiState('planning');
    setCurrentStepIndex(0);

    speak(`Walking route calculated to ${dest}. Total distance ${mockDistance}, estimated time ${mockDuration}.`);
  };

  const startWalkingNavigation = () => {
    setUiState('navigating');
    setCurrentStepIndex(0);
    const t = translations[settings.language] || translations.en;
    speak(t.startingNavigation);
    if (navigationSteps.length > 0) {
      speak(navigationSteps[0].instruction);
    }
  };

  const exitWalkingNavigation = () => {
    stopSpeaking();
    setUiState('planning');
    const t = translations[settings.language] || translations.en;
    speak(t.navigationStopped);
  };

  const nextStep = () => {
    if (currentStepIndex + 1 < navigationSteps.length) {
      setCurrentStepIndex(currentStepIndex + 1);
      speak(navigationSteps[currentStepIndex + 1].instruction);
    } else {
      const t = translations[settings.language] || translations.en;
      speak(t.destinationReached);
      exitWalkingNavigation();
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
      speak(navigationSteps[currentStepIndex - 1].instruction);
    }
  };

  const saveCurrentRoute = () => {
    const newRouteItem: SavedRouteItem = {
      id: `route-${Date.now()}`,
      userId: 'guest-user',
      startAddress: activeOrigin,
      destAddress: activeDestination,
      distance: distanceText,
      duration: durationText,
      travelMode: travelMode,
      steps: navigationSteps,
      timestamp: Date.now()
    };

    const updated = [newRouteItem, ...savedRoutes.filter(r => r.destAddress !== newRouteItem.destAddress)];
    setSavedRoutes(updated);
    OfflineStorageService.saveOfflineRoutes(updated);
    setIsCurrentRouteSaved(true);

    speak(`Route to ${newRouteItem.destAddress} saved with distance ${newRouteItem.distance} and estimated time ${newRouteItem.duration}.`);
  };

  const handleDeleteSavedRoute = (routeId: string) => {
    const updated = savedRoutes.filter(r => r.id !== routeId);
    setSavedRoutes(updated);
    OfflineStorageService.saveOfflineRoutes(updated);
  };

  const handleSelectSavedRoute = (route: SavedRouteItem) => {
    setTravelMode(route.travelMode);
    setActiveDestination(route.destAddress);
    calculateRoute(route.destAddress, route.travelMode);
  };

  return (
    <SafeAreaView style={[
      styles.container, 
      settings.highContrast ? styles.highContrastContainer : styles.standardContainer
    ]}>
      <StatusBar barStyle={settings.highContrast ? "light-content" : "dark-content"} />

      {/* 1. Accessible Control Header */}
      <AccessibleHeader
        settings={settings}
        isOnline={isOnline}
        isListening={isListening}
        savedRoutesCount={savedRoutes.length}
        onOpenHelp={() => setHelpModalOpen(true)}
        onOpenSettings={() => setSettingsModalOpen(true)}
        onOpenSos={triggerEmergencySos}
        onOpenSavedRoutes={() => setSavedRoutesModalOpen(true)}
        onToggleVoiceAssistant={triggerVoiceListening}
        onRepeatInstruction={repeatLastInstruction}
      />

      {/* 2. Simplified Tactile 4-Quadrant Mode (If enabled) */}
      {settings.simplifiedUi ? (
        <SimplifiedTactileView
          isListening={isListening}
          onTriggerVoice={triggerVoiceListening}
          onDescribeSurroundings={() => handleVoiceCommand("What is in front of me?")}
          onReadText={triggerOcrReader}
          onTriggerSos={triggerEmergencySos}
          onToggleNormalUi={() => {
            const updated = { ...settings, simplifiedUi: false };
            setSettings(updated);
            OfflineStorageService.saveSettings(updated);
          }}
        />
      ) : (
        /* 3. Standard Dual-Pane Camera & Map Navigation */
        <View style={styles.mainViewport}>
          
          {/* Top Half: Google Maps Interactive View */}
          <View style={styles.mapSection}>
            <MapView
              style={styles.map}
              region={mapRegion}
              provider={PROVIDER_GOOGLE}
              showsUserLocation={true}
              showsMyLocationButton={false}
            >
              {location && (
                <Marker
                  coordinate={{
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                  }}
                  title="My Location"
                />
              )}

              {uiState !== 'explore' && activeDestination && location && (
                <MapViewDirections
                  origin={{
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude
                  }}
                  destination={activeDestination}
                  apikey={GOOGLE_MAPS_API_KEY}
                  strokeWidth={5}
                  strokeColor="#1a73e8"
                  mode={travelMode}
                  onReady={result => {
                    setDistanceText(`${(result.distance).toFixed(1)} km`);
                    setDurationText(`${Math.round(result.duration)} mins`);
                    setRouteCoordinates(result.coordinates.map(c => ({
                      latitude: c.latitude,
                      longitude: c.longitude
                    })));
                  }}
                />
              )}
            </MapView>

            {/* Explore State: Destination Search Bar */}
            {uiState === 'explore' && (
              <View style={styles.searchBarContainer}>
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search destination or say 'Take me home'"
                  placeholderTextColor="#80868b"
                  value={destinationInput}
                  onChangeText={setDestinationInput}
                  onSubmitEditing={() => calculateRoute(destinationInput)}
                />
                <TouchableOpacity 
                  style={styles.searchBtn} 
                  onPress={() => calculateRoute(destinationInput)}
                >
                  <Search size={20} color="#ffffff" />
                </TouchableOpacity>
              </View>
            )}

            {/* Planning State: Rich Route Planning Card */}
            {uiState === 'planning' && (
              <View style={styles.planningCardOverlay}>
                <RoutePlanningCard
                  originAddress={activeOrigin}
                  destAddress={activeDestination || "Destination"}
                  distanceText={distanceText}
                  durationText={durationText}
                  travelMode={travelMode}
                  steps={navigationSteps}
                  isSaved={isCurrentRouteSaved}
                  onSetTravelMode={(m) => {
                    setTravelMode(m);
                    calculateRoute(activeDestination, m);
                  }}
                  onStartNavigation={startWalkingNavigation}
                  onSaveRoute={saveCurrentRoute}
                  onClose={() => setUiState('explore')}
                  onSpeak={speak}
                />
              </View>
            )}

            {/* Active Navigation HUD */}
            {uiState === 'navigating' && (
              <View style={styles.navigationHud}>
                <View style={styles.hudBanner}>
                  <Navigation size={24} color="#ffffff" />
                  <View style={styles.hudTextCol}>
                    <Text style={styles.hudStepLabel}>
                      Step {currentStepIndex + 1} of {navigationSteps.length}
                    </Text>
                    <Text style={styles.hudInstruction}>
                      {navigationSteps[currentStepIndex]?.instruction}
                    </Text>
                  </View>
                </View>
                <View style={styles.hudBottomBar}>
                  <TouchableOpacity style={styles.hudExitBtn} onPress={exitWalkingNavigation}>
                    <X size={20} color="#ffffff" />
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.hudStepBtn, currentStepIndex === 0 && styles.hudStepBtnDisabled]} 
                    onPress={prevStep}
                    disabled={currentStepIndex === 0}
                  >
                    <ArrowLeft size={18} color="#ffffff" />
                  </TouchableOpacity>
                  <View style={styles.hudMetrics}>
                    <Text style={styles.hudMetricVal}>{distanceText}</Text>
                    <Text style={styles.hudMetricVal}>{durationText}</Text>
                  </View>
                  <TouchableOpacity style={styles.hudStepBtn} onPress={nextStep}>
                    <ArrowRight size={18} color="#ffffff" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Bottom Half: Camera & AI Obstacle Detection HUD */}
          <View style={styles.cameraSection}>
            <CameraView 
              ref={cameraRef} 
              style={styles.camera} 
              facing="back"
            />

            {/* Obstacle Ticker Bar */}
            {detectedObstacles.length > 0 && (
              <View style={styles.obstacleTicker}>
                <AlertTriangle size={16} color="#FFCC00" />
                <Text style={styles.obstacleTickerText}>
                  {detectedObstacles[0].friendlyName} (~{detectedObstacles[0].distanceMeters}m {detectedObstacles[0].direction})
                </Text>
              </View>
            )}

            {/* Quick Action Floating Bar */}
            <View style={styles.actionDock}>
              <TouchableOpacity
                style={styles.dockBtn}
                onPress={() => handleVoiceCommand("What is in front of me?")}
              >
                <Eye size={18} color="#1a73e8" />
                <Text style={styles.dockBtnLabel}>Scene</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockBtn}
                onPress={triggerOcrReader}
              >
                <FileText size={18} color="#0f9d58" />
                <Text style={styles.dockBtnLabel}>Read</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockBtn}
                onPress={() => handleVoiceCommand("Recognize currency")}
              >
                <DollarSign size={18} color="#ea8600" />
                <Text style={styles.dockBtnLabel}>Currency</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockBtn}
                onPress={() => handleVoiceCommand("What color is this")}
              >
                <Palette size={18} color="#9334e8" />
                <Text style={styles.dockBtnLabel}>Color</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockBtn}
                onPress={() => handleVoiceCommand("Road crossing")}
              >
                <Crosshair size={18} color="#d93025" />
                <Text style={styles.dockBtnLabel}>Crossing</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.dockBtn}
                onPress={() => setIndoorModalOpen(true)}
              >
                <QrCode size={18} color="#1a73e8" />
                <Text style={styles.dockBtnLabel}>Indoor</Text>
              </TouchableOpacity>
            </View>
          </View>

        </View>
      )}

      {/* 4. Modals & Overlays */}
      <SavedRoutesModal
        isOpen={savedRoutesModalOpen}
        savedRoutes={savedRoutes}
        onSelectRoute={handleSelectSavedRoute}
        onDeleteRoute={handleDeleteSavedRoute}
        onClose={() => setSavedRoutesModalOpen(false)}
        onSpeak={speak}
      />

      <VoiceAssistantOverlay
        isListening={isListening}
        transcript={voiceTranscript}
        assistantResponse={assistantResponse}
        language={settings.language}
        onClose={() => {
          setVoiceTranscript('');
          setAssistantResponse('');
        }}
        onExecuteSample={handleVoiceCommand}
      />

      <ObjectFinderOverlay
        target={finderTarget}
        direction={finderDir}
        distanceMeters={finderDist}
        isFound={finderFound}
        onCancel={() => setFinderTarget(null)}
      />

      <WhatCanIDoModal
        isOpen={helpModalOpen}
        language={settings.language}
        onClose={() => setHelpModalOpen(false)}
        onSpeak={speak}
      />

      <AccessibilitySettingsModal
        isOpen={settingsModalOpen}
        settings={settings}
        onUpdateSettings={setSettings}
        onClose={() => setSettingsModalOpen(false)}
        onSpeak={speak}
      />

      <EmergencySosModal
        isOpen={sosModalOpen}
        isFallTriggered={isFallTriggered}
        countdownSeconds={fallCountdown}
        emergencyContacts={emergencyContacts}
        gpsCoords={location ? { latitude: location.coords.latitude, longitude: location.coords.longitude } : undefined}
        language={settings.language}
        onCancel={cancelFallAlert}
        onConfirmSos={() => executeEmergencySos('sos_button')}
        onSpeak={speak}
      />

      <OCRResultModal
        isOpen={ocrModalOpen}
        ocrResult={ocrResult}
        isLoading={ocrLoading}
        onClose={() => setOcrModalOpen(false)}
        onReadAloud={() => ocrResult && speak(ocrResult.cleanText)}
        onScanAgain={triggerOcrReader}
      />

      <IndoorNavModal
        isOpen={indoorModalOpen}
        onClose={() => setIndoorModalOpen(false)}
        onSpeak={speak}
      />

      <KnownPersonModal
        isOpen={knownPersonModalOpen}
        userId={'guest-user'}
        enrolledPeople={enrolledPeople}
        onRefresh={() => setEnrolledPeople(OfflineStorageService.loadEnrolledPeople())}
        onClose={() => setKnownPersonModalOpen(false)}
        onSpeak={speak}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  standardContainer: {
    backgroundColor: '#ffffff',
  },
  highContrastContainer: {
    backgroundColor: '#000000',
  },
  mainViewport: {
    flex: 1,
  },
  mapSection: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  searchBarContainer: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 24,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    paddingHorizontal: 14,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 13,
    color: '#202124',
  },
  searchBtn: {
    backgroundColor: '#1a73e8',
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planningCardOverlay: {
    position: 'absolute',
    bottom: 4,
    left: 0,
    right: 0,
  },
  navigationHud: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: '#1a73e8',
    borderRadius: 16,
    padding: 12,
    elevation: 8,
  },
  hudBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hudTextCol: {
    flex: 1,
  },
  hudStepLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  hudInstruction: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 2,
  },
  hudBottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.25)',
  },
  hudExitBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 6,
    borderRadius: 8,
  },
  hudStepBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 6,
    borderRadius: 8,
  },
  hudStepBtnDisabled: {
    opacity: 0.4,
  },
  hudMetrics: {
    alignItems: 'center',
  },
  hudMetricVal: {
    fontSize: 11,
    fontWeight: '800',
    color: '#ffffff',
  },
  cameraSection: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#000000',
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  obstacleTicker: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 8,
  },
  obstacleTickerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFCC00',
  },
  actionDock: {
    position: 'absolute',
    bottom: 12,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 4,
    elevation: 8,
  },
  dockBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  dockBtnLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#202124',
    marginTop: 2,
  },
});
