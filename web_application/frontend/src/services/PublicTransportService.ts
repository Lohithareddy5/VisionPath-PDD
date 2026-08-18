import type { PublicTransportItem } from '../types/accessibility';
import { OCRService } from './OCRService';

export class PublicTransportService {
  public static async analyzeTransitFrame(videoElement: HTMLVideoElement): Promise<PublicTransportItem | null> {
    if (!videoElement || videoElement.videoWidth === 0) return null;

    try {
      const ocrResult = await OCRService.recognizeFromVideo(videoElement);
      const text = ocrResult.rawText.toUpperCase();

      // 1. Bus Route Match (e.g., "335E", "BUS 500D", "ROUTE 201", "G-4", "V-335E")
      const busRegex = /(?:BUS|ROUTE)?\s*([0-9]{1,4}[A-Z]?(?:-[A-Z0-9]+)?|[A-Z]-[0-9]{1,3})/i;
      const busMatch = text.match(busRegex);
      if (busMatch && busMatch[1] && busMatch[1].length >= 2) {
        return {
          type: 'bus',
          numberOrCode: busMatch[1],
          rawText: ocrResult.cleanText,
          confidence: ocrResult.confidence
        };
      }

      // 2. Platform Number Match (e.g., "PLATFORM 3", "PF 4", "PLATFORM NO 2")
      const platRegex = /(?:PLATFORM|PF)\s*(?:NO\.?|NUMBER)?\s*([0-9]{1,2}[A-Z]?)/i;
      const platMatch = text.match(platRegex);
      if (platMatch && platMatch[1]) {
        return {
          type: 'platform',
          numberOrCode: platMatch[1],
          rawText: ocrResult.cleanText,
          confidence: ocrResult.confidence
        };
      }

      // 3. Train Number Match (e.g., "12627", "TRAIN 12007")
      const trainRegex = /(?:TRAIN)?\s*([1-2][0-9]{4})/i;
      const trainMatch = text.match(trainRegex);
      if (trainMatch && trainMatch[1]) {
        return {
          type: 'train',
          numberOrCode: trainMatch[1],
          rawText: ocrResult.cleanText,
          confidence: ocrResult.confidence
        };
      }

      return null;
    } catch (e) {
      console.warn("Public transport parsing error:", e);
      return null;
    }
  }
}
