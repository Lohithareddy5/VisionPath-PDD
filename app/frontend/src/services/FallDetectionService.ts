import { VibrationService } from './VibrationService';

type FallCallback = () => void;

export class FallDetectionService {
  private static isListening: boolean = false;
  private static fallCallback: FallCallback | null = null;

  public static startMonitoring(onPossibleFall: FallCallback) {
    this.fallCallback = onPossibleFall;
    this.isListening = true;
  }

  public static stopMonitoring() {
    this.isListening = false;
    this.fallCallback = null;
  }

  public static triggerManualFallTest() {
    if (this.fallCallback) {
      VibrationService.trigger('emergency');
      this.fallCallback();
    }
  }
}
