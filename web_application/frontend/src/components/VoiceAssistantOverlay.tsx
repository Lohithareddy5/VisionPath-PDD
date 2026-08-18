import React from 'react';
import { Mic, X, Sparkles, Volume2 } from 'lucide-react';
import type { LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

interface Props {
  isListening: boolean;
  transcript: string;
  assistantResponse: string;
  language: LanguageCode;
  onClose: () => void;
  onExecuteSample: (cmd: string) => void;
}

export const VoiceAssistantOverlay: React.FC<Props> = ({
  isListening,
  transcript,
  assistantResponse,
  language,
  onClose,
  onExecuteSample
}) => {
  const t = translations[language] || translations.en;

  if (!isListening && !transcript && !assistantResponse) return null;

  return (
    <div className="voice-assistant-overlay" role="region" aria-live="polite" aria-label="Voice Assistant Status">
      <div className="voice-assistant-card">
        <div className="va-header">
          <div className="va-indicator">
            <span className={`pulse-ring ${isListening ? 'active' : ''}`} />
            <Mic size={24} color={isListening ? "#0f9d58" : "#1a73e8"} />
            <strong>{isListening ? t.listening : "VisionGuide Assistant"}</strong>
          </div>
          <button className="va-close-btn" onClick={onClose} aria-label="Dismiss voice assistant">
            <X size={20} />
          </button>
        </div>

        {transcript ? (
          <div className="va-transcript-box">
            <span className="transcript-label">You said:</span>
            <p className="transcript-text">"{transcript}"</p>
          </div>
        ) : isListening ? (
          <div className="va-listening-hint">
            <p>{t.wakeWordPrompt}</p>
            <div className="quick-command-chips">
              {["Take me home", "What is in front of me?", "Find an ATM", "Read this"].map((cmd, i) => (
                <button
                  key={i}
                  className="quick-chip"
                  onClick={() => onExecuteSample(cmd)}
                  aria-label={`Try command: ${cmd}`}
                >
                  <Sparkles size={12} />
                  <span>{cmd}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {assistantResponse ? (
          <div className="va-response-box">
            <Volume2 size={18} color="#0f9d58" className="response-icon" />
            <p className="response-text">{assistantResponse}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};
