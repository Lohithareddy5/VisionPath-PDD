import React, { useState } from 'react';
import { ShieldAlert, VolumeX, PhoneCall, CheckCircle, MapPin } from 'lucide-react';
import type { EmergencyContact, LanguageCode } from '../types/accessibility';
import { EmergencySosService } from '../services/EmergencySosService';
import { translations } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  isFallTriggered: boolean;
  countdownSeconds: number;
  emergencyContacts: EmergencyContact[];
  gpsCoords?: { lat: number; lng: number };
  language: LanguageCode;
  onCancel: () => void;
  onConfirmSos: () => void;
  onSpeak: (text: string) => void;
}

export const EmergencySosModal: React.FC<Props> = ({
  isOpen,
  isFallTriggered,
  countdownSeconds,
  emergencyContacts,
  gpsCoords,
  language,
  onCancel
}) => {
  const [isSirenMuted, setIsSirenMuted] = useState(false);
  const t = translations[language] || translations.en;

  if (!isOpen && !isFallTriggered) return null;

  const toggleMute = () => {
    if (isSirenMuted) {
      EmergencySosService.startSiren();
      setIsSirenMuted(false);
    } else {
      EmergencySosService.stopSiren();
      setIsSirenMuted(true);
    }
  };

  const primaryContact = emergencyContacts.find(c => c.isPrimary) || emergencyContacts[0];

  return (
    <div className="accessible-modal-backdrop emergency-backdrop" role="alertdialog" aria-modal="true" aria-labelledby="sos-title">
      <div className="accessible-modal-card emergency-card">
        <div className="emergency-header">
          <ShieldAlert size={48} className="sos-pulse-icon" aria-hidden="true" />
          <h2 id="sos-title">
            {isFallTriggered ? "POSSIBLE FALL DETECTED" : "EMERGENCY SOS ACTIVE"}
          </h2>
        </div>

        <div className="emergency-body">
          {isFallTriggered && countdownSeconds > 0 ? (
            <div className="countdown-display" aria-live="assertive">
              <span className="countdown-number">{countdownSeconds}</span>
              <p className="countdown-text">
                {t.fallCountdown(countdownSeconds)}
              </p>
            </div>
          ) : (
            <div className="sos-active-info" aria-live="assertive">
              <p className="sos-status-text">{t.sosTriggered}</p>
              {gpsCoords && (
                <div className="location-badge">
                  <MapPin size={18} />
                  <span>GPS: {gpsCoords.lat.toFixed(5)}, {gpsCoords.lng.toFixed(5)}</span>
                </div>
              )}
            </div>
          )}

          {primaryContact && (
            <div className="contact-call-box">
              <p>Primary Caregiver:</p>
              <strong>{primaryContact.name} ({primaryContact.phone})</strong>
              <a
                href={`tel:${primaryContact.phone}`}
                className="call-contact-btn"
                aria-label={`Call caregiver ${primaryContact.name}`}
              >
                <PhoneCall size={22} />
                <span>Call Caregiver Now</span>
              </a>
            </div>
          )}
        </div>

        <div className="emergency-actions">
          <button
            className="cancel-emergency-btn"
            onClick={onCancel}
            aria-label="I am okay. Cancel emergency alert"
          >
            <CheckCircle size={28} />
            <span>I AM OKAY / CANCEL SOS</span>
          </button>

          {!isFallTriggered && (
            <button
              className="mute-siren-btn"
              onClick={toggleMute}
              aria-label={isSirenMuted ? "Unmute emergency siren" : "Mute emergency siren"}
            >
              <VolumeX size={22} />
              <span>{isSirenMuted ? "Unmute Siren" : "Mute Siren"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
