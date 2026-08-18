import React from 'react';
import { X, Sliders, Volume2, Globe, Eye, Vibrate, Check } from 'lucide-react';
import type { AccessibilitySettings, LanguageCode } from '../types/accessibility';
import { OfflineStorageService } from '../services/OfflineStorageService';
import { translations } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  settings: AccessibilitySettings;
  onUpdateSettings: (newSettings: AccessibilitySettings) => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const AccessibilitySettingsModal: React.FC<Props> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
  onSpeak
}) => {
  if (!isOpen) return null;

  const languages: { code: LanguageCode; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' }
  ];

  const handleLanguageChange = (lang: LanguageCode) => {
    const updated = { ...settings, language: lang };
    onUpdateSettings(updated);
    OfflineStorageService.saveSettings(updated);
    const t = translations[lang] || translations.en;
    onSpeak(t.settingsSaved);
  };

  const handleChange = (key: keyof AccessibilitySettings, value: any) => {
    const updated = { ...settings, [key]: value };
    onUpdateSettings(updated);
    OfflineStorageService.saveSettings(updated);
  };

  const handleSpeedTest = (speed: number) => {
    handleChange('speechRate', speed);
    onSpeak(`Speech speed set to ${speed}x`);
  };

  return (
    <div className="accessible-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="settings-title">
      <div className="accessible-modal-card large-modal">
        <div className="modal-header">
          <div className="title-row">
            <Sliders size={28} className="title-icon" aria-hidden="true" />
            <h2 id="settings-title">Accessibility & Voice Settings</h2>
          </div>
          <button className="close-modal-btn" onClick={onClose} aria-label="Close settings">
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body scrollable-content">
          {/* 1. Language Selection */}
          <section className="settings-section">
            <div className="section-title-row">
              <Globe size={20} color="#1a73e8" aria-hidden="true" />
              <h3>Voice Language (भाषा / மொழி / భాష / ഭാഷ / ಭಾಷೆ)</h3>
            </div>
            <div className="language-grid" role="radiogroup" aria-label="Select voice language">
              {languages.map((l) => (
                <button
                  key={l.code}
                  className={`lang-choice-btn ${settings.language === l.code ? 'selected' : ''}`}
                  onClick={() => handleLanguageChange(l.code)}
                  role="radio"
                  aria-checked={settings.language === l.code}
                  aria-label={`${l.label} (${l.native})`}
                >
                  <span className="lang-native">{l.native}</span>
                  <span className="lang-label">{l.label}</span>
                  {settings.language === l.code && <Check size={18} className="check-icon" />}
                </button>
              ))}
            </div>
          </section>

          {/* 2. Speech Speed & Pitch */}
          <section className="settings-section">
            <div className="section-title-row">
              <Volume2 size={20} color="#0f9d58" aria-hidden="true" />
              <h3>Speech Rate & Speed ({settings.speechRate}x)</h3>
            </div>
            <div className="slider-control">
              <label htmlFor="speed-slider" className="sr-only">Speech speed slider</label>
              <input
                id="speed-slider"
                type="range"
                min="0.5"
                max="2.0"
                step="0.1"
                value={settings.speechRate}
                onChange={(e) => handleSpeedTest(parseFloat(e.target.value))}
                aria-valuemin={0.5}
                aria-valuemax={2.0}
                aria-valuenow={settings.speechRate}
              />
              <div className="slider-ticks">
                <button className="tick-btn" onClick={() => handleSpeedTest(0.8)}>Slow (0.8x)</button>
                <button className="tick-btn" onClick={() => handleSpeedTest(1.0)}>Normal (1.0x)</button>
                <button className="tick-btn" onClick={() => handleSpeedTest(1.3)}>Fast (1.3x)</button>
                <button className="tick-btn" onClick={() => handleSpeedTest(1.6)}>Very Fast (1.6x)</button>
              </div>
            </div>
          </section>

          {/* 3. Obstacle Warning Distance */}
          <section className="settings-section">
            <div className="section-title-row">
              <Eye size={20} color="#ea8600" aria-hidden="true" />
              <h3>Obstacle Alert Distance ({settings.warningDistance} meters)</h3>
            </div>
            <div className="pill-group" role="radiogroup" aria-label="Obstacle Warning Distance">
              {[1.5, 2.0, 3.0, 5.0].map((dist) => (
                <button
                  key={dist}
                  className={`pill-btn ${settings.warningDistance === dist ? 'active' : ''}`}
                  onClick={() => handleChange('warningDistance', dist)}
                  role="radio"
                  aria-checked={settings.warningDistance === dist}
                >
                  {dist} Meters
                </button>
              ))}
            </div>
          </section>

          {/* 4. Vibration Intensity */}
          <section className="settings-section">
            <div className="section-title-row">
              <Vibrate size={20} color="#9334e8" aria-hidden="true" />
              <h3>Vibration Intensity ({settings.vibrationIntensity.toUpperCase()})</h3>
            </div>
            <div className="pill-group" role="radiogroup" aria-label="Vibration Intensity">
              {(['high', 'medium', 'low', 'off'] as const).map((intensity) => (
                <button
                  key={intensity}
                  className={`pill-btn ${settings.vibrationIntensity === intensity ? 'active' : ''}`}
                  onClick={() => handleChange('vibrationIntensity', intensity)}
                  role="radio"
                  aria-checked={settings.vibrationIntensity === intensity}
                >
                  {intensity.charAt(0).toUpperCase() + intensity.slice(1)}
                </button>
              ))}
            </div>
          </section>

          {/* 5. Visual Display & Contrast Preferences */}
          <section className="settings-section">
            <div className="section-title-row">
              <Eye size={20} color="#d93025" aria-hidden="true" />
              <h3>Visual Accessibility & Layout</h3>
            </div>
            <div className="toggle-list">
              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) => handleChange('highContrast', e.target.checked)}
                />
                <span className="toggle-label">
                  <strong>Ultra-High Contrast Theme</strong>
                  <small>Black and vivid yellow/cyan for low vision visibility</small>
                </span>
              </label>

              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={settings.largeText}
                  onChange={(e) => handleChange('largeText', e.target.checked)}
                />
                <span className="toggle-label">
                  <strong>Large Text Mode (1.4x font size)</strong>
                  <small>Increases readability across all labels and instructions</small>
                </span>
              </label>

              <label className="toggle-item">
                <input
                  type="checkbox"
                  checked={settings.simplifiedUi}
                  onChange={(e) => handleChange('simplifiedUi', e.target.checked)}
                />
                <span className="toggle-label">
                  <strong>Simplified 4-Quadrant Tactile UI</strong>
                  <small>Large screen touch zones for pure non-visual blind navigation</small>
                </span>
              </label>
            </div>
          </section>
        </div>

        <div className="modal-footer">
          <button className="primary-action-btn" onClick={onClose}>
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
