import type { DetectedObject } from '@tensorflow-models/coco-ssd';
import type { DetectedObstacle, SpatialSector, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

// Standard average heights (meters) for distance estimation calibration
const OBJECT_REFERENCE_HEIGHTS: Record<string, number> = {
  person: 1.7,
  bicycle: 1.0,
  car: 1.5,
  motorcycle: 1.1,
  bus: 3.2,
  truck: 3.0,
  traffic_light: 2.5,
  stop_sign: 1.8,
  dog: 0.6,
  cat: 0.3,
  horse: 1.6,
  cow: 1.5,
  chair: 0.85,
  couch: 0.85,
  bench: 0.8,
  potted_plant: 0.6,
  dining_table: 0.75,
  door: 2.0,
  stairs: 1.5,
  fire_hydrant: 0.7
};

export class ObstacleDetectionService {
  // Estimated focal factor calibrated for mobile camera sensors
  private static FOCAL_FACTOR = 420;

  public static processDetections(
    predictions: DetectedObject[],
    videoWidth: number = 300,
    _videoHeight: number = 400,
    warningDistanceThreshold: number = 3.0
  ): DetectedObstacle[] {
    const obstacles: DetectedObstacle[] = [];
    const now = Date.now();

    for (const p of predictions) {
      if (p.score < 0.45) continue;

      const [x, y, width, height] = p.bbox;
      const centerX = (x + width / 2) / Math.max(videoWidth, 1);

      // Approximate distance calculation using pinhole camera model estimation
      const refHeight = OBJECT_REFERENCE_HEIGHTS[p.class.toLowerCase()] || 1.2;
      let estimatedDistance = (refHeight * this.FOCAL_FACTOR) / Math.max(height, 20);
      
      // Clamp reasonable walking navigation distance bounds (0.4m to 15m)
      estimatedDistance = Math.max(0.4, Math.min(15.0, Number(estimatedDistance.toFixed(1))));

      // Determine horizontal direction sector
      let direction: SpatialSector = 'ahead';
      if (centerX < 0.35) {
        direction = 'left';
      } else if (centerX > 0.65) {
        direction = 'right';
      }

      // Determine urgency
      let urgency: 'critical' | 'warning' | 'info' = 'info';
      if (estimatedDistance <= 1.5) {
        urgency = 'critical';
      } else if (estimatedDistance <= warningDistanceThreshold) {
        urgency = 'warning';
      }

      obstacles.push({
        id: `${p.class}-${Math.round(x)}-${Math.round(y)}-${now}`,
        className: p.class,
        friendlyName: this.getFriendlyName(p.class),
        score: p.score,
        bbox: [x, y, width, height],
        distanceMeters: estimatedDistance,
        direction,
        urgency,
        timestamp: now
      });
    }

    // Sort by proximity
    return obstacles.sort((a, b) => a.distanceMeters - b.distanceMeters);
  }

  public static getFriendlyName(className: string): string {
    const map: Record<string, string> = {
      person: "Person",
      bicycle: "Bicycle",
      car: "Car",
      motorcycle: "Motorcycle",
      airplane: "Aircraft",
      bus: "Bus",
      train: "Train",
      truck: "Truck",
      boat: "Boat",
      traffic_light: "Traffic Light",
      fire_hydrant: "Fire Hydrant",
      stop_sign: "Stop Sign",
      parking_meter: "Parking Meter",
      bench: "Bench",
      bird: "Bird",
      cat: "Cat",
      dog: "Dog",
      horse: "Horse",
      sheep: "Sheep",
      cow: "Animal / Cow",
      backpack: "Backpack",
      umbrella: "Umbrella",
      handbag: "Bag",
      tie: "Tie",
      suitcase: "Suitcase",
      bottle: "Bottle",
      chair: "Chair",
      couch: "Couch / Sofa",
      potted_plant: "Plant",
      bed: "Bed",
      dining_table: "Table",
      cell_phone: "Phone",
      book: "Book",
      stairs: "Stairs",
      door: "Door"
    };
    return map[className.toLowerCase()] || className;
  }

  public static generateSpokenAlert(obstacle: DetectedObstacle, language: LanguageCode = 'en'): string {
    const t = translations[language] || translations.en;
    const dirStr = obstacle.direction;
    const name = obstacle.friendlyName;
    const dist = obstacle.distanceMeters;

    if (obstacle.className.toLowerCase() === 'person') {
      if (obstacle.direction === 'ahead') {
        return t.personAhead(dist);
      }
      return t.obstacleDirection("Person", dirStr, dist);
    }

    if (['car', 'bus', 'truck', 'motorcycle'].includes(obstacle.className.toLowerCase())) {
      return t.vehicleApproaching(name, dirStr);
    }

    if (obstacle.direction === 'ahead') {
      return t.obstacleAhead(name, dist);
    }

    return t.obstacleDirection(name, dirStr, dist);
  }
}
