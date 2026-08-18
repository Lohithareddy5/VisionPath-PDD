import type { DetectedObstacle, ObjectFinderTarget, SpatialSector, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

// Synonyms map to match spoken terms to COCO-SSD classes
const SYNONYMS_MAP: Record<string, string[]> = {
  bottle: ["water bottle", "bottle", "flask", "thermos"],
  backpack: ["backpack", "bag", "school bag", "knapsack"],
  handbag: ["handbag", "purse", "bag"],
  chair: ["chair", "seat", "stool", "armchair"],
  couch: ["couch", "sofa", "settee"],
  cell_phone: ["phone", "cell phone", "mobile", "smartphone", "iphone", "android"],
  book: ["book", "novel", "notebook", "diary"],
  cup: ["cup", "mug", "coffee mug", "glass"],
  laptop: ["laptop", "computer", "macbook"],
  person: ["person", "human", "caregiver", "friend"],
  umbrella: ["umbrella", "parasol"],
  cat: ["cat", "kitten", "kitty"],
  dog: ["dog", "puppy", "doggy"]
};

export class ObjectFinderService {
  public static mapQueryToClass(query: string): { targetClass: string; friendlyName: string } | null {
    const q = query.toLowerCase().trim();
    for (const [cls, synonyms] of Object.entries(SYNONYMS_MAP)) {
      for (const syn of synonyms) {
        if (q.includes(syn)) {
          return {
            targetClass: cls,
            friendlyName: syn.charAt(0).toUpperCase() + syn.slice(1)
          };
        }
      }
    }
    // Default fallback to query if simple noun
    return {
      targetClass: q.replace(/\s+/g, '_'),
      friendlyName: query
    };
  }

  public static evaluateTarget(
    target: ObjectFinderTarget,
    obstacles: DetectedObstacle[],
    language: LanguageCode = 'en'
  ): {
    found: boolean;
    speechGuidance?: string;
    distanceMeters?: number;
    direction?: SpatialSector;
    proximityScore?: number; // 0.0 - 1.0 (for variable beeping / vibration)
  } {
    const t = translations[language] || translations.en;
    const targetNorm = target.targetClass.toLowerCase();

    const matches = obstacles.filter(o => {
      const cls = o.className.toLowerCase();
      return cls === targetNorm || (SYNONYMS_MAP[cls] && SYNONYMS_MAP[cls].some(s => s.includes(targetNorm) || targetNorm.includes(s)));
    });

    if (matches.length === 0) {
      return { found: false };
    }

    // Pick closest match
    const closest = matches[0];
    const dist = closest.distanceMeters;
    const dir = closest.direction;

    // Proximity score: closer -> higher score (clamped 0 to 1)
    const proximityScore = Math.max(0, Math.min(1, (5.0 - dist) / 4.5));

    let speech = "";
    if (dir === 'ahead') {
      speech = t.targetDirectlyAhead(target.friendlyName, dist);
    } else {
      speech = t.targetFoundDirection(target.friendlyName, dir, dist);
    }

    return {
      found: true,
      speechGuidance: speech,
      distanceMeters: dist,
      direction: dir,
      proximityScore
    };
  }
}
