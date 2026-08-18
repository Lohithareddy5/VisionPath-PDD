import React from 'react';
import { Mic, HelpCircle, Settings, ShieldAlert, Wifi, WifiOff, Volume2, Globe, Bookmark } from 'lucide-react';
import type { AccessibilitySettings } from '../types/accessibility';

interface Props {
  settings: AccessibilitySettings;
  isOnline: boolean;
  isListening: boolean;
  savedRoutesCount: number;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  onOpenSos: () => void;
  onOpenSavedRoutes: () => void;
  onToggleVoiceAssistant: () => void;
  onRepeatInstruction: () => void;
}

export const AccessibleHeader: React.FC<Props> = ({
  settings,
  isOnline,
  isListening,
  savedRoutesCount,
  onOpenHelp,
  onOpenSettings,
  onOpenSos,
  onOpenSavedRoutes,
  onToggleVoiceAssistant,
  onRepeatInstruction
}) => {
  const isHighContrast = settings.highContrast;

  return (
    <header 
      className={`accessible-header ${isHighContrast ? 'high-contrast-header' : ''}`}
      role="banner"
      aria-label="VisionGuide Accessible Control Bar"
    >
      <div className="header-brand">
        <h1 className="app-title" tabIndex={0}>
          VisionGuide <span className="ai-badge">AI</span>
        </h1>
        <div className="status-chips" aria-label="System status">
          <span className={`status-pill ${isOnline ? 'online' : 'offline'}`} role="status">
            {isOnline ? <Wifi size={14} aria-hidden="true" /> : <WifiOff size={14} aria-hidden="true" />}
            <span>{isOnline ? 'Online' : 'Offline Mode'}</span>
          </span>
          <span className="status-pill language-pill" role="status" aria-label={`Current language: ${settings.language.toUpperCase()}`}>
            <Globe size={14} aria-hidden="true" />
            <span>{settings.language.toUpperCase()}</span>
          </span>
        </div>
      </div>

      <nav className="header-actions" aria-label="Quick Accessibility Actions">
        <button
          className="header-btn help-btn"
          onClick={onOpenHelp}
          aria-label="What can I do? Read available voice commands"
          title="What can I do?"
        >
          <HelpCircle size={22} aria-hidden="true" />
          <span className="btn-label">Help</span>
        </button>

        <button
          className="header-btn routes-btn"
          onClick={onOpenSavedRoutes}
          aria-label={`Saved Routes (${savedRoutesCount} saved)`}
          title="Saved Routes"
        >
          <Bookmark size={22} aria-hidden="true" />
          <span className="btn-label">Routes {savedRoutesCount > 0 ? `(${savedRoutesCount})` : ''}</span>
        </button>

        <button
          className="header-btn repeat-btn"
          onClick={onRepeatInstruction}
          aria-label="Repeat last navigation instruction"
          title="Repeat instruction"
        >
          <Volume2 size={22} aria-hidden="true" />
          <span className="btn-label">Repeat</span>
        </button>

        <button
          className={`header-btn mic-btn ${isListening ? 'active-listening' : ''}`}
          onClick={onToggleVoiceAssistant}
          aria-label={isListening ? "Listening for voice command. Tap to stop" : "Voice Assistant. Tap and speak your command"}
          aria-pressed={isListening}
          title="Voice Assistant"
        >
          <Mic size={24} aria-hidden="true" />
          <span className="btn-label">{isListening ? 'Listening' : 'Voice'}</span>
        </button>

        <button
          className="header-btn settings-btn"
          onClick={onOpenSettings}
          aria-label="Open Accessibility Settings"
          title="Accessibility Settings"
        >
          <Settings size={22} aria-hidden="true" />
          <span className="btn-label">Settings</span>
        </button>

        <button
          className="header-btn sos-btn"
          onClick={onOpenSos}
          aria-label="Emergency SOS. Tap to open emergency protocol"
          title="Emergency SOS"
        >
          <ShieldAlert size={24} aria-hidden="true" />
          <span className="btn-label">SOS</span>
        </button>
      </nav>
    </header>
  );
};
