export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'ml' | 'kn';

export interface AccessibilitySettings {
  language: LanguageCode;
  speechRate: number; // 0.5 - 2.0
  pitch: number; // 0.5 - 1.5
  volume: number; // 0.0 - 1.0
  vibrationIntensity: 'high' | 'medium' | 'low' | 'off';
  warningDistance: number; // in meters (e.g., 2, 3, 5)
  alertFrequency: 'high' | 'balanced' | 'low'; // debounce interval (e.g. 2s, 4s, 8s)
  highContrast: boolean;
  largeText: boolean;
  simplifiedUi: boolean;
  handedness: 'left' | 'right';
  voiceWakeWordEnabled: boolean;
}

export type SpatialSector = 'left' | 'ahead' | 'right';
export type ClockDirection = '12 o\'clock' | '1 o\'clock' | '2 o\'clock' | '3 o\'clock' | '9 o\'clock' | '10 o\'clock' | '11 o\'clock';

export interface DetectedObstacle {
  id: string;
  className: string;
  friendlyName: string;
  score: number;
  bbox: [number, number, number, number]; // [x, y, width, height]
  distanceMeters: number;
  direction: SpatialSector;
  clockDirection?: ClockDirection;
  urgency: 'critical' | 'warning' | 'info';
  timestamp: number;
}

export interface SceneDescription {
  summary: string;
  obstacles: DetectedObstacle[];
  spatialLayout: {
    left: string[];
    ahead: string[];
    right: string[];
  };
  lightingCondition: 'dark' | 'normal' | 'bright';
  timestamp: number;
}

export interface OCRResult {
  rawText: string;
  cleanText: string;
  confidence: number;
  blocks: string[];
  detectedType?: 'sign' | 'document' | 'medicine' | 'bus' | 'menu' | 'generic';
}

export interface CurrencyResult {
  denomination: number;
  currencyName: string;
  confidence: number;
  isConfident: boolean;
  colorMatched: string;
  warning?: string;
}

export interface ColorResult {
  name: string;
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  brightness: 'very dark' | 'dark' | 'medium' | 'bright' | 'very bright';
}

export interface ObjectFinderTarget {
  targetClass: string;
  friendlyName: string;
  isActive: boolean;
  lastDetected?: {
    distanceMeters: number;
    direction: SpatialSector;
    bbox: [number, number, number, number];
    timestamp: number;
  };
}

export interface EnrolledPerson {
  id: string;
  name: string;
  relationship: 'Caregiver' | 'Family' | 'Friend' | 'Doctor' | 'Other';
  notes?: string;
  enrolledAt: number;
  consentGiven: boolean;
}

export interface RoadCrossingState {
  trafficSignal: 'red' | 'yellow' | 'green' | 'unknown';
  zebraCrossingDetected: boolean;
  approachingVehicles: {
    type: string;
    distanceMeters: number;
    direction: SpatialSector;
  }[];
  guidanceText: string;
  urgency: 'stop' | 'caution' | 'assist';
  safetyDisclaimer: string;
}

export interface IndoorLandmark {
  id: string;
  code: string;
  name: string;
  building: string;
  floor: string;
  category: 'entrance' | 'elevator' | 'stairs' | 'restroom' | 'room' | 'pharmacy' | 'exit' | 'gate' | 'platform';
  description: string;
  directionsToAdjacent?: {
    destination: string;
    instructions: string;
  }[];
}

export interface PublicTransportItem {
  type: 'bus' | 'train' | 'platform' | 'metro_gate';
  numberOrCode: string;
  destination?: string;
  confidence: number;
  rawText: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

export interface EmergencyAlert {
  id: string;
  userId: string;
  userName?: string;
  location: {
    lat: number;
    lng: number;
    accuracy?: number;
    address?: string;
  };
  batteryLevel?: number;
  timestamp: number;
  status: 'active' | 'resolved' | 'cancelled';
  triggerType: 'sos_button' | 'voice_command' | 'fall_detection';
}

export interface FallDetectionState {
  isArmed: boolean;
  isTriggered: boolean;
  countdownSeconds: number;
  lastImpactTime?: number;
}

export interface NearbyPlaceItem {
  id: string;
  name: string;
  category: 'hospital' | 'pharmacy' | 'atm' | 'police' | 'bus_station' | 'train_station' | 'restaurant' | 'restroom' | 'shop';
  lat: number;
  lng: number;
  distanceMeters: number;
  address: string;
  isOpen?: boolean;
}

export interface SavedRouteItem {
  id: string;
  userId: string;
  startAddress: string;
  destAddress: string;
  distance: string;
  duration: string;
  travelMode: 'WALKING' | 'DRIVING' | 'TRANSIT';
  steps: {
    instruction: string;
    distance: string;
    duration: string;
  }[];
  timestamp: number;
}

export type VibrationPatternType = 
  | 'straight' 
  | 'left_turn' 
  | 'right_turn' 
  | 'obstacle' 
  | 'off_route' 
  | 'emergency' 
  | 'target_found'
  | 'button_press'
  | 'hazard_alert'
  | 'barcode_beep';

export interface LightDetectionResult {
  luminance: number; // 0 to 100
  level: 'pitch_black' | 'very_dim' | 'moderate' | 'bright' | 'intense_glare';
  description: string;
  lightSourceDirection: SpatialSector | 'center';
  speechSummary: string;
}

export interface HazardDetectionResult {
  hazardDetected: boolean;
  hazardType: 'stairs_descending' | 'stairs_ascending' | 'curb_drop_off' | 'none';
  confidence: number;
  urgency: 'critical' | 'warning' | 'none';
  speechWarning: string;
}

export interface BarcodeResult {
  format: string;
  rawValue: string;
  productType?: 'medicine' | 'food_beverage' | 'web_link' | 'text';
  speechText: string;
  timestamp: number;
}

