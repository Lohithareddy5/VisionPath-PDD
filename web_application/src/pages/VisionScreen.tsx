import React, { useEffect, useRef, useState } from 'react';
import Webcam from 'react-webcam';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer, Autocomplete, TrafficLayer } from '@react-google-maps/api';
import { Mic, Search, Car, Train, Footprints, Navigation, MapPin, User, ChevronLeft, MoreVertical, Share2, Layers, Compass, PlusCircle, X, ArrowRight, ArrowRightCircle, Bookmark, Save } from 'lucide-react';

import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import { collection, addDoc, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const libraries: ("places")[] = ["places"];

export default function VisionScreen() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "",
    libraries
  });

  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  
  const [gpsLocation, setGpsLocation] = useState<google.maps.LatLngLiteral>({ lat: 37.4221, lng: -122.0841 });
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [directionsResponse, setDirectionsResponse] = useState<google.maps.DirectionsResult | null>(null);
  
  // UI State Machine
  const [uiState, setUiState] = useState<'explore' | 'planning' | 'navigating'>('explore');
  const [travelMode, setTravelMode] = useState<google.maps.TravelMode>('DRIVING' as google.maps.TravelMode);
  
  // Navigation State
  const [routeIndex, setRouteIndex] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Firebase Auth & Profile State
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [savedRoutes, setSavedRoutes] = useState<any[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLogin, setIsLogin] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const startRef = useRef<HTMLInputElement>(null);
  const destRef = useRef<HTMLInputElement>(null);
  const exploreSearchRef = useRef<HTMLInputElement>(null);

  const lastSpokenRef = useRef<number>(0);
  const isGuidingRef = useRef<boolean>(false);

  useEffect(() => {
    cocoSsd.load().then(setModel);
    
    // Listen for auth state changes
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchSavedRoutes(currentUser.uid);
      } else {
        setSavedRoutes([]);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setGpsLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
          if (map && uiState === 'explore') map.panTo({ lat: position.coords.latitude, lng: position.coords.longitude });
        },
        (error) => console.error(error),
        { enableHighAccuracy: true }
      );
      const watchId = navigator.geolocation.watchPosition(
        (position) => setGpsLocation({ lat: position.coords.latitude, lng: position.coords.longitude }),
        () => {},
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [map, uiState]);

  useEffect(() => {
    let animationId: number;
    const detect = async () => {
      if (model && webcamRef.current?.video?.readyState === 4) {
        const video = webcamRef.current.video;
        const predictions = await model.detect(video);
        drawPredictions(predictions);
        triggerVoiceAlerts(predictions);
      }
      animationId = requestAnimationFrame(detect);
    };
    if (model) detect();
    return () => cancelAnimationFrame(animationId);
  }, [model]);

  // --- FIREBASE FUNCTIONS ---
  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      setShowAuthModal(false);
      setEmail('');
      setPassword('');
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setShowProfileModal(false);
    } catch (error: any) {
      alert(error.message);
    }
  };

  const saveCurrentRoute = async () => {
    if (!user || !directionsResponse || !startRef.current || !destRef.current) {
      alert("Please log in to save a route.");
      return;
    }
    
    setIsSaving(true);
    try {
      const startAddress = startRef.current.value || "My Location";
      const destAddress = destRef.current.value;
      
      await addDoc(collection(db, 'savedRoutes'), {
        userId: user.uid,
        startAddress,
        destAddress,
        travelMode,
        timestamp: Timestamp.now()
      });
      
      alert("Route saved successfully!");
      fetchSavedRoutes(user.uid);
    } catch (error: any) {
      alert("Error saving route: " + error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const fetchSavedRoutes = async (userId: string) => {
    try {
      const q = query(collection(db, 'savedRoutes'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      const routes = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort by timestamp descending manually (since we didn't create a composite index)
      routes.sort((a: any, b: any) => b.timestamp?.seconds - a.timestamp?.seconds);
      setSavedRoutes(routes);
    } catch (error) {
      console.error("Error fetching routes", error);
    }
  };

  const loadSavedRoute = (startAddress: string, destAddress: string, mode: google.maps.TravelMode) => {
    setShowProfileModal(false);
    setUiState('planning');
    setTravelMode(mode);
    
    // Slight delay to allow UI to render inputs before setting values
    setTimeout(() => {
      if (startRef.current) startRef.current.value = startAddress;
      if (destRef.current) destRef.current.value = destAddress;
      calculateRoute();
    }, 100);
  };
  // -------------------------

  const triggerVoiceAlerts = (predictions: cocoSsd.DetectedObject[]) => {
    if (isGuidingRef.current) return;
    const now = Date.now();
    if (now - lastSpokenRef.current > 3000 && predictions.length > 0) {
      const highestConf = predictions.reduce((p, c) => p.score > c.score ? p : c);
      if (highestConf.score > 0.6) {
        speak(`${highestConf.class} ahead`);
        lastSpokenRef.current = now;
      }
    }
  };

  const speak = (text: string, onEnd?: () => void) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      if (onEnd) utterance.onend = onEnd;
      window.speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      isGuidingRef.current = false;
    }
  };

  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = () => {
    if (isListening) return; // Prevent multiple starts
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (destRef.current) {
        destRef.current.value = transcript;
        setTimeout(() => calculateRoute(), 500); // Automatically calculate route after speech
      }
    };
    recognition.onerror = (e: any) => {
      console.error(e);
      if (e.error !== 'aborted') {
        alert("Speech Recognition Error: " + e.error);
      }
      setIsListening(false);
    };
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  const [isExploreListening, setIsExploreListening] = useState(false);

  const startExploreListening = () => {
    if (isExploreListening) return; // Prevent multiple starts
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsExploreListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (exploreSearchRef.current) {
        exploreSearchRef.current.value = transcript;
        setTimeout(() => handleExploreSearch(), 500);
      }
    };
    recognition.onerror = (e: any) => {
      console.error(e);
      if (e.error !== 'aborted') {
        alert("Speech Recognition Error: " + e.error);
      }
      setIsExploreListening(false);
    };
    recognition.onend = () => setIsExploreListening(false);
    
    recognition.start();
  };

  const [isWakeWordActive, setIsWakeWordActive] = useState(false);
  const wakeWordRecognitionRef = useRef<any>(null);
  const intentionalStopRef = useRef(false);

  const toggleWakeWordListener = () => {
    if (isWakeWordActive) {
      intentionalStopRef.current = true;
      if (wakeWordRecognitionRef.current) wakeWordRecognitionRef.current.stop();
      setIsWakeWordActive(false);
    } else {
      intentionalStopRef.current = false;
      startWakeWordLoop();
    }
  };

  const startWakeWordLoop = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Speech Recognition for wake words.");
      return;
    }

    if (wakeWordRecognitionRef.current) {
      try { wakeWordRecognitionRef.current.stop(); } catch(e){}
    }

    const recognition = new SpeechRecognition();
    wakeWordRecognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsWakeWordActive(true);
    
    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript.toLowerCase();
        if (transcript.includes('hey maps')) {
          // Wake word detected!
          intentionalStopRef.current = true;
          recognition.stop();
          setIsWakeWordActive(false);
          
          speak("Where would you like to go?", () => {
            setUiState((current) => {
              setTimeout(() => {
                if (current === 'explore') startExploreListening();
                else startListening();
              }, 100);
              return current;
            });
          });
          break;
        }
      }
    };
    
    recognition.onerror = (e: any) => {
      if (e.error === 'not-allowed') {
        intentionalStopRef.current = true;
        setIsWakeWordActive(false);
      }
    };
    
    recognition.onend = () => {
      if (!intentionalStopRef.current) {
        try { wakeWordRecognitionRef.current.start(); } catch(e) {}
      } else {
        setIsWakeWordActive(false);
      }
    };
    
    try { recognition.start(); } catch(e){}
  };

  const quickSearch = (term: string) => {
    if (exploreSearchRef.current) {
      exploreSearchRef.current.value = term;
      handleExploreSearch();
    }
  };

  const centerOnUser = () => {
    if (map) {
      map.panTo(gpsLocation);
      map.setZoom(16);
    }
  };

  const handleExploreSearch = () => {
    const destValue = exploreSearchRef.current?.value;
    if (destValue) {
      setUiState('planning');
      setTimeout(() => {
        if (destRef.current) {
          destRef.current.value = destValue;
          calculateRoute();
        }
      }, 300); // Wait for planning UI to render
    }
  };

  const calculateRoute = async () => {
    stopSpeaking();
    if (!startRef.current || !destRef.current) return;
    
    let origin: string | google.maps.LatLngLiteral = startRef.current.value;
    if (!origin || origin.toLowerCase() === "your location" || origin.toLowerCase() === "my location" || origin.toLowerCase() === "current location") {
      origin = gpsLocation;
    }
    const destination = destRef.current.value;
    if (!destination) return;

    const directionsService = new google.maps.DirectionsService();
    try {
      const results = await directionsService.route({
        origin: origin,
        destination: destination,
        travelMode: travelMode,
        provideRouteAlternatives: true
      });
      setDirectionsResponse(results);
      setRouteIndex(0);
    } catch (e: any) {
      console.error(e);
      if (e.code === 'ZERO_RESULTS') {
        alert("No route found. Try switching to Driving or Transit.");
      }
    }
  };

  const startNavigation = () => {
    if (!directionsResponse) return;
    setUiState('navigating');
    setCurrentStepIndex(0);
    isGuidingRef.current = true;
    focusOnStep(0);
  };

  const exitNavigation = () => {
    stopSpeaking();
    setUiState('planning');
  };

  const focusOnStep = (index: number) => {
    if (!directionsResponse) return;
    const steps = directionsResponse.routes[routeIndex].legs[0].steps;
    if (index >= steps.length) {
      speak("You have arrived at your destination.");
      exitNavigation();
      return;
    }
    
    const step = steps[index];
    const instruction = step.instructions.replace(/<[^>]*>?/gm, '');
    
    if (map) {
      map.panTo(step.start_location);
      map.setZoom(18);
    }
    
    stopSpeaking();
    isGuidingRef.current = true;
    speak(instruction);
  };

  const nextStep = () => {
    if (!directionsResponse) return;
    const steps = directionsResponse.routes[routeIndex].legs[0].steps;
    if (currentStepIndex + 1 < steps.length) {
      setCurrentStepIndex(currentStepIndex + 1);
      focusOnStep(currentStepIndex + 1);
    } else {
      focusOnStep(steps.length); // Trigger arrival
    }
  };

  const drawPredictions = (predictions: cocoSsd.DetectedObject[]) => {
    if (canvasRef.current && webcamRef.current?.video) {
      const video = webcamRef.current.video;
      const ctx = canvasRef.current.getContext('2d');
      if (!ctx) return;
      canvasRef.current.width = video.videoWidth;
      canvasRef.current.height = video.videoHeight;
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      predictions.forEach(p => {
        ctx.strokeStyle = '#00FF00'; ctx.lineWidth = 4;
        ctx.strokeRect(p.bbox[0], p.bbox[1], p.bbox[2], p.bbox[3]);
        ctx.fillStyle = '#00FF00'; ctx.font = '18px Arial';
        ctx.fillText(`${p.class} - ${Math.round(p.score * 100)}%`, p.bbox[0], p.bbox[1] > 20 ? p.bbox[1] - 10 : 20);
      });
    }
  };

  if (!isLoaded) return <div style={{background: '#f8f9fa', color: '#202124', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Loading Google Maps...</div>;

  return (
    <div style={{ display: 'flex', flexDirection: 'row', height: '100vh', width: '100vw', fontFamily: 'Arial, sans-serif' }}>
      
      {/* Left Half: Google Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <GoogleMap
          center={gpsLocation}
          zoom={15}
          mapContainerStyle={{ width: '100%', height: '100%' }}
          options={{ 
            mapTypeControl: false, 
            streetViewControl: false, 
            fullscreenControl: false,
            zoomControl: false 
          }}
          onLoad={map => setMap(map)}
        >
          {(!directionsResponse || uiState === 'explore') && <Marker position={gpsLocation} />}
          <TrafficLayer />
          
          {directionsResponse && (uiState === 'planning' || uiState === 'navigating') && (
            <DirectionsRenderer 
              directions={directionsResponse}
              routeIndex={routeIndex}
              options={{
                polylineOptions: { strokeColor: '#1a73e8', strokeWeight: 6 },
                suppressMarkers: uiState === 'navigating', // Hide default markers while navigating
              }}
            />
          )}

          {/* Marker for current step during navigation */}
          {uiState === 'navigating' && directionsResponse && (
             <Marker 
                position={directionsResponse.routes[routeIndex].legs[0].steps[currentStepIndex].start_location} 
                icon={{
                  path: google.maps.SymbolPath.CIRCLE,
                  scale: 8,
                  fillColor: "#4285F4",
                  fillOpacity: 1,
                  strokeColor: "white",
                  strokeWeight: 3
                }}
             />
          )}
        </GoogleMap>

        {/* ----------------------------------------------------------------- */}
        {/* EXPLORE STATE OVERLAYS */}
        {/* ----------------------------------------------------------------- */}
        {uiState === 'explore' && (
          <>
            {/* Top Search Bar */}
            <div style={{ position: 'absolute', top: '15px', left: '15px', right: '15px', background: 'white', borderRadius: '30px', boxShadow: '0 2px 6px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', padding: '10px 15px', zIndex: 10 }}>
              <div style={{ marginRight: '10px', display: 'flex', alignItems: 'center' }}>
                <MapPin size={24} color="#1a73e8" />
              </div>
              <Autocomplete onPlaceChanged={handleExploreSearch}>
                <input 
                  type="text" 
                  ref={exploreSearchRef}
                  placeholder="Search here" 
                  style={{ flex: 1, border: 'none', outline: 'none', fontSize: '16px', background: 'transparent' }}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleExploreSearch(); }}
                />
              </Autocomplete>
              <button 
                onClick={startExploreListening} 
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', marginLeft: '10px' }}
              >
                <Mic size={20} color={isExploreListening ? "#ea4335" : "#5f6368"} />
              </button>
              
              {/* Profile Icon / Auth Trigger */}
              <div 
                onClick={() => user ? setShowProfileModal(true) : setShowAuthModal(true)}
                style={{ width: '30px', height: '30px', borderRadius: '15px', background: user ? '#00796B' : '#ea4335', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginLeft: '15px', cursor: 'pointer' }}
              >
                {user ? user.email?.charAt(0).toUpperCase() : <User size={16} />}
              </div>
            </div>

            {/* Quick Filters */}
            <div style={{ position: 'absolute', top: '75px', left: '15px', display: 'flex', gap: '8px', zIndex: 10, overflowX: 'auto' }}>
              <button onClick={() => quickSearch('Home')} style={{ background: 'white', border: '1px solid #dadce0', borderRadius: '16px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                Home
              </button>
              <button onClick={() => quickSearch('Restaurants near me')} style={{ background: 'white', border: '1px solid #dadce0', borderRadius: '16px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>Restaurants</button>
              <button onClick={() => quickSearch('Hotels near me')} style={{ background: 'white', border: '1px solid #dadce0', borderRadius: '16px', padding: '6px 12px', fontSize: '13px', cursor: 'pointer', boxShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>Hotels</button>
            </div>

            {/* Layer Icon */}
            <div style={{ position: 'absolute', top: '75px', right: '15px', background: '#dcedc8', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.2)', zIndex: 10 }}>
              <Layers size={20} color="#33691E" />
            </div>

            {/* Bottom FABs */}
            <div style={{ position: 'absolute', bottom: '70px', right: '15px', display: 'flex', flexDirection: 'column', gap: '10px', zIndex: 10 }}>
              <button onClick={centerOnUser} style={{ width: '50px', height: '50px', borderRadius: '25px', background: 'white', border: 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Compass size={24} color="#5f6368" />
              </button>
              <button onClick={() => setUiState('planning')} style={{ width: '56px', height: '56px', borderRadius: '20px', background: '#00838F', border: 'none', boxShadow: '0 2px 6px rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <Navigation size={26} color="white" fill="white" />
              </button>
            </div>

            {/* Bottom Tab Bar */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'white', display: 'flex', justifyContent: 'space-around', alignItems: 'center', height: '60px', borderTop: '1px solid #dadce0', zIndex: 10 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#1a73e8', flex: 1, cursor: 'pointer' }}>
                <MapPin size={24} fill="#e8f0fe" />
                <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Explore</span>
              </div>
              <div 
                onClick={() => user ? setShowProfileModal(true) : setShowAuthModal(true)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#5f6368', flex: 1, cursor: 'pointer' }}
              >
                <Bookmark size={24} />
                <span style={{ fontSize: '11px' }}>You</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#5f6368', flex: 1, cursor: 'pointer' }}>
                <PlusCircle size={24} />
                <span style={{ fontSize: '11px' }}>Contribute</span>
              </div>
            </div>
          </>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* PLANNING STATE OVERLAYS */}
        {/* ----------------------------------------------------------------- */}
        {uiState === 'planning' && (
          <>
            {/* Top Input Card */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: 'white', padding: '15px', paddingBottom: '5px', boxShadow: '0 2px 6px rgba(0,0,0,0.2)', zIndex: 10, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                <button onClick={() => setUiState('explore')} style={{ background: 'transparent', border: 'none', marginRight: '15px', cursor: 'pointer' }}>
                  <ChevronLeft size={24} color="#5f6368" />
                </button>
                <div style={{ display: 'flex', flex: 1, justifyContent: 'space-around' }}>
                  <button onClick={() => setTravelMode('DRIVING' as google.maps.TravelMode)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: travelMode === 'DRIVING' ? '#1a73e8' : '#5f6368', opacity: travelMode === 'DRIVING' ? 1 : 0.6, borderBottom: travelMode === 'DRIVING' ? '2px solid #1a73e8' : 'none', paddingBottom: '5px' }}>
                    <Car size={24} />
                  </button>
                  <button onClick={() => setTravelMode('TRANSIT' as google.maps.TravelMode)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: travelMode === 'TRANSIT' ? '#1a73e8' : '#5f6368', opacity: travelMode === 'TRANSIT' ? 1 : 0.6, borderBottom: travelMode === 'TRANSIT' ? '2px solid #1a73e8' : 'none', paddingBottom: '5px' }}>
                    <Train size={24} />
                  </button>
                  <button onClick={() => setTravelMode('WALKING' as google.maps.TravelMode)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: travelMode === 'WALKING' ? '#1a73e8' : '#5f6368', opacity: travelMode === 'WALKING' ? 1 : 0.6, borderBottom: travelMode === 'WALKING' ? '2px solid #1a73e8' : 'none', paddingBottom: '5px' }}>
                    <Footprints size={24} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '4px', border: '2px solid #1a73e8' }}></div>
                  <div style={{ width: '2px', height: '15px', background: '#dadce0' }}></div>
                  <div style={{ width: '8px', height: '8px', borderRadius: '4px', background: '#ea4335' }}></div>
                </div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Autocomplete>
                    <input 
                      type="text" 
                      placeholder="Your location" 
                      ref={startRef} 
                      defaultValue="Your location"
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #dadce0', fontSize: '14px', boxSizing: 'border-box' }}
                    />
                  </Autocomplete>
                  <div style={{ position: 'relative' }}>
                    <Autocomplete>
                      <input 
                        type="text" 
                        placeholder="Choose destination" 
                        ref={destRef}
                        onKeyDown={(e) => { if (e.key === 'Enter') calculateRoute(); }}
                        style={{ width: '100%', padding: '10px', paddingRight: '40px', borderRadius: '8px', border: '1px solid #dadce0', fontSize: '14px', boxSizing: 'border-box' }}
                      />
                    </Autocomplete>
                    <button 
                      onClick={startListening} 
                      style={{ position: 'absolute', right: '5px', top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer' }}
                    >
                      <Mic size={20} color={isListening ? "#ea4335" : "#5f6368"} />
                    </button>
                  </div>
                </div>
                <button onClick={calculateRoute} style={{ background: '#f1f3f4', border: 'none', padding: '10px', borderRadius: '8px', cursor: 'pointer' }}>
                  <Search size={20} color="#5f6368" />
                </button>
              </div>
            </div>

            {/* Bottom Panel (Drive/Start) */}
            {directionsResponse && (
              <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'white', borderTopLeftRadius: '20px', borderTopRightRadius: '20px', padding: '20px', boxShadow: '0 -2px 10px rgba(0,0,0,0.1)', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                      <h2 style={{ margin: 0, fontSize: '24px', color: '#188038' }}>{directionsResponse.routes[routeIndex].legs[0].duration?.text}</h2>
                      <span style={{ color: '#5f6368' }}>({directionsResponse.routes[routeIndex].legs[0].distance?.text})</span>
                    </div>
                    <p style={{ margin: '5px 0 0 0', color: '#70757a', fontSize: '14px' }}>Fastest route, usual traffic</p>
                  </div>
                  <div style={{ display: 'flex', gap: '15px' }}>
                    <Share2 size={24} color="#1a73e8" />
                    <MoreVertical size={24} color="#5f6368" />
                  </div>
                </div>
                
                <div style={{ display: 'flex', gap: '10px', overflowX: 'auto' }}>
                  <button onClick={startNavigation} style={{ flexShrink: 0, background: '#00838F', color: 'white', border: 'none', padding: '12px 24px', borderRadius: '24px', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                    <Navigation size={18} fill="white" /> Start
                  </button>
                  <button onClick={saveCurrentRoute} disabled={isSaving} style={{ flexShrink: 0, background: '#e8f0fe', color: '#1a73e8', border: 'none', padding: '12px 20px', borderRadius: '24px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Save size={18} /> {isSaving ? "Saving..." : "Save Route"}
                  </button>
                  <button style={{ flexShrink: 0, background: '#e8f0fe', color: '#1a73e8', border: 'none', padding: '12px 20px', borderRadius: '24px', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}>
                    Add stops
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* ----------------------------------------------------------------- */}
        {/* NAVIGATING STATE OVERLAYS */}
        {/* ----------------------------------------------------------------- */}
        {uiState === 'navigating' && directionsResponse && (
          <>
            {/* Top Green Instruction Banner */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, background: '#0F9D58', padding: '20px', paddingTop: '30px', boxShadow: '0 2px 10px rgba(0,0,0,0.3)', zIndex: 10, display: 'flex', alignItems: 'center', gap: '15px', color: 'white' }}>
              <ArrowRightCircle size={40} color="white" />
              <div style={{ flex: 1 }}>
                <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', lineHeight: '1.2' }}>
                  {directionsResponse.routes[routeIndex].legs[0].steps[currentStepIndex].instructions.replace(/<[^>]*>?/gm, '')}
                </h1>
                <p style={{ margin: '5px 0 0 0', fontSize: '16px', opacity: 0.9 }}>
                  {directionsResponse.routes[routeIndex].legs[0].steps[currentStepIndex].distance?.text}
                </p>
              </div>
            </div>

            {/* Bottom Nav Panel */}
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'white', borderTopLeftRadius: '20px', borderTopRightRadius: '20px', padding: '15px 20px', boxShadow: '0 -2px 10px rgba(0,0,0,0.1)', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button onClick={exitNavigation} style={{ background: '#fce8e6', border: 'none', width: '50px', height: '50px', borderRadius: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={28} color="#d93025" />
              </button>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '22px', fontWeight: 'bold', color: '#188038' }}>
                  {directionsResponse.routes[routeIndex].legs[0].duration?.text}
                </div>
                <div style={{ color: '#5f6368', fontSize: '14px' }}>
                  {directionsResponse.routes[routeIndex].legs[0].distance?.text} • {directionsResponse.routes[routeIndex].legs[0].duration?.text}
                </div>
              </div>

              <button onClick={nextStep} style={{ background: '#e8f0fe', border: 'none', width: '50px', height: '50px', borderRadius: '25px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <ArrowRight size={24} color="#1a73e8" />
              </button>
            </div>
          </>
        )}
        
        {/* ----------------------------------------------------------------- */}
        {/* FIREBASE MODALS */}
        {/* ----------------------------------------------------------------- */}
        
        {/* Auth Modal */}
        {showAuthModal && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: 'white', width: '100%', maxWidth: '400px', borderRadius: '12px', padding: '24px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', position: 'relative' }}>
              <button onClick={() => setShowAuthModal(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={24} color="#5f6368" /></button>
              <h2 style={{ margin: '0 0 20px 0', fontSize: '24px', color: '#202124' }}>{isLogin ? 'Sign In' : 'Create Account'}</h2>
              
              <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <input 
                  type="email" placeholder="Email address" required
                  value={email} onChange={e => setEmail(e.target.value)}
                  style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dadce0', fontSize: '16px' }}
                />
                <input 
                  type="password" placeholder="Password" required
                  value={password} onChange={e => setPassword(e.target.value)}
                  style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dadce0', fontSize: '16px' }}
                />
                <button type="submit" style={{ background: '#1a73e8', color: 'white', border: 'none', padding: '12px', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
                  {isLogin ? 'Log In' : 'Sign Up'}
                </button>
              </form>
              
              <p style={{ textAlign: 'center', marginTop: '20px', color: '#5f6368', fontSize: '14px' }}>
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button onClick={() => setIsLogin(!isLogin)} style={{ background: 'transparent', border: 'none', color: '#1a73e8', fontWeight: 'bold', cursor: 'pointer', padding: 0 }}>
                  {isLogin ? 'Sign Up' : 'Log In'}
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Profile / Saved Routes Modal */}
        {showProfileModal && user && (
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'flex-end' }}>
            <div style={{ background: 'white', width: '100%', height: '80%', borderTopLeftRadius: '24px', borderTopRightRadius: '24px', padding: '24px', boxShadow: '0 -4px 20px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
              <div style={{ width: '40px', height: '4px', background: '#dadce0', borderRadius: '2px', alignSelf: 'center', marginBottom: '20px' }}></div>
              <button onClick={() => setShowProfileModal(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', cursor: 'pointer' }}><X size={24} color="#5f6368" /></button>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '25px', background: '#00796B', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', fontWeight: 'bold' }}>
                  {user.email?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 style={{ margin: 0, fontSize: '20px', color: '#202124' }}>Your Profile</h2>
                  <p style={{ margin: 0, color: '#5f6368', fontSize: '14px' }}>{user.email}</p>
                </div>
              </div>

              <h3 style={{ margin: '0 0 15px 0', fontSize: '16px', color: '#202124' }}>Saved Routes</h3>
              
              <div style={{ flex: 1, overflowY: 'auto' }}>
                {savedRoutes.length === 0 ? (
                  <div style={{ textAlign: 'center', color: '#70757a', marginTop: '40px' }}>
                    <Bookmark size={48} color="#dadce0" style={{ marginBottom: '10px' }} />
                    <p>You haven't saved any routes yet.</p>
                  </div>
                ) : (
                  savedRoutes.map((route, i) => (
                    <div 
                      key={i} 
                      onClick={() => loadSavedRoute(route.startAddress, route.destAddress, route.travelMode)}
                      style={{ padding: '15px', border: '1px solid #dadce0', borderRadius: '8px', marginBottom: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '15px' }}
                    >
                      <div style={{ background: '#e8f0fe', padding: '10px', borderRadius: '50%' }}>
                        <Navigation size={20} color="#1a73e8" />
                      </div>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#202124', marginBottom: '4px' }}>{route.destAddress}</div>
                        <div style={{ color: '#5f6368', fontSize: '12px' }}>From: {route.startAddress}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
              
              <button onClick={handleLogout} style={{ marginTop: '15px', background: 'transparent', color: '#d93025', border: '1px solid #d93025', padding: '12px', borderRadius: '6px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer' }}>
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Half: Camera & AI */}
      <div style={{ flex: 1, position: 'relative', background: '#000' }}>
        <Webcam ref={webcamRef} muted={true} videoConstraints={{ facingMode: "environment" }} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        <canvas ref={canvasRef} style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", objectFit: "cover", zIndex: 10 }} />
        {!model && <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', color: 'white', zIndex: 20 }}><h2>Loading AI Model...</h2></div>}
        {/* ----------------------------------------------------------------- */}
        {/* WAKE WORD FLOATING BUTTON */}
        {/* ----------------------------------------------------------------- */}
        <button
          onClick={toggleWakeWordListener}
          style={{
            position: 'absolute',
            bottom: '30px',
            right: '20px',
            width: '60px',
            height: '60px',
            borderRadius: '30px',
            background: isWakeWordActive ? '#ea4335' : '#4285F4',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: 'none',
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            cursor: 'pointer',
            zIndex: 100,
            transition: 'all 0.3s ease'
          }}
        >
          {isWakeWordActive ? <Mic size={28} className="animate-pulse" /> : <Mic size={28} />}
        </button>

      </div>
    </div>
  );
}
