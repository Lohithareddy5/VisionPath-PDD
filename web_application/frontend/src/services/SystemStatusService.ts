import type { LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

type StatusCallback = (message: string) => void;

export class SystemStatusService {
  private static lastBatteryWarningTime: number = 0;
  private static lastGpsWarningTime: number = 0;
  private static callback: StatusCallback | null = null;
  private static currentLanguage: LanguageCode = 'en';

  public static initialize(onAlert: StatusCallback, language: LanguageCode = 'en') {
    this.callback = onAlert;
    this.currentLanguage = language;

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleNetworkChange(true));
      window.addEventListener('offline', () => this.handleNetworkChange(false));
    }

    this.checkBattery();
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

  private static async checkBattery() {
    try {
      if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
        const bat: any = await (navigator as any).getBattery();
        const checkLevel = () => {
          const pct = Math.round(bat.level * 100);
          const now = Date.now();
          const t = translations[this.currentLanguage] || translations.en;

          if (pct <= 15 && !bat.charging && now - this.lastBatteryWarningTime > 60000) {
            this.lastBatteryWarningTime = now;
            if (this.callback) {
              this.callback(t.batteryLow(pct));
            }
          }
        };

        bat.addEventListener('levelchange', checkLevel);
        bat.addEventListener('chargingchange', checkLevel);
        checkLevel();
      }
    } catch (e) {}
  }

  private static handleNetworkChange(online: boolean) {
    const t = translations[this.currentLanguage] || translations.en;
    if (this.callback) {
      this.callback(online ? t.onlineModeActive : t.offlineModeActive);
    }
  }
}
