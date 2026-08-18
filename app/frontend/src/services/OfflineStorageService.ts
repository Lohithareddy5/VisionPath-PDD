import type { AccessibilitySettings, EmergencyContact, SavedRouteItem, EnrolledPerson } from '../types/accessibility';

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  language: 'en',
  speechRate: 1.0,
  pitch: 1.0,
  volume: 1.0,
  vibrationIntensity: 'high',
  warningDistance: 3.0,
  alertFrequency: 'balanced',
  highContrast: false,
  largeText: false,
  simplifiedUi: false,
  handedness: 'right',
  voiceWakeWordEnabled: true
};

// In-memory cache for fast synchronous access
let cachedSettings: AccessibilitySettings = { ...DEFAULT_ACCESSIBILITY_SETTINGS };
let cachedContacts: EmergencyContact[] = [
  { id: 'default-1', name: 'Primary Caregiver', phone: '+1234567890', relationship: 'Caregiver', isPrimary: true }
];
let cachedRoutes: SavedRouteItem[] = [];
let cachedPeople: EnrolledPerson[] = [];

export class OfflineStorageService {
  public static saveSettings(settings: AccessibilitySettings): void {
    cachedSettings = { ...settings };
  }

  public static loadSettings(): AccessibilitySettings {
    return { ...cachedSettings };
  }

  public static saveEmergencyContacts(contacts: EmergencyContact[]): void {
    cachedContacts = [...contacts];
  }

  public static loadEmergencyContacts(): EmergencyContact[] {
    return [...cachedContacts];
  }

  public static saveOfflineRoutes(routes: SavedRouteItem[]): void {
    cachedRoutes = [...routes];
  }

  public static loadOfflineRoutes(): SavedRouteItem[] {
    return [...cachedRoutes];
  }

  public static saveEnrolledPeople(people: EnrolledPerson[]): void {
    cachedPeople = [...people];
  }

  public static loadEnrolledPeople(): EnrolledPerson[] {
    return [...cachedPeople];
  }
}
