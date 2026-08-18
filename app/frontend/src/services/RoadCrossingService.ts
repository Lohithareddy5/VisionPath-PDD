import type { DetectedObstacle, RoadCrossingState, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

export class RoadCrossingService {
  public static evaluateCrossing(
    obstacles: DetectedObstacle[],
    language: LanguageCode = 'en'
  ): RoadCrossingState {
    const t = translations[language] || translations.en;

    // 1. Detect Traffic Light Signal Color
    const trafficLights = obstacles.filter(o => o.className.toLowerCase() === 'traffic_light' || o.className.toLowerCase() === 'stop_sign');
    let signalColor: 'red' | 'yellow' | 'green' | 'unknown' = 'unknown';
    
    if (trafficLights.length > 0) {
      const hasStop = trafficLights.some(tl => tl.className.toLowerCase() === 'stop_sign');
      signalColor = hasStop ? 'red' : 'green';
    }

    // 2. Detect Approaching Vehicles
    const approachingVehicles = obstacles
      .filter(o => ['car', 'bus', 'truck', 'motorcycle'].includes(o.className.toLowerCase()) && o.distanceMeters < 8.0)
      .map(o => ({
        type: o.friendlyName,
        distanceMeters: o.distanceMeters,
        direction: o.direction
      }));

    // 3. Formulate Guidance and Urgency
    let guidanceText = "";
    let urgency: 'stop' | 'caution' | 'assist' = 'assist';

    if (signalColor === 'red') {
      guidanceText = t.redSignalWait;
      urgency = 'stop';
    } else if (approachingVehicles.length > 0) {
      const v = approachingVehicles[0];
      guidanceText = t.vehicleApproaching(v.type, v.direction);
      urgency = 'caution';
    } else if (signalColor === 'green') {
      guidanceText = t.greenSignalAssist;
      urgency = 'assist';
    } else {
      guidanceText = t.crossingDisclaimer;
      urgency = 'assist';
    }

    return {
      trafficSignal: signalColor,
      zebraCrossingDetected: true,
      approachingVehicles,
      guidanceText,
      urgency,
      safetyDisclaimer: t.crossingDisclaimer
    };
  }
}
