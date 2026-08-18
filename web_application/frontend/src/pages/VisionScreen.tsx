import { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer } from '@react-google-maps/api';
import { 
  Search, Navigation, X, ArrowRight, ArrowLeft,
  Eye, FileText, Crosshair, QrCode, DollarSign, Palette, AlertTriangle
} from 'lucide-react';

import { onAuthStateChanged } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, getDocs, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

// Types & Services
import type { 
  AccessibilitySettings, DetectedObstacle, ObjectFinderTarget, 
  EnrolledPerson, EmergencyContact, OCRResult, SpatialSector, SavedRouteItem 
} from '../types/accessibility';
import { translations } from '../i18n/translations';
import { ObstacleDetectionService } from '../services/ObstacleDetectionService';
import { SceneDescriptionService } from '../services/SceneDescriptionService';
import { OCRService } from '../services/OCRService';
import { CurrencyRecognitionService } from '../services/CurrencyRecognitionService';
import { ColorRecognitionService } from '../services/ColorRecognitionService';
import { ObjectFinderService } from '../services/ObjectFinderService';
import { KnownPersonService } from '../services/KnownPersonService';
import { RoadCrossingService } from '../services/RoadCrossingService';
import { PublicTransportService } from '../services/PublicTransportService';
import { NearbyPlacesService } from '../services/NearbyPlacesService';
import { VibrationService } from '../services/VibrationService';
import { EmergencySosService } from '../services/EmergencySosService';
import { FallDetectionService } from '../services/FallDetectionService';
import { WalkingGuidanceService } from '../services/WalkingGuidanceService';
import { SystemStatusService } from '../services/SystemStatusService';
import { OfflineStorageService } from '../services/OfflineStorageService';
import { VoiceAssistantService } from '../services/VoiceAssistantService';
import type { ParsedVoiceCommand } from '../services/VoiceAssistantService';

// Components & Modals
import { AccessibleHeader } from '../components/AccessibleHeader';
import { RoutePlanningCard } from '../components/RoutePlanningCard';
import { SavedRoutesModal } from '../components/SavedRoutesModal';
import { VoiceAssistantOverlay } from '../components/VoiceAssistantOverlay';
import { WhatCanIDoModal } from '../components/WhatCanIDoModal';
import { AccessibilitySettingsModal } from '../components/AccessibilitySettingsModal';
import { EmergencySosModal } from '../components/EmergencySosModal';
import { SimplifiedTactileView } from '../components/SimplifiedTactileView';
import { ObjectFinderOverlay } from '../components/ObjectFinderOverlay';
import { OCRResultModal } from '../components/OCRResultModal';
import { IndoorNavModal } from '../components/IndoorNavModal';
import { KnownPersonModal } from '../components/KnownPersonModal';

const libraries: ("places")[] = ["places"];

export default function VisionScreen() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries
  });

  // Settings & System State
  const [settings, setSettings] = useState<AccessibilitySettings>(() => OfflineStorageService.loadSettings());
  const [isOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [lastSpokenText, setLastSpokenText] = useState<string>('');

  // Core Vision & AI State
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [detectedObstacles, setDetectedObstacles] = useState<DetectedObstacle[]>([]);

  // Map & Navigation State
  const [gpsLocation, setGpsLocation] = useState<google.maps.LatLngLiteral>({ lat: 37.4221, lng: -122.0841 });
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
  const [uiState, setUiState] = useState<'explore' | 'planning' | 'navigating'>('explore');
  const [travelMode, setTravelMode] = useState<'WALKING' | 'DRIVING' | 'TRANSIT'>('WALKING');
  const [routeIndex] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [routeCoordinates, setRouteCoordinates] = useState<{ lat: number; lng: number }[]>([]);
  const [activeDestination, setActiveDestination] = useState('');
  const [activeOrigin, setActiveOrigin] = useState('My Current Location');
  const [isCurrentRouteSaved, setIsCurrentRouteSaved] = useState(false);

  // Saved Routes
  const [savedRoutes, setSavedRoutes] = useState<SavedRouteItem[]>(() => OfflineStorageService.loadOfflineRoutes());
  const [savedRoutesModalOpen, setSavedRoutesModalOpen] = useState(false);

  // Voice Assistant State
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [assistantResponse, setAssistantResponse] = useState('');
  const recognitionRef = useRef<any>(null);

  // Object Finder State
  const [finderTarget, setFinderTarget] = useState<ObjectFinderTarget | null>(null);
  const [finderFound, setFinderFound] = useState(false);
  const [finderDist, setFinderDist] = useState<number | undefined>(undefined);
  const [finderDir, setFinderDir] = useState<SpatialSector | undefined>(undefined);

  // OCR State
  const [ocrModalOpen, setOcrModalOpen] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);

  // Modals & Overlays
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
  const [enrolledPeople, setEnrolledPeople] = useState<EnrolledPerson[]>([]);

  // Firebase Auth
  const [user, setUser] = useState<FirebaseUser | null>(null);

  // Input Refs
  const exploreSearchRef = useRef<HTMLInputElement>(null);

  // Timing Refs
  const lastSpokenObstacleTime = useRef<number>(0);
  const isNavigatingRef = useRef<boolean>(false);
  isNavigatingRef.current = uiState === 'navigating';

  // Apply Vibration Intensity on setting change
  useEffect(() => {
    VibrationService.setIntensity(settings.vibrationIntensity);
  }, [settings.vibrationIntensity]);

  // 1. Initialize AI Model, Firebase Auth Listener, and Saved Routes
  useEffect(() => {
    cocoSsd.load().then(loaded => {
      setModel(loaded);
    });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        KnownPersonService.getEnrolledPeople(currentUser.uid).then(setEnrolledPeople);
        loadUserSavedRoutes(currentUser.uid);
      }
    });

    // Initialize System Status Monitoring (Battery, GPS, Online)
    SystemStatusService.initialize((alertMsg) => {
      speak(alertMsg);
    }, settings.language);

    // Initialize Fall Detection Monitoring
    FallDetectionService.startMonitoring(() => {
      triggerPossibleFall();
    });

    return () => {
      unsubscribe();
      FallDetectionService.stopMonitoring();
    };
  }, []);

  const loadUserSavedRoutes = async (_userId: string) => {
    try {
      const snap = await getDocs(collection(db, 'savedRoutes'));
      const routesList: SavedRouteItem[] = [];
      snap.forEach(d => {
        const data = d.data();
        routesList.push({
          id: d.id,
          userId: data.userId || 'guest-user',
          startAddress: data.startAddress || 'Current Location',
          destAddress: data.destAddress || 'Destination',
          distance: data.distance || '',
          duration: data.duration || '',
          travelMode: data.travelMode || 'WALKING',
          steps: data.steps || [],
          timestamp: data.timestamp?.toMillis ? data.timestamp.toMillis() : Date.now()
        });
      });
      if (routesList.length > 0) {
        setSavedRoutes(routesList);
        OfflineStorageService.saveOfflineRoutes(routesList);
      }
    } catch (e) {
      console.warn("Could not load Firestore saved routes:", e);
    }
  };

  // 2. Geolocation Watcher
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const accuracy = position.coords.accuracy;
          
          setGpsLocation({ lat, lng });
          SystemStatusService.checkGpsAccuracy(accuracy);

          // Check off-route if navigating
          if (isNavigatingRef.current && routeCoordinates.length > 1) {
            const isOff = WalkingGuidanceService.checkOffRoute(lat, lng, routeCoordinates);
            if (isOff) {
              const t = translations[settings.language] || translations.en;
              speak(t.offRouteRecalculating);
              calculateRoute(activeDestination);
            }
          }
        },
        (error) => console.warn("Geolocation error:", error),
        { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [routeCoordinates, settings.language, activeDestination]);

  // 3. Real-Time Camera AI Obstacle Detection Loop
  useEffect(() => {
    let animationId: number;
    let isDetecting = false;

    const detectFrame = async () => {
      if (model && webcamRef.current?.video?.readyState === 4 && !isDetecting) {
        isDetecting = true;
        try {
          const video = webcamRef.current.video;
          const predictions = await model.detect(video);
          
          // Process spatial distance & direction
          const obstacles = ObstacleDetectionService.processDetections(
            predictions,
            video.videoWidth,
            video.videoHeight,
            settings.warningDistance
          );
          setDetectedObstacles(obstacles);

          // Render canvas overlays
          drawObstacleBoxes(obstacles, video.videoWidth, video.videoHeight);

          // Trigger continuous obstacle alerts
          evaluateObstacleAlerts(obstacles);

          // Evaluate Object Finder if active
          if (finderTarget && finderTarget.isActive) {
            const finderResult = ObjectFinderService.evaluateTarget(finderTarget, obstacles, settings.language);
            setFinderFound(finderResult.found);
            setFinderDist(finderResult.distanceMeters);
            setFinderDir(finderResult.direction);
            if (finderResult.found && finderResult.speechGuidance) {
              const now = Date.now();
              if (now - lastSpokenObstacleTime.current > 4000) {
                lastSpokenObstacleTime.current = now;
                speak(finderResult.speechGuidance);
                VibrationService.trigger('target_found');
              }
            }
          }

          // Check Proximity of Enrolled Caregiver / Loved One
          if (enrolledPeople.length > 0) {
            const knownMatch = KnownPersonService.checkKnownPersonInProximity(obstacles, enrolledPeople);
            if (knownMatch && knownMatch.detectedPerson) {
              const now = Date.now();
              if (now - lastSpokenObstacleTime.current > 10000) {
                lastSpokenObstacleTime.current = now;
                speak(`Your ${knownMatch.detectedPerson.relationship} ${knownMatch.detectedPerson.name} is detected nearby.`);
              }
            }
          }
        } catch (err) {
          console.warn("Detection frame error:", err);
        } finally {
          isDetecting = false;
        }
      }
      animationId = requestAnimationFrame(detectFrame);
    };

    if (model) {
      detectFrame();
    }
    return () => cancelAnimationFrame(animationId);
  }, [model, settings.warningDistance, settings.alertFrequency, settings.language, finderTarget, enrolledPeople]);

  // --- TTS & SPEECH SYNTHESIS ENGINE ---
  const speak = (text: string, onEnd?: () => void) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    setLastSpokenText(text);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.speechRate || 1.0;
    utterance.pitch = settings.pitch || 1.0;
    utterance.volume = settings.volume || 1.0;

    const langMap: Record<string, string> = {
      en: 'en-US',
      hi: 'hi-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      ml: 'ml-IN',
      kn: 'kn-IN'
    };
    utterance.lang = langMap[settings.language] || 'en-US';

    if (onEnd) utterance.onend = onEnd;
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  // --- OBSTACLE AUDIO ALERTS DEBOUNCER ---
  const evaluateObstacleAlerts = (obstacles: DetectedObstacle[]) => {
    if (obstacles.length === 0) return;
    const now = Date.now();

    const debounceInterval = settings.alertFrequency === 'high' ? 2000 : settings.alertFrequency === 'low' ? 7000 : 4000;
    if (now - lastSpokenObstacleTime.current < debounceInterval) return;

    const criticalObs = obstacles.find(o => o.urgency === 'critical') || obstacles.find(o => o.direction === 'ahead') || obstacles[0];
    if (criticalObs && criticalObs.distanceMeters <= settings.warningDistance) {
      lastSpokenObstacleTime.current = now;
      const alertStr = ObstacleDetectionService.generateSpokenAlert(criticalObs, settings.language);
      speak(alertStr);
      VibrationService.trigger('obstacle');
    }
  };

  // --- DRAW HIGH CONTRAST BOUNDING BOXES ON CANVAS ---
  const drawObstacleBoxes = (obstacles: DetectedObstacle[], width: number, height: number) => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);

    for (const obs of obstacles) {
      const [x, y, w, h] = obs.bbox;
      const isCritical = obs.urgency === 'critical';
      const color = isCritical ? '#FF0033' : obs.urgency === 'warning' ? '#FFCC00' : '#00FF66';

      ctx.strokeStyle = color;
      ctx.lineWidth = isCritical ? 5 : 3;
      ctx.strokeRect(x, y, w, h);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.fillRect(x, Math.max(0, y - 28), w > 140 ? w : 140, 28);

      ctx.fillStyle = color;
      ctx.font = 'bold 16px Arial';
      ctx.fillText(`${obs.friendlyName} • ${obs.distanceMeters}m (${obs.direction})`, x + 6, Math.max(18, y - 8));
    }
  };

  // --- VOICE ASSISTANT & COMMAND DISPATCHER ---
  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e){}
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    
    const langMap: Record<string, string> = {
      en: 'en-US', hi: 'hi-IN', ta: 'ta-IN', te: 'te-IN', ml: 'ml-IN', kn: 'kn-IN'
    };
    recognition.lang = langMap[settings.language] || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
      VibrationService.trigger('button_press');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setVoiceTranscript(transcript);
      setIsListening(false);
      handleVoiceCommand(transcript);
    };

    recognition.onerror = (e: any) => {
      console.warn("Speech recognition error:", e);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  const handleVoiceCommand = async (transcript: string) => {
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
        if (parsed.category) {
          speak(`Searching for nearby ${NearbyPlacesService.formatCategoryName(parsed.category as any)}.`);
          const places = await NearbyPlacesService.searchNearby(gpsLocation.lat, gpsLocation.lng, parsed.category as any);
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
        const desc = SceneDescriptionService.generateDescription(
          detectedObstacles,
          webcamRef.current?.video,
          settings.language
        );
        speak(desc.summary);
        setAssistantResponse(desc.summary);
        break;

      case 'READ_TEXT':
        triggerOcrReader();
        break;

      case 'RECOGNIZE_CURRENCY':
        if (webcamRef.current?.video) {
          speak("Analyzing currency note...");
          const curr = await CurrencyRecognitionService.recognize(webcamRef.current.video);
          if (curr) {
            const currSpeech = curr.isConfident 
              ? t.currencyDetected(curr.denomination, curr.confidence)
              : t.currencyUncertain(curr.denomination);
            speak(currSpeech);
            setAssistantResponse(currSpeech);
          } else {
            speak(t.noCurrencyFound);
            setAssistantResponse(t.noCurrencyFound);
          }
        }
        break;

      case 'RECOGNIZE_COLOR':
        if (webcamRef.current?.video) {
          const colorResult = ColorRecognitionService.recognizeCenterColor(webcamRef.current.video);
          if (colorResult) {
            const colSpeech = t.colorDetected(colorResult.name, colorResult.brightness);
            speak(colSpeech);
            setAssistantResponse(colSpeech);
          }
        }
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
        const crossingState = RoadCrossingService.evaluateCrossing(
          detectedObstacles,
          webcamRef.current?.video,
          settings.language
        );
        speak(`${crossingState.guidanceText} ${crossingState.safetyDisclaimer}`);
        setAssistantResponse(crossingState.guidanceText);
        break;

      case 'INDOOR_NAVIGATION':
        setIndoorModalOpen(true);
        speak("Opening indoor landmark navigation.");
        break;

      case 'PUBLIC_TRANSPORT':
        if (webcamRef.current?.video) {
          speak("Scanning transit signs and bus numbers...");
          const transit = await PublicTransportService.analyzeTransitFrame(webcamRef.current.video);
          if (transit) {
            const transitMsg = transit.type === 'bus' 
              ? t.busDetected(transit.numberOrCode)
              : t.platformDetected(transit.numberOrCode);
            speak(transitMsg);
            setAssistantResponse(transitMsg);
          } else {
            speak("No transit route or platform number recognized.");
          }
        }
        break;

      case 'REPEAT_INSTRUCTION':
        repeatLastInstruction();
        break;

      case 'CALL_CAREGIVER':
        const caregiver = enrolledPeople.find(p => p.relationship === 'Caregiver') || emergencyContacts[0];
        if (caregiver) {
          speak(`Contacting caregiver ${caregiver.name}.`);
          EmergencySosService.triggerSos(user?.uid || 'guest-user', user?.displayName || 'User', gpsLocation.lat, gpsLocation.lng, 'voice_command', emergencyContacts);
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
  const triggerOcrReader = async () => {
    if (!webcamRef.current?.video) return;
    setOcrModalOpen(true);
    setOcrLoading(true);
    speak("Scanning document with OCR...");
    
    try {
      const res = await OCRService.recognizeFromVideo(webcamRef.current.video);
      setOcrResult(res);
      setOcrLoading(false);
      if (res.cleanText) {
        speak(`Detected text: ${res.cleanText}`);
      } else {
        const t = translations[settings.language] || translations.en;
        speak(t.noTextFound);
      }
    } catch (e) {
      setOcrLoading(false);
      speak("OCR scan failed. Please retry.");
    }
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
    await EmergencySosService.triggerSos(
      user?.uid || 'guest-user',
      user?.displayName || 'User',
      gpsLocation.lat,
      gpsLocation.lng,
      type,
      emergencyContacts
    );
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
  const calculateRoute = async (targetDest?: string, explicitMode?: 'WALKING' | 'DRIVING' | 'TRANSIT') => {
    stopSpeaking();
    const dest = targetDest || exploreSearchRef.current?.value || activeDestination;
    if (!dest) return;

    setActiveDestination(dest);
    setIsCurrentRouteSaved(false);

    const mode = explicitMode || travelMode;
    const modeMap: Record<string, google.maps.TravelMode> = {
      WALKING: google.maps.TravelMode.WALKING,
      DRIVING: google.maps.TravelMode.DRIVING,
      TRANSIT: google.maps.TravelMode.TRANSIT
    };

    if (window.google && window.google.maps) {
      const service = new google.maps.DirectionsService();
      try {
        const result = await service.route({
          origin: gpsLocation,
          destination: dest,
          travelMode: modeMap[mode] || google.maps.TravelMode.WALKING,
          provideRouteAlternatives: false
        });

        setDirectionsResponse(result);
        setUiState('planning');
        setCurrentStepIndex(0);

        const leg = result.routes[0].legs[0];
        setActiveOrigin(leg.start_address || "My Current Location");

        const coords: { lat: number; lng: number }[] = [];
        const path = result.routes[0].overview_path;
        path.forEach(p => coords.push({ lat: p.lat(), lng: p.lng() }));
        setRouteCoordinates(coords);

        const distText = leg.distance?.text || "Unknown distance";
        const durText = leg.duration?.text || "Unknown time";
        speak(`Route calculated to ${dest}. Total distance ${distText}, estimated time ${durText} ${mode.toLowerCase()}. Turn-by-turn guidance is ready.`);
      } catch (e: any) {
        console.warn("Directions routing error:", e);
        speak(`Could not calculate ${mode.toLowerCase()} route to ${dest}. Please check the destination query.`);
      }
    }
  };

  const handleChangeTravelMode = (mode: 'WALKING' | 'DRIVING' | 'TRANSIT') => {
    setTravelMode(mode);
    if (activeDestination) {
      calculateRoute(activeDestination, mode);
    }
  };

  const startWalkingNavigation = () => {
    if (!directionsResponse) return;
    setUiState('navigating');
    setCurrentStepIndex(0);
    const t = translations[settings.language] || translations.en;
    speak(t.startingNavigation);
    focusOnStep(0);
  };

  const exitWalkingNavigation = () => {
    stopSpeaking();
    setUiState('planning');
    const t = translations[settings.language] || translations.en;
    speak(t.navigationStopped);
  };

  const focusOnStep = (index: number) => {
    if (!directionsResponse) return;
    const steps = directionsResponse.routes[routeIndex].legs[0].steps;
    if (index >= steps.length) {
      const t = translations[settings.language] || translations.en;
      speak(t.destinationReached);
      exitWalkingNavigation();
      return;
    }

    const step = steps[index];
    const smartInstruction = WalkingGuidanceService.generateSmartWalkingInstruction(
      {
        instructions: step.instructions,
        distanceMeters: step.distance?.value || 20,
        durationSeconds: step.duration?.value || 30,
        startLocation: { lat: step.start_location.lat(), lng: step.start_location.lng() },
        endLocation: { lat: step.end_location.lat(), lng: step.end_location.lng() }
      },
      detectedObstacles,
      settings.language
    );

    if (map) {
      map.panTo(step.start_location);
      map.setZoom(18);
    }

    speak(smartInstruction.instruction);
  };

  const nextStep = () => {
    if (!directionsResponse) return;
    const steps = directionsResponse.routes[routeIndex].legs[0].steps;
    if (currentStepIndex + 1 < steps.length) {
      setCurrentStepIndex(currentStepIndex + 1);
      focusOnStep(currentStepIndex + 1);
    } else {
      focusOnStep(steps.length);
    }
  };

  const prevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
      focusOnStep(currentStepIndex - 1);
    }
  };

  // --- SAVE ROUTE (DISTANCE, TIME & GUIDANCE GUIDE) ---
  const saveCurrentRoute = async () => {
    if (!directionsResponse) return;
    const leg = directionsResponse.routes[0].legs[0];
    
    const stepsFormatted = leg.steps.map(s => ({
      instruction: s.instructions.replace(/<[^>]*>?/gm, ''),
      distance: s.distance?.text || '',
      duration: s.duration?.text || ''
    }));

    const newRouteItem: SavedRouteItem = {
      id: `route-${Date.now()}`,
      userId: user?.uid || 'guest-user',
      startAddress: leg.start_address || activeOrigin,
      destAddress: leg.end_address || activeDestination,
      distance: leg.distance?.text || '',
      duration: leg.duration?.text || '',
      travelMode: travelMode,
      steps: stepsFormatted,
      timestamp: Date.now()
    };

    // Update local state and offline storage
    const updated = [newRouteItem, ...savedRoutes.filter(r => r.destAddress !== newRouteItem.destAddress)];
    setSavedRoutes(updated);
    OfflineStorageService.saveOfflineRoutes(updated);
    setIsCurrentRouteSaved(true);

    // Save to Firestore if online
    if (user) {
      try {
        await addDoc(collection(db, 'savedRoutes'), {
          ...newRouteItem,
          timestamp: Timestamp.now()
        });
      } catch (e: any) {
        console.warn("Firestore save route failed (offline):", e);
      }
    }

    speak(`Route to ${newRouteItem.destAddress} saved with distance ${newRouteItem.distance} and estimated time ${newRouteItem.duration}.`);
  };

  const handleDeleteSavedRoute = async (routeId: string) => {
    const updated = savedRoutes.filter(r => r.id !== routeId);
    setSavedRoutes(updated);
    OfflineStorageService.saveOfflineRoutes(updated);

    if (user) {
      try {
        await deleteDoc(doc(db, 'savedRoutes', routeId));
      } catch (e) {}
    }
  };

  const handleSelectSavedRoute = (route: SavedRouteItem) => {
    setTravelMode(route.travelMode);
    setActiveDestination(route.destAddress);
    calculateRoute(route.destAddress, route.travelMode);
  };

  const currentLeg = directionsResponse?.routes[0]?.legs[0];
  const formattedSteps = currentLeg?.steps.map(s => ({
    instruction: s.instructions.replace(/<[^>]*>?/gm, ''),
    distance: s.distance?.text || '',
    duration: s.duration?.text || ''
  })) || [];

  return (
    <div className={`visionguide-app ${settings.highContrast ? 'high-contrast-mode' : ''} ${settings.largeText ? 'large-text-mode' : ''}`}>
      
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
        onToggleVoiceAssistant={() => isListening ? setIsListening(false) : startListening()}
        onRepeatInstruction={repeatLastInstruction}
      />

      {/* 2. Simplified Tactile 4-Quadrant Mode (If enabled) */}
      {settings.simplifiedUi ? (
        <SimplifiedTactileView
          isListening={isListening}
          onTriggerVoice={startListening}
          onDescribeSurroundings={() => handleVoiceCommand("describe my surroundings")}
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
        <main className="main-viewport" role="main">
          
          {/* Left / Top Half: Interactive Google Map */}
          <section className="map-section" aria-label="Interactive Map Navigation View">
            {isLoaded ? (
              <GoogleMap
                center={gpsLocation}
                zoom={16}
                mapContainerStyle={{ width: '100%', height: '100%' }}
                options={{
                  mapTypeControl: false,
                  streetViewControl: false,
                  fullscreenControl: false,
                  zoomControl: false
                }}
                onLoad={mapInstance => setMap(mapInstance)}
              >
                <Marker position={gpsLocation} title="Your Location" />
                {directionsResponse && (
                  <DirectionsRenderer
                    directions={directionsResponse}
                    routeIndex={routeIndex}
                    options={{
                      polylineOptions: { strokeColor: '#1a73e8', strokeWeight: 6 }
                    }}
                  />
                )}
              </GoogleMap>
            ) : (
              <div className="map-loading">Loading Map Guidance...</div>
            )}

            {/* Explore State: Destination Search Bar */}
            {uiState === 'explore' && (
              <div className="explore-search-bar">
                <input
                  ref={exploreSearchRef}
                  type="text"
                  placeholder="Search destination or say 'Take me home'"
                  className="search-input"
                  aria-label="Search destination"
                  onKeyDown={(e) => e.key === 'Enter' && calculateRoute()}
                />
                <button className="search-action-btn" onClick={() => calculateRoute()} aria-label="Calculate walking route">
                  <Search size={22} />
                </button>
              </div>
            )}

            {/* Planning State: Rich Route Planning Card with Distance, Time, and Navigation Guide */}
            {uiState === 'planning' && directionsResponse && (
              <RoutePlanningCard
                originAddress={activeOrigin}
                destAddress={activeDestination || "Destination"}
                distanceText={currentLeg?.distance?.text || ""}
                durationText={currentLeg?.duration?.text || ""}
                travelMode={travelMode}
                steps={formattedSteps}
                isSaved={isCurrentRouteSaved}
                onSetTravelMode={handleChangeTravelMode}
                onStartNavigation={startWalkingNavigation}
                onSaveRoute={saveCurrentRoute}
                onClose={() => {
                  setUiState('explore');
                  setDirectionsResponse(null);
                }}
                onSpeak={speak}
              />
            )}

            {/* Active Navigation HUD: Real-Time Turn-by-Turn Guidance */}
            {uiState === 'navigating' && directionsResponse && (
              <div className="navigation-hud" role="region" aria-live="assertive" aria-label="Active Walking Guidance">
                <div className="hud-banner">
                  <Navigation size={28} color="white" />
                  <div>
                    <span className="step-progress-label">Step {currentStepIndex + 1} of {formattedSteps.length}</span>
                    <p className="hud-instruction">
                      {formattedSteps[currentStepIndex]?.instruction} ({formattedSteps[currentStepIndex]?.distance})
                    </p>
                  </div>
                </div>
                <div className="hud-bottom-bar">
                  <button className="exit-nav-btn" onClick={exitWalkingNavigation} aria-label="Exit Navigation">
                    <X size={24} />
                  </button>
                  <button 
                    className="step-nav-btn" 
                    onClick={prevStep} 
                    disabled={currentStepIndex === 0}
                    aria-label="Previous step"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <div className="hud-metrics">
                    <span className="hud-dist">{currentLeg?.distance?.text}</span>
                    <span className="hud-time">{currentLeg?.duration?.text}</span>
                  </div>
                  <button className="next-step-btn" onClick={nextStep} aria-label="Next Navigation Step">
                    <ArrowRight size={24} />
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Right / Bottom Half: Real-time Camera & AI Obstacle HUD */}
          <section className="camera-section" aria-label="Real-time AI Camera Obstacle Detection View">
            <div className="camera-wrapper">
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                videoConstraints={{ facingMode: "environment" }}
                className="live-webcam"
              />
              <canvas ref={canvasRef} className="ai-overlay-canvas" />

              {/* Obstacle Warning Banner */}
              {detectedObstacles.length > 0 && (
                <div className="live-obstacle-ticker" role="status" aria-live="polite">
                  <AlertTriangle size={18} color="#FFCC00" />
                  <span>
                    {detectedObstacles[0].friendlyName} (~{detectedObstacles[0].distanceMeters}m {detectedObstacles[0].direction})
                  </span>
                </div>
              )}
            </div>

            {/* Quick Action Floating Bar */}
            <div className="camera-action-dock" aria-label="Vision Quick Actions">
              <button
                className="dock-btn"
                onClick={() => handleVoiceCommand("describe my surroundings")}
                aria-label="Describe Surroundings"
                title="Describe Surroundings"
              >
                <Eye size={20} />
                <span>Scene</span>
              </button>

              <button
                className="dock-btn"
                onClick={triggerOcrReader}
                aria-label="Read Text with OCR"
                title="Read Text"
              >
                <FileText size={20} />
                <span>Read</span>
              </button>

              <button
                className="dock-btn"
                onClick={() => handleVoiceCommand("recognize currency")}
                aria-label="Recognize Indian Currency"
                title="Currency"
              >
                <DollarSign size={20} />
                <span>Currency</span>
              </button>

              <button
                className="dock-btn"
                onClick={() => handleVoiceCommand("what color is this")}
                aria-label="Recognize Color"
                title="Color"
              >
                <Palette size={20} />
                <span>Color</span>
              </button>

              <button
                className="dock-btn"
                onClick={() => handleVoiceCommand("road crossing")}
                aria-label="Road Crossing Assistance"
                title="Crossing"
              >
                <Crosshair size={20} />
                <span>Crossing</span>
              </button>

              <button
                className="dock-btn"
                onClick={() => setIndoorModalOpen(true)}
                aria-label="Indoor QR Navigation"
                title="Indoor QR"
              >
                <QrCode size={20} />
                <span>Indoor</span>
              </button>
            </div>
          </section>
        </main>
      )}

      {/* 4. Overlays & Modals */}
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
        gpsCoords={gpsLocation}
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
        userId={user?.uid || 'guest-user'}
        enrolledPeople={enrolledPeople}
        onRefresh={() => user && KnownPersonService.getEnrolledPeople(user.uid).then(setEnrolledPeople)}
        onClose={() => setKnownPersonModalOpen(false)}
        onSpeak={speak}
      />
    </div>
  );
}
