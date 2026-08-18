import type { AccessibilitySettings, EmergencyContact } from '../types/accessibility';

const SETTINGS_KEY = 'visionguide_settings';
const CONTACTS_KEY = 'visionguide_contacts';
const SAVED_ROUTES_KEY = 'visionguide_saved_routes';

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

export class OfflineStorageService {
  public static saveSettings(settings: AccessibilitySettings): void {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      console.warn("Could not save settings to offline storage:", e);
    }
  }

  public static loadSettings(): AccessibilitySettings {
    try {
      const stored = localStorage.getItem(SETTINGS_KEY);
      if (stored) {
        return { ...DEFAULT_ACCESSIBILITY_SETTINGS, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.warn("Could not load settings from offline storage:", e);
    }
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  }

  public static saveEmergencyContacts(contacts: EmergencyContact[]): void {
    try {
      localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
    } catch (e) {
      console.warn("Could not save emergency contacts:", e);
    }
  }

  public static loadEmergencyContacts(): EmergencyContact[] {
    try {
      const stored = localStorage.getItem(CONTACTS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {}
    return [
      { id: 'default-1', name: 'Primary Caregiver', phone: '911', relationship: 'Caregiver', isPrimary: true }
    ];
  }

  public static saveOfflineRoutes(routes: any[]): void {
    try {
      localStorage.setItem(SAVED_ROUTES_KEY, JSON.stringify(routes));
    } catch (e) {}
  }

  public static loadOfflineRoutes(): any[] {
    try {
      const stored = localStorage.getItem(SAVED_ROUTES_KEY);
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  }
}
