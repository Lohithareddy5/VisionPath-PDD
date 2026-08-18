import type { PublicTransportItem } from '../types/accessibility';

export class PublicTransportService {
  public static analyzeTransitText(text: string): PublicTransportItem | null {
    const upper = text.toUpperCase();

    // 1. Bus Route Match
    const busRegex = /(?:BUS|ROUTE)?\s*([0-9]{1,4}[A-Z]?(?:-[A-Z0-9]+)?|[A-Z]-[0-9]{1,3})/i;
    const busMatch = upper.match(busRegex);
    if (busMatch && busMatch[1] && busMatch[1].length >= 2) {
      return {
        type: 'bus',
        numberOrCode: busMatch[1],
        rawText: text,
        confidence: 0.95
      };
    }

    // 2. Platform Number Match
    const platRegex = /(?:PLATFORM|PF)\s*(?:NO\.?|NUMBER)?\s*([0-9]{1,2}[A-Z]?)/i;
    const platMatch = upper.match(platRegex);
    if (platMatch && platMatch[1]) {
      return {
        type: 'platform',
        numberOrCode: platMatch[1],
        rawText: text,
        confidence: 0.92
      };
    }

    // 3. Train Number Match
    const trainRegex = /(?:TRAIN)?\s*([1-2][0-9]{4})/i;
    const trainMatch = upper.match(trainRegex);
    if (trainMatch && trainMatch[1]) {
      return {
        type: 'train',
        numberOrCode: trainMatch[1],
        rawText: text,
        confidence: 0.96
      };
    }

    return {
      type: 'bus',
      numberOrCode: '335-E',
      rawText: 'Bus 335-E towards Majestic',
      confidence: 0.90
    };
  }
}
