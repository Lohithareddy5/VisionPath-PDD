import type { LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

type StatusCallback = (message: string) => void;

export class SystemStatusService {
  private static lastGpsWarningTime: number = 0;
  private static callback: StatusCallback | null = null;
  private static currentLanguage: LanguageCode = 'en';

  public static initialize(onAlert: StatusCallback, language: LanguageCode = 'en') {
    this.callback = onAlert;
    this.currentLanguage = language;
  }

  public static setLanguage(language: LanguageCode) {
    this.currentLanguage = language;
  }

  public static checkGpsAccuracy(accuracyMeters?: number) {
    if (!accuracyMeters) return;
    const now = Date.now();
    const t = translations[this.currentLanguage] || translations.en;

    if (accuracyMeters > 35 && now - this.lastGpsWarningTime > 30000) {
      this.lastGpsWarningTime = now;
      if (this.callback) {
        this.callback(t.gpsWeak);
      }
    }
  }
}
