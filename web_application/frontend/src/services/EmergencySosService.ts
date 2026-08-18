import { collection, addDoc } from 'firebase/firestore';
import { ref, set } from 'firebase/database';
import { db, rtdb } from './firebase';
import type { EmergencyAlert, EmergencyContact } from '../types/accessibility';
import { VibrationService } from './VibrationService';

export class EmergencySosService {
  private static sirenAudioCtx: AudioContext | null = null;
  private static sirenOscillator: OscillatorNode | null = null;
  private static sirenInterval: any = null;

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
      batteryLevel: await this.getBatteryLevel(),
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

    // 2. Write to Realtime Database for live caregiver tracking
    try {
      await set(ref(rtdb, `live_tracking/${userId}/emergency`), {
        ...alertData,
        updatedAt: now
      });
    } catch (e) {
      console.warn("RTDB alert save error:", e);
    }

    // 3. Trigger Siren and Vibration
    this.startSiren();
    VibrationService.trigger('emergency');

    // 4. If contacts exist, prepare SMS link
    if (emergencyContacts.length > 0) {
      const primary = emergencyContacts.find(c => c.isPrimary) || emergencyContacts[0];
      const smsBody = encodeURIComponent(`EMERGENCY SOS from VisionGuide AI! I need immediate help. My current location is: https://maps.google.com/?q=${lat},${lng}`);
      const isMobile = /Android|iPhone|iPad/i.test(navigator.userAgent);
      if (isMobile) {
        window.open(`sms:${primary.phone}?body=${smsBody}`, '_blank');
      }
    }

    return {
      id: `sos-${now}`,
      ...alertData
    };
  }

  public static async resolveSos(userId: string): Promise<void> {
    this.stopSiren();
    VibrationService.stop();

    try {
      await set(ref(rtdb, `live_tracking/${userId}/emergency`), {
        status: 'resolved',
        resolvedAt: Date.now()
      });
    } catch (e) {
      console.warn("RTDB resolve error:", e);
    }
  }

  public static startSiren() {
    try {
      if (this.sirenOscillator) return;
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      this.sirenAudioCtx = new AudioCtx();
      const osc = this.sirenAudioCtx.createOscillator();
      const gain = this.sirenAudioCtx.createGain();

      osc.type = 'sawtooth';
      gain.gain.setValueAtTime(0.3, this.sirenAudioCtx.currentTime);

      osc.connect(gain);
      gain.connect(this.sirenAudioCtx.destination);
      osc.start();
      this.sirenOscillator = osc;

      let high = false;
      this.sirenInterval = setInterval(() => {
        if (!this.sirenAudioCtx || !this.sirenOscillator) return;
        osc.frequency.setValueAtTime(high ? 960 : 700, this.sirenAudioCtx.currentTime);
        high = !high;
      }, 400);
    } catch (e) {
      console.warn("Siren synthesis failed:", e);
    }
  }

  public static stopSiren() {
    if (this.sirenInterval) {
      clearInterval(this.sirenInterval);
      this.sirenInterval = null;
    }
    if (this.sirenOscillator) {
      try { this.sirenOscillator.stop(); } catch (e) {}
      this.sirenOscillator = null;
    }
    if (this.sirenAudioCtx) {
      try { this.sirenAudioCtx.close(); } catch (e) {}
      this.sirenAudioCtx = null;
    }
  }

  private static async getBatteryLevel(): Promise<number | undefined> {
    try {
      if ('getBattery' in navigator) {
        const bat: any = await (navigator as any).getBattery();
        return Math.round(bat.level * 100);
      }
    } catch (e) {}
    return undefined;
  }
}
