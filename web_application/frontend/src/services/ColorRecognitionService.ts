import type { ColorResult } from '../types/accessibility';

interface ColorDefinition {
  name: string;
  minH: number;
  maxH: number;
  minS?: number;
  maxS?: number;
  minL?: number;
  maxL?: number;
}

const COLOR_MAP: ColorDefinition[] = [
  // Achromatic (Black, Gray, White)
  { name: 'Black', minH: 0, maxH: 360, maxL: 0.15 },
  { name: 'Dark Gray', minH: 0, maxH: 360, maxS: 0.15, minL: 0.15, maxL: 0.35 },
  { name: 'Gray', minH: 0, maxH: 360, maxS: 0.15, minL: 0.35, maxL: 0.65 },
  { name: 'Light Gray', minH: 0, maxH: 360, maxS: 0.15, minL: 0.65, maxL: 0.85 },
  { name: 'White', minH: 0, maxH: 360, minL: 0.85 },

  // Chromatic Colors
  { name: 'Red', minH: 345, maxH: 360, minS: 0.2, minL: 0.2, maxL: 0.7 },
  { name: 'Red', minH: 0, maxH: 15, minS: 0.2, minL: 0.2, maxL: 0.7 },
  { name: 'Brown', minH: 15, maxH: 45, minS: 0.2, maxL: 0.35 },
  { name: 'Beige', minH: 30, maxH: 55, maxS: 0.35, minL: 0.7, maxL: 0.9 },
  { name: 'Orange', minH: 15, maxH: 45, minS: 0.35, minL: 0.35, maxL: 0.7 },
  { name: 'Yellow', minH: 45, maxH: 70, minS: 0.3, minL: 0.35, maxL: 0.85 },
  { name: 'Lime Green', minH: 70, maxH: 100, minS: 0.3, minL: 0.25, maxL: 0.75 },
  { name: 'Green', minH: 100, maxH: 150, minS: 0.2, minL: 0.2, maxL: 0.7 },
  { name: 'Teal', minH: 150, maxH: 180, minS: 0.2, minL: 0.2, maxL: 0.65 },
  { name: 'Cyan / Aqua', minH: 180, maxH: 205, minS: 0.25, minL: 0.3, maxL: 0.8 },
  { name: 'Sky Blue', minH: 205, maxH: 225, minS: 0.25, minL: 0.5, maxL: 0.85 },
  { name: 'Navy Blue', minH: 215, maxH: 250, minS: 0.25, minL: 0.15, maxL: 0.4 },
  { name: 'Blue', minH: 215, maxH: 255, minS: 0.25, minL: 0.3, maxL: 0.7 },
  { name: 'Purple', minH: 255, maxH: 290, minS: 0.2, minL: 0.2, maxL: 0.6 },
  { name: 'Magenta / Violet', minH: 290, maxH: 320, minS: 0.2, minL: 0.25, maxL: 0.75 },
  { name: 'Pink', minH: 320, maxH: 345, minS: 0.2, minL: 0.6, maxL: 0.9 }
];

export class ColorRecognitionService {
  public static recognizeCenterColor(videoElement: HTMLVideoElement): ColorResult | null {
    if (!videoElement || videoElement.videoWidth === 0) return null;

    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Crop center 15% reticle
    const cx = (videoElement.videoWidth - 64) / 2;
    const cy = (videoElement.videoHeight - 64) / 2;
    ctx.drawImage(videoElement, cx, cy, 64, 64, 0, 0, 64, 64);

    const imgData = ctx.getImageData(0, 0, 64, 64);
    const data = imgData.data;
    let rSum = 0, gSum = 0, bSum = 0, count = 0;

    for (let i = 0; i < data.length; i += 4) {
      rSum += data[i];
      gSum += data[i + 1];
      bSum += data[i + 2];
      count++;
    }

    const avgR = Math.round(rSum / count);
    const avgG = Math.round(gSum / count);
    const avgB = Math.round(bSum / count);

    const hsl = this.rgbToHsl(avgR, avgG, avgB);
    const hex = `#${((1 << 24) + (avgR << 16) + (avgG << 8) + avgB).toString(16).slice(1)}`;

    let brightness: 'very dark' | 'dark' | 'medium' | 'bright' | 'very bright' = 'medium';
    if (hsl.l < 0.15) brightness = 'very dark';
    else if (hsl.l < 0.35) brightness = 'dark';
    else if (hsl.l > 0.85) brightness = 'very bright';
    else if (hsl.l > 0.65) brightness = 'bright';

    const colorName = this.findColorName(hsl);

    return {
      name: colorName,
      hex,
      rgb: { r: avgR, g: avgG, b: avgB },
      hsl,
      brightness
    };
  }

  private static findColorName(hsl: { h: number; s: number; l: number }): string {
    for (const c of COLOR_MAP) {
      const inHue = hsl.h >= c.minH && hsl.h <= c.maxH;
      const inSat = (c.minS === undefined || hsl.s >= c.minS) && (c.maxS === undefined || hsl.s <= c.maxS);
      const inLight = (c.minL === undefined || hsl.l >= c.minL) && (c.maxL === undefined || hsl.l <= c.maxL);

      if (inHue && inSat && inLight) {
        return c.name;
      }
    }
    return 'Neutral Color';
  }

  private static rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
    r /= 255; g /= 255; b /= 255;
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

    return { h: Math.round(h * 360), s, l };
  }
}
