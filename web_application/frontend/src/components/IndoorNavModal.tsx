import React, { useState } from 'react';
import { QrCode, MapPin, Navigation, X, ArrowRight, Building, Search, Volume2 } from 'lucide-react';
import type { IndoorLandmark } from '../types/accessibility';
import { IndoorNavigationService } from '../services/IndoorNavigationService';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const IndoorNavModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSpeak
}) => {
  const [selectedLandmark, setSelectedLandmark] = useState<IndoorLandmark | null>(null);
  const [activeStepInstruction, setActiveStepInstruction] = useState<string | null>(null);
  const [searchCode, setSearchCode] = useState('');

  if (!isOpen) return null;

  const allLandmarks = IndoorNavigationService.getAllLandmarks();

  const handleSelect = (landmark: IndoorLandmark) => {
    setSelectedLandmark(landmark);
    setActiveStepInstruction(null);
    onSpeak(`Selected ${landmark.name} in ${landmark.building}. ${landmark.description}`);
  };

  const handleStartDirection = (dest: string, instruction: string) => {
    setActiveStepInstruction(`To reach ${dest}: ${instruction}`);
    onSpeak(`To reach ${dest}: ${instruction}`);
  };

  const handleSearchCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCode) return;
    const found = IndoorNavigationService.lookupLandmark(searchCode);
    if (found) {
      handleSelect(found);
    } else {
      onSpeak(`Landmark code ${searchCode} not found.`);
    }
  };

  return (
    <div className="accessible-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="indoor-title">
      <div className="accessible-modal-card large-modal">
        <div className="modal-header">
          <div className="title-row">
            <QrCode size={28} className="title-icon" aria-hidden="true" />
            <h2 id="indoor-title">Indoor QR & Venue Navigation</h2>
          </div>
          <button className="close-modal-btn" onClick={onClose} aria-label="Close indoor navigation">
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body scrollable-content">
          <form className="landmark-search-form" onSubmit={handleSearchCode}>
            <input
              type="text"
              placeholder="Enter QR Code or Venue Name (e.g. HOSP-ENTRANCE)"
              value={searchCode}
              onChange={(e) => setSearchCode(e.target.value)}
              className="landmark-input"
              aria-label="Search landmark by code or name"
            />
            <button type="submit" className="search-btn" aria-label="Search landmark">
              <Search size={18} />
              <span>Lookup</span>
            </button>
          </form>

          {selectedLandmark ? (
            <div className="selected-landmark-view">
              <div className="landmark-hero">
                <Building size={24} color="#1a73e8" />
                <div>
                  <h3>{selectedLandmark.name}</h3>
                  <p className="building-sub">{selectedLandmark.building} • {selectedLandmark.floor}</p>
                </div>
              </div>

              <p className="landmark-desc" tabIndex={0}>{selectedLandmark.description}</p>

              {activeStepInstruction && (
                <div className="active-indoor-step" role="alert">
                  <Navigation size={20} color="#0f9d58" />
                  <p>{activeStepInstruction}</p>
                  <button
                    className="speak-step-btn"
                    onClick={() => onSpeak(activeStepInstruction)}
                    aria-label="Repeat indoor instruction"
                  >
                    <Volume2 size={16} />
                  </button>
                </div>
              )}

              <h4>Where would you like to go inside?</h4>
              <div className="adjacent-list">
                {selectedLandmark.directionsToAdjacent?.map((adj, i) => (
                  <button
                    key={i}
                    className="adj-item-btn"
                    onClick={() => handleStartDirection(adj.destination, adj.instructions)}
                    aria-label={`Directions to ${adj.destination}: ${adj.instructions}`}
                  >
                    <div className="adj-info">
                      <strong>{adj.destination}</strong>
                      <span>{adj.instructions}</span>
                    </div>
                    <ArrowRight size={20} />
                  </button>
                ))}
              </div>

              <button className="back-btn" onClick={() => setSelectedLandmark(null)}>
                ← Select Another Venue
              </button>
            </div>
          ) : (
            <div className="landmarks-list">
              <h4>Registered Venues & Landmarks:</h4>
              {allLandmarks.map((lm) => (
                <button
                  key={lm.id}
                  className="landmark-item-card"
                  onClick={() => handleSelect(lm)}
                  aria-label={`${lm.name} at ${lm.building}`}
                >
                  <MapPin size={22} color="#1a73e8" />
                  <div className="lm-card-info">
                    <strong>{lm.name}</strong>
                    <span>{lm.building} ({lm.floor})</span>
                  </div>
                  <span className="code-pill">{lm.code}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="primary-action-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
