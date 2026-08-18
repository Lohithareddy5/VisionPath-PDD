import type { CurrencyResult } from '../types/accessibility';
import { OCRService } from './OCRService';

interface CurrencyProfile {
  denomination: number;
  name: string;
  hueRange: [number, number]; // Min hue, Max hue in HSL (0-360)
  minSat: number;
  minLight: number;
  maxLight: number;
  textTokens: string[];
}

const INDIAN_CURRENCY_PROFILES: CurrencyProfile[] = [
  {
    denomination: 2000,
    name: "2000 Rupees",
    hueRange: [300, 340], // Magenta / deep pink
    minSat: 0.25,
    minLight: 0.35,
    maxLight: 0.75,
    textTokens: ["2000", "TWO THOUSAND", "2000 RUPEES"]
  },
  {
    denomination: 500,
    name: "500 Rupees",
    hueRange: [160, 220], // Stone grey / slight cyan-slate
    minSat: 0.05,
    minLight: 0.40,
    maxLight: 0.70,
    textTokens: ["500", "FIVE HUNDRED", "500 RUPEES"]
  },
  {
    denomination: 200,
    name: "200 Rupees",
    hueRange: [35, 55], // Bright orange-yellow
    minSat: 0.40,
    minLight: 0.40,
    maxLight: 0.80,
    textTokens: ["200", "TWO HUNDRED", "200 RUPEES"]
  },
  {
    denomination: 100,
    name: "100 Rupees",
    hueRange: [240, 280], // Lavender / violet
    minSat: 0.15,
    minLight: 0.40,
    maxLight: 0.75,
    textTokens: ["100", "ONE HUNDRED", "100 RUPEES", "SO RUPEES"]
  },
  {
    denomination: 50,
    name: "50 Rupees",
    hueRange: [175, 210], // Fluorescent blue / cyan
    minSat: 0.35,
    minLight: 0.45,
    maxLight: 0.80,
    textTokens: ["50", "FIFTY", "50 RUPEES", "PACHAS"]
  },
  {
    denomination: 20,
    name: "20 Rupees",
    hueRange: [60, 110], // Greenish yellow
    minSat: 0.25,
    minLight: 0.40,
    maxLight: 0.75,
    textTokens: ["20", "TWENTY", "20 RUPEES", "BEES"]
  },
  {
    denomination: 10,
    name: "10 Rupees",
    hueRange: [15, 35], // Chocolate brown / deep orange
    minSat: 0.25,
    minLight: 0.25,
    maxLight: 0.60,
    textTokens: ["10", "TEN", "10 RUPEES", "DAS"]
  }
];

export class CurrencyRecognitionService {
  public static async recognize(videoElement: HTMLVideoElement): Promise<CurrencyResult | null> {
    if (!videoElement || videoElement.videoWidth === 0) return null;

    const canvas = document.createElement('canvas');
    const width = 320;
    const height = 180;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Draw central camera area (where the note is presented)
    const srcX = (videoElement.videoWidth - videoElement.videoHeight * (16 / 9)) / 2;
    ctx.drawImage(videoElement, Math.max(0, srcX), 0, videoElement.videoWidth, videoElement.videoHeight, 0, 0, width, height);

    // 1. Color spectrometry analysis
    const imgData = ctx.getImageData(0, 0, width, height);
    const dominantHsl = this.computeDominantHsl(imgData.data);

    // 2. OCR text extraction for exact numeral confirmation
    let detectedOcrText = "";
    try {
      const ocrRes = await OCRService.recognizeFromCanvas(canvas);
      detectedOcrText = ocrRes.rawText.toUpperCase();
    } catch (e) {
      // OCR fallback if worker busy
    }

    let bestMatch: CurrencyProfile | null = null;
    let highestScore = 0;

    for (const profile of INDIAN_CURRENCY_PROFILES) {
      let score = 0;

      // Color Match Score (0 - 0.5)
      const inHue = dominantHsl.h >= profile.hueRange[0] && dominantHsl.h <= profile.hueRange[1];
      const inSat = dominantHsl.s >= profile.minSat;
      const inLight = dominantHsl.l >= profile.minLight && dominantHsl.l <= profile.maxLight;

      if (inHue && inSat && inLight) {
        score += 0.5;
      } else if (inHue) {
        score += 0.25;
      }

      // OCR Numeral / Text Match Score (0 - 0.5)
      if (detectedOcrText) {
        for (const token of profile.textTokens) {
          if (detectedOcrText.includes(token)) {
            score += 0.5;
            break;
          }
        }
        if (detectedOcrText.includes("RESERVE BANK") || detectedOcrText.includes("GUARANTEED") || detectedOcrText.includes("GOVERNOR")) {
          score += 0.1;
        }
      }

      if (score > highestScore) {
        highestScore = score;
        bestMatch = profile;
      }
    }

    if (!bestMatch || highestScore < 0.35) {
      return null;
    }

    const confidence = Math.min(0.98, highestScore);
    const isConfident = confidence >= 0.70;

    return {
      denomination: bestMatch.denomination,
      currencyName: bestMatch.name,
      confidence,
      isConfident,
      colorMatched: `H:${Math.round(dominantHsl.h)} S:${Math.round(dominantHsl.s * 100)}% L:${Math.round(dominantHsl.l * 100)}%`,
      warning: isConfident ? undefined : "Confidence is low. Please align the note flat under good light."
    };
  }

  private static computeDominantHsl(data: Uint8ClampedArray): { h: number; s: number; l: number } {
    let rSum = 0, gSum = 0, bSum = 0, count = 0;
    const step = 8;
    for (let i = 0; i < data.length; i += 4 * step) {
      rSum += data[i];
      gSum += data[i + 1];
      bSum += data[i + 2];
      count++;
    }
    const r = (rSum / count) / 255;
    const g = (gSum / count) / 255;
    const b = (bSum / count) / 255;

    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = (g - b) / d + (g < b ? 6 : 0); break;
        case g: h = (b - r) / d + 2; break;
        case b: h = (r - g) / d + 4; break;
      }
      h /= 6;
    }

    return { h: h * 360, s, l };
  }
}
