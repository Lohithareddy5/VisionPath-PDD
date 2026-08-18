import type { DetectedObstacle, RoadCrossingState, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

export class RoadCrossingService {
  public static evaluateCrossing(
    obstacles: DetectedObstacle[],
    videoElement?: HTMLVideoElement | null,
    language: LanguageCode = 'en'
  ): RoadCrossingState {
    const t = translations[language] || translations.en;

    // 1. Detect Traffic Light Signal Color
    const trafficLights = obstacles.filter(o => o.className.toLowerCase() === 'traffic_light' || o.className.toLowerCase() === 'stop_sign');
    let signalColor: 'red' | 'yellow' | 'green' | 'unknown' = 'unknown';

    if (trafficLights.length > 0 && videoElement && videoElement.videoWidth > 0) {
      signalColor = this.sampleTrafficLightColor(videoElement, trafficLights[0].bbox);
    }

    // 2. Detect Approaching Vehicles
    const approachingVehicles = obstacles
      .filter(o => ['car', 'bus', 'truck', 'motorcycle'].includes(o.className.toLowerCase()) && o.distanceMeters < 8.0)
      .map(o => ({
        type: o.friendlyName,
        distanceMeters: o.distanceMeters,
        direction: o.direction
      }));

    // 3. Detect Zebra Crossing (Stripe analysis in lower half)
    const zebraDetected = this.sampleZebraCrossing(videoElement);

    // 4. Formulate Guidance and Urgency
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
    } else if (zebraDetected) {
      guidanceText = t.zebraCrossingFound;
      urgency = 'assist';
    } else {
      guidanceText = t.crossingDisclaimer;
      urgency = 'assist';
    }

    return {
      trafficSignal: signalColor,
      zebraCrossingDetected: zebraDetected,
      approachingVehicles,
      guidanceText,
      urgency,
      safetyDisclaimer: t.crossingDisclaimer
    };
  }

  private static sampleTrafficLightColor(
    video: HTMLVideoElement,
    bbox: [number, number, number, number]
  ): 'red' | 'yellow' | 'green' | 'unknown' {
    try {
      const [x, y, w, h] = bbox;
      if (w < 10 || h < 10) return 'unknown';

      const canvas = document.createElement('canvas');
      canvas.width = Math.min(64, Math.round(w));
      canvas.height = Math.min(64, Math.round(h));
      const ctx = canvas.getContext('2d');
      if (!ctx) return 'unknown';

      ctx.drawImage(video, Math.max(0, x), Math.max(0, y), w, h, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

      let redVotes = 0, yellowVotes = 0, greenVotes = 0;

      for (let i = 0; i < data.length; i += 8) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 150 && g < 100 && b < 100) redVotes++;
        else if (r > 160 && g > 140 && b < 80) yellowVotes++;
        else if (g > 150 && r < 120) greenVotes++;
      }

      if (redVotes > yellowVotes && redVotes > greenVotes && redVotes > 10) return 'red';
      if (yellowVotes > redVotes && yellowVotes > greenVotes && yellowVotes > 10) return 'yellow';
      if (greenVotes > redVotes && greenVotes > yellowVotes && greenVotes > 10) return 'green';
      return 'unknown';
    } catch (e) {
      return 'unknown';
    }
  }

  private static sampleZebraCrossing(video?: HTMLVideoElement | null): boolean {
    if (!video || video.videoWidth === 0) return false;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 80;
      canvas.height = 40;
      const ctx = canvas.getContext('2d');
      if (!ctx) return false;

      // Sample bottom 30% of video (ground road area)
      const sy = Math.round(video.videoHeight * 0.7);
      const sh = Math.round(video.videoHeight * 0.3);
      ctx.drawImage(video, 0, sy, video.videoWidth, sh, 0, 0, 80, 40);

      const data = ctx.getImageData(0, 0, 80, 40).data;
      let stripeTransitions = 0;
      let lastIsBright = false;

      for (let x = 0; x < 80; x += 2) {
        let colLumaSum = 0;
        for (let y = 10; y < 30; y += 4) {
          const idx = (y * 80 + x) * 4;
          colLumaSum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
        }
        const avg = colLumaSum / 5;
        const isBright = avg > 160;
        if (x > 0 && isBright !== lastIsBright) {
          stripeTransitions++;
        }
        lastIsBright = isBright;
      }

      // Zebra crossing presents regular alternating stripe transitions
      return stripeTransitions >= 6;
    } catch (e) {
      return false;
    }
  }
}
