import React from 'react';
import { Mic, Eye, FileText, ShieldAlert, Navigation } from 'lucide-react';
import { VibrationService } from '../services/VibrationService';

interface Props {
  isListening: boolean;
  onTriggerVoice: () => void;
  onDescribeSurroundings: () => void;
  onReadText: () => void;
  onTriggerSos: () => void;
  onToggleNormalUi: () => void;
}

export const SimplifiedTactileView: React.FC<Props> = ({
  isListening,
  onTriggerVoice,
  onDescribeSurroundings,
  onReadText,
  onTriggerSos,
  onToggleNormalUi
}) => {
  const handleTouch = (action: () => void) => {
    VibrationService.trigger('button_press');
    action();
  };

  return (
    <main className="tactile-view-container" role="main" aria-label="Simplified 4-Quadrant Non-Visual Navigation">
      <div className="tactile-grid">
        {/* Quadrant 1: Voice Command */}
        <button
          className={`tactile-quadrant quad-voice ${isListening ? 'listening' : ''}`}
          onClick={() => handleTouch(onTriggerVoice)}
          aria-label={isListening ? "Listening. Tap to finish command" : "Top Left Quadrant: Voice Command. Tap to speak"}
        >
          <Mic size={56} aria-hidden="true" />
          <span className="quadrant-title">{isListening ? "Listening..." : "1. Voice Command"}</span>
          <span className="quadrant-subtitle">Tap and speak anything</span>
        </button>

        {/* Quadrant 2: Describe Surroundings */}
        <button
          className="tactile-quadrant quad-describe"
          onClick={() => handleTouch(onDescribeSurroundings)}
          aria-label="Top Right Quadrant: Describe Surroundings. Tap to hear what is in front of you"
        >
          <Eye size={56} aria-hidden="true" />
          <span className="quadrant-title">2. Describe Scene</span>
          <span className="quadrant-subtitle">What is around you</span>
        </button>

        {/* Quadrant 3: Read Text / OCR */}
        <button
          className="tactile-quadrant quad-read"
          onClick={() => handleTouch(onReadText)}
          aria-label="Bottom Left Quadrant: Read Text. Tap to read medicine, books, signs, menus"
        >
          <FileText size={56} aria-hidden="true" />
          <span className="quadrant-title">3. Read Text</span>
          <span className="quadrant-subtitle">Scan signs & documents</span>
        </button>

        {/* Quadrant 4: Emergency SOS */}
        <button
          className="tactile-quadrant quad-sos"
          onClick={() => handleTouch(onTriggerSos)}
          aria-label="Bottom Right Quadrant: Emergency SOS. Tap to sound alarm and send help alert"
        >
          <ShieldAlert size={56} aria-hidden="true" />
          <span className="quadrant-title">4. Emergency SOS</span>
          <span className="quadrant-subtitle">Send alert & siren</span>
        </button>
      </div>

      <button
        className="exit-tactile-btn"
        onClick={onToggleNormalUi}
        aria-label="Switch back to standard camera and map view"
      >
        <Navigation size={20} />
        <span>Switch to Map & Camera View</span>
      </button>
    </main>
  );
};
