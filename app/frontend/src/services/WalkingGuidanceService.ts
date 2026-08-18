import type { DetectedObstacle, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';
import { VibrationService } from './VibrationService';

export interface WalkingStep {
  instructions: string;
  distanceMeters: number;
  durationSeconds: number;
  startLocation: { latitude: number; longitude: number };
  endLocation: { latitude: number; longitude: number };
  maneuver?: 'turn-left' | 'turn-right' | 'straight' | 'arrive';
}

export class WalkingGuidanceService {
  private static lastOffRouteWarningTime: number = 0;

  public static generateSmartWalkingInstruction(
    currentStep: WalkingStep | null,
    obstacles: DetectedObstacle[],
    language: LanguageCode = 'en'
  ): { instruction: string; obstacleWarning?: string; shouldVibratePattern?: 'straight' | 'left_turn' | 'right_turn' | 'obstacle' } {
    const t = translations[language] || translations.en;

    if (!currentStep) {
      return { instruction: t.clearPathAhead };
    }

    let baseText = currentStep.instructions.replace(/<[^>]*>?/gm, '');
    let pattern: 'straight' | 'left_turn' | 'right_turn' | 'obstacle' = 'straight';

    if (baseText.toLowerCase().includes('left')) {
      pattern = 'left_turn';
    } else if (baseText.toLowerCase().includes('right')) {
      pattern = 'right_turn';
    }

    // Check if immediate critical/warning obstacle is in walking path
    const pathObstacle = obstacles.find(o => o.distanceMeters <= 2.5 && (o.direction === 'ahead' || o.urgency === 'critical'));

    if (pathObstacle) {
      const obstacleCaution = t.walkWithObstacleCaution(pathObstacle.direction, pathObstacle.friendlyName);
      VibrationService.trigger('obstacle');
      return {
        instruction: `${baseText}. ${obstacleCaution}`,
        obstacleWarning: obstacleCaution,
        shouldVibratePattern: 'obstacle'
      };
    }

    return {
      instruction: baseText,
      shouldVibratePattern: pattern
    };
  }

  public static checkOffRoute(
    userLat: number,
    userLng: number,
    routeCoordinates: { latitude: number; longitude: number }[],
    thresholdMeters: number = 25.0
  ): boolean {
    if (routeCoordinates.length < 2) return false;

    let minDistance = Infinity;
    for (let i = 0; i < routeCoordinates.length - 1; i++) {
      const p1 = routeCoordinates[i];
      const p2 = routeCoordinates[i + 1];
      const dist = this.distanceToSegmentMeters(userLat, userLng, p1.latitude, p1.longitude, p2.latitude, p2.longitude);
      if (dist < minDistance) {
        minDistance = dist;
      }
    }

    const isOff = minDistance > thresholdMeters;
    const now = Date.now();

    if (isOff && now - this.lastOffRouteWarningTime > 12000) {
      this.lastOffRouteWarningTime = now;
      VibrationService.trigger('off_route');
      return true;
    }

    return false;
  }

  private static distanceToSegmentMeters(
    px: number, py: number,
    x1: number, y1: number,
    x2: number, y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (dx === 0 && dy === 0) {
      return this.haversineMeters(px, py, x1, y1);
    }

    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)));
    const projX = x1 + t * dx;
    const projY = y1 + t * dy;
    return this.haversineMeters(px, py, projX, projY);
  }

  private static haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371e3;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const phi1 = toRad(lat1), phi2 = toRad(lat2);
    const dPhi = toRad(lat2 - lat1);
    const dLam = toRad(lon2 - lon1);

    const a = Math.sin(dPhi / 2) * Math.sin(dPhi / 2) +
              Math.cos(phi1) * Math.cos(phi2) *
              Math.sin(dLam / 2) * Math.sin(dLam / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
}
