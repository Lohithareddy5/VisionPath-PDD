import type { DetectedObstacle, SceneDescription, LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

export class SceneDescriptionService {
  public static generateDescription(
    obstacles: DetectedObstacle[],
    videoElement?: HTMLVideoElement | null,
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

    // Estimate lighting
    let lighting: 'dark' | 'normal' | 'bright' = 'normal';
    if (videoElement && videoElement.videoWidth > 0) {
      lighting = this.sampleSceneBrightness(videoElement);
    }

    let summaryText = "";

    if (obstacles.length === 0) {
      summaryText = t.noObstaclesDetected + " ";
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

    // Add lighting context
    if (lighting === 'dark') {
      summaryText += ` ${t.lightingDark}`;
    } else if (lighting === 'bright') {
      summaryText += ` ${t.lightingBright}`;
    }

    return {
      summary: summaryText.trim(),
      obstacles,
      spatialLayout: {
        left: leftItems,
        ahead: aheadItems,
        right: rightItems
      },
      lightingCondition: lighting,
      timestamp: now
    };
  }

  private static sampleSceneBrightness(video: HTMLVideoElement): 'dark' | 'normal' | 'bright' {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return 'normal';
      
      ctx.drawImage(video, 0, 0, 64, 64);
      const imgData = ctx.getImageData(0, 0, 64, 64);
      let totalLuma = 0;
      const data = imgData.data;
      
      for (let i = 0; i < data.length; i += 4) {
        // Standard Rec. 709 luminance calculation
        const luma = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
        totalLuma += luma;
      }
      
      const avgLuma = totalLuma / (data.length / 4);
      if (avgLuma < 45) return 'dark';
      if (avgLuma > 205) return 'bright';
      return 'normal';
    } catch (e) {
      return 'normal';
    }
  }
}
