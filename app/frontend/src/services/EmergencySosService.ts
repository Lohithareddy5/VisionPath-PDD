import { Linking } from 'react-native';
import { collection, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import type { EmergencyAlert, EmergencyContact } from '../types/accessibility';
import { VibrationService } from './VibrationService';

export class EmergencySosService {
  private static isSirenActive: boolean = false;

  public static async triggerSos(
    userId: string,
    userName: string,
    lat: number,
    lng: number,
    triggerType: 'sos_button' | 'voice_command' | 'fall_detection' = 'sos_button',
    emergencyContacts: EmergencyContact[] = []
  ): Promise<EmergencyAlert> {
    const now = Date.now();
    const alertData: Omit<EmergencyAlert, 'id'> = {
      userId,
      userName: userName || 'VisionGuide User',
      location: {
        lat,
        lng,
        address: `https://maps.google.com/?q=${lat},${lng}`
      },
      timestamp: now,
      status: 'active',
      triggerType
    };

    // 1. Write to Firestore emergency_alerts collection
    try {
      await addDoc(collection(db, 'emergency_alerts'), alertData);
    } catch (e) {
      console.warn("Firestore alert save error:", e);
    }

    // 2. Trigger Haptic Vibration & Siren State
    this.startSiren();
    VibrationService.trigger('emergency');

    // 3. If primary contact exists, dispatch SMS
    if (emergencyContacts.length > 0) {
      const primary = emergencyContacts.find(c => c.isPrimary) || emergencyContacts[0];
      const smsBody = encodeURIComponent(`EMERGENCY SOS from VisionGuide AI! I need immediate help. My current location is: https://maps.google.com/?q=${lat},${lng}`);
      try {
        await Linking.openURL(`sms:${primary.phone}?body=${smsBody}`);
      } catch (err) {
        console.warn("Could not open SMS app:", err);
      }
    }

    return {
      id: `sos-${now}`,
      ...alertData
    };
  }

  public static startSiren() {
    this.isSirenActive = true;
    VibrationService.trigger('emergency');
  }

  public static stopSiren() {
    this.isSirenActive = false;
    VibrationService.stop();
  }

  public static async callCaregiver(phone: string) {
    try {
      await Linking.openURL(`tel:${phone}`);
    } catch (err) {
      console.warn("Could not make phone call:", err);
    }
  }
}
