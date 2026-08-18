import { createWorker } from 'tesseract.js';
import type { OCRResult } from '../types/accessibility';

export class OCRService {
  private static workerPromise: Promise<any> | null = null;

  private static async getWorker() {
    if (!this.workerPromise) {
      this.workerPromise = (async () => {
        try {
          const worker = await createWorker('eng');
          return worker;
        } catch (err) {
          console.error("Failed to initialize Tesseract worker:", err);
          this.workerPromise = null;
          throw err;
        }
      })();
    }
    return this.workerPromise;
  }

  public static async recognizeFromVideo(videoElement: HTMLVideoElement): Promise<OCRResult> {
    if (!videoElement || videoElement.videoWidth === 0) {
      return {
        rawText: '',
        cleanText: '',
        confidence: 0,
        blocks: [],
        detectedType: 'generic'
      };
    }

    // Capture frame to preprocessed canvas
    const canvas = document.createElement('canvas');
    canvas.width = videoElement.videoWidth;
    canvas.height = videoElement.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error("Could not create canvas 2d context");

    ctx.drawImage(videoElement, 0, 0);

    // Apply high-contrast preprocessing
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const avg = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      // Adaptive contrast stretch
      const thresholded = avg > 128 ? 255 : 0;
      data[i] = thresholded;
      data[i + 1] = thresholded;
      data[i + 2] = thresholded;
    }
    ctx.putImageData(imgData, 0, 0);

    return this.recognizeFromCanvas(canvas);
  }

  public static async recognizeFromCanvas(canvas: HTMLCanvasElement): Promise<OCRResult> {
    try {
      const worker = await this.getWorker();
      const result = await worker.recognize(canvas);
      const rawText = result.data.text || '';
      const confidence = result.data.confidence || 0;

      const lines = rawText
        .split('\n')
        .map((l: string) => l.trim())
        .filter((l: string) => l.length > 1);

      const cleanText = lines.join('. ');

      // Simple heuristic type detection
      let detectedType: 'sign' | 'document' | 'medicine' | 'bus' | 'menu' | 'generic' = 'generic';
      const upper = rawText.toUpperCase();
      if (upper.includes('MG') || upper.includes('TABLET') || upper.includes('CAPSULE') || upper.includes('DOSAGE') || upper.includes('EXP')) {
        detectedType = 'medicine';
      } else if (upper.includes('BUS') || upper.includes('ROUTE') || upper.includes('PLATFORM') || upper.includes('DEP') || upper.includes('ARR')) {
        detectedType = 'bus';
      } else if (upper.includes('MENU') || upper.includes('RS') || upper.includes('₹') || upper.includes('PRICE')) {
        detectedType = 'menu';
      } else if (lines.length > 5) {
        detectedType = 'document';
      } else if (lines.length > 0 && lines.length <= 3) {
        detectedType = 'sign';
      }

      return {
        rawText,
        cleanText,
        confidence,
        blocks: lines,
        detectedType
      };
    } catch (e) {
      console.warn("OCR recognition error:", e);
      return {
        rawText: '',
        cleanText: '',
        confidence: 0,
        blocks: [],
        detectedType: 'generic'
      };
    }
  }
}
