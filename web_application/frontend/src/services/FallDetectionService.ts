import { VibrationService } from './VibrationService';

type FallCallback = () => void;

export class FallDetectionService {
  private static isListening: boolean = false;
  private static fallCallback: FallCallback | null = null;
  private static lastImpactTime: number = 0;
  private static inFreefall: boolean = false;

  public static startMonitoring(onPossibleFall: FallCallback) {
    if (this.isListening) return;
    this.fallCallback = onPossibleFall;

    if (typeof window !== 'undefined' && 'ondevicemotion' in window) {
      window.addEventListener('devicemotion', this.handleDeviceMotion, true);
      this.isListening = true;
    }
  }

  public static stopMonitoring() {
    if (this.isListening) {
      window.removeEventListener('devicemotion', this.handleDeviceMotion, true);
      this.isListening = false;
      this.fallCallback = null;
    }
  }

  // Allow manual simulation / testing of fall trigger
  public static triggerManualFallTest() {
    if (this.fallCallback) {
      VibrationService.trigger('emergency');
      this.fallCallback();
    }
  }

  private static handleDeviceMotion = (event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity || event.acceleration;
    if (!acc || acc.x === null || acc.y === null || acc.z === null) return;

    const x = acc.x || 0;
    const y = acc.y || 0;
    const z = acc.z || 0;
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    const now = Date.now();

    // 1. Detect free-fall dip (< 3.0 m/s^2)
    if (magnitude < 3.0) {
      this.inFreefall = true;
    }

    // 2. Detect high-G impact spike (> 26.0 m/s^2 ~ 2.7g)
    if (magnitude > 26.0 && (this.inFreefall || (now - this.lastImpactTime > 10000))) {
      this.lastImpactTime = now;
      this.inFreefall = false;

      // Trigger fall detection callback
      if (this.fallCallback) {
        VibrationService.trigger('emergency');
        this.fallCallback();
      }
    }
  };
}
