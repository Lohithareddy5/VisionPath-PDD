import type { DetectedObstacle, SceneDescription, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

export class SceneDescriptionService {
  public static generateDescription(
    obstacles: DetectedObstacle[],
    language: LanguageCode = 'en'
  ): SceneDescription {
    const t = translations[language] || translations.en;
    const now = Date.now();

    const leftItems: string[] = [];
    const aheadItems: string[] = [];
    const rightItems: string[] = [];

    for (const obs of obstacles) {
      const label = `${obs.friendlyName} (~${obs.distanceMeters.toFixed(1)}m)`;
      if (obs.direction === 'left') {
        leftItems.push(label);
      } else if (obs.direction === 'right') {
        rightItems.push(label);
      } else {
        aheadItems.push(label);
      }
    }

    let summaryText = "";

    if (obstacles.length === 0) {
      summaryText = t.noObstaclesDetected + " " + t.clearPathAhead;
    } else {
      const parts: string[] = [];
      if (aheadItems.length > 0) {
        parts.push(`Directly ahead: ${aheadItems.join(', ')}.`);
      } else {
        parts.push(t.clearPathAhead);
      }

      if (leftItems.length > 0) {
        parts.push(`On your left: ${leftItems.join(', ')}.`);
      }

      if (rightItems.length > 0) {
        parts.push(`On your right: ${rightItems.join(', ')}.`);
      }

      summaryText = parts.join(' ');
    }

    return {
      summary: summaryText.trim(),
      obstacles,
      spatialLayout: {
        left: leftItems,
        ahead: aheadItems,
        right: rightItems
      },
      lightingCondition: 'normal',
      timestamp: now
    };
  }
}
