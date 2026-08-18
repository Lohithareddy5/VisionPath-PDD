import type { VibrationPatternType } from '../types/accessibility';

const BASE_PATTERNS: Record<VibrationPatternType, number[]> = {
  straight: [100],
  left_turn: [150, 100, 150],
  right_turn: [150, 100, 150, 100, 150],
  obstacle: [200, 100, 200, 100],
  off_route: [500],
  emergency: [800, 200, 800, 200, 800],
  target_found: [250, 80, 250],
  button_press: [50],
  hazard_alert: [300, 100, 300, 100, 300],
  barcode_beep: [80, 40, 80]
};

export class VibrationService {
  private static intensityMultiplier: number = 1.0;
  private static isEnabled: boolean = true;

  public static setIntensity(intensity: 'high' | 'medium' | 'low' | 'off') {
    if (intensity === 'off') {
      this.isEnabled = false;
      this.intensityMultiplier = 0;
    } else if (intensity === 'low') {
      this.isEnabled = true;
      this.intensityMultiplier = 0.5;
    } else if (intensity === 'medium') {
      this.isEnabled = true;
      this.intensityMultiplier = 1.0;
    } else if (intensity === 'high') {
      this.isEnabled = true;
      this.intensityMultiplier = 1.5;
    }
  }

  public static trigger(patternType: VibrationPatternType) {
    if (!this.isEnabled || !('vibrate' in navigator)) return;

    const base = BASE_PATTERNS[patternType] || [100];
    const scaled = base.map((dur, idx) => {
      return idx % 2 === 0 ? Math.round(dur * this.intensityMultiplier) : dur;
    });

    try {
      navigator.vibrate(scaled);
    } catch (e) {
      console.warn("Vibration failed:", e);
    }
  }

  public static stop() {
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  }
}
