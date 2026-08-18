import React, { useEffect } from 'react';
import { X, Volume2, Mic, MapPin, Eye, FileText, Crosshair, ShieldAlert } from 'lucide-react';
import type { LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  language: LanguageCode;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const WhatCanIDoModal: React.FC<Props> = ({
  isOpen,
  language,
  onClose,
  onSpeak
}) => {
  const t = translations[language] || translations.en;

  useEffect(() => {
    if (isOpen) {
      onSpeak(t.whatCanIDo);
    }
  }, [isOpen, language]);

  if (!isOpen) return null;

  const commandCategories = [
    {
      title: "Navigation & Places",
      icon: <MapPin size={22} color="#1a73e8" />,
      commands: [
        { phrase: "Take me home", desc: "Start walking navigation to your saved home location" },
        { phrase: "Navigate to nearest hospital", desc: "Find closest medical facility and start route" },
        { phrase: "Find an ATM / Pharmacy / Bus stop", desc: "Locate essential nearby amenities" }
      ]
    },
    {
      title: "AI Vision & Environment",
      icon: <Eye size={22} color="#0f9d58" />,
      commands: [
        { phrase: "What is in front of me?", desc: "Identifies objects and obstacles directly ahead" },
        { phrase: "Describe my surroundings", desc: "Full natural scene and environmental layout summary" }
      ]
    },
    {
      title: "Reading & Identification",
      icon: <FileText size={22} color="#9334e8" />,
      commands: [
        { phrase: "Read this", desc: "OCR text reader for medicine, menus, documents and signs" },
        { phrase: "Recognize currency", desc: "Identifies Indian Rupee note denomination (₹10 to ₹2000)" },
        { phrase: "What color is this?", desc: "Announces center object color with lighting details" },
        { phrase: "Find my water bottle / bag / keys", desc: "Directional audio & vibration guidance toward target" }
      ]
    },
    {
      title: "Assistance & Transit",
      icon: <Crosshair size={22} color="#ea8600" />,
      commands: [
        { phrase: "Road crossing", desc: "Checks traffic lights, zebra crossings, and approaching cars" },
        { phrase: "Indoor navigation", desc: "Scans QR landmarks at hospitals, airports, and malls" },
        { phrase: "Public transport", desc: "Reads bus numbers, train routes, and platform signs" }
      ]
    },
    {
      title: "Safety & Emergency",
      icon: <ShieldAlert size={22} color="#d93025" />,
      commands: [
        { phrase: "Emergency help / SOS", desc: "Sounds alarm, vibrates, broadcasts live GPS to contacts" },
        { phrase: "Call my caregiver", desc: "Pings designated caregiver with your live location" },
        { phrase: "I am okay", desc: "Cancels fall detection or accidental emergency countdown" }
      ]
    }
  ];

  return (
    <div className="accessible-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="help-title">
      <div className="accessible-modal-card large-modal">
        <div className="modal-header">
          <div className="title-row">
            <Mic size={28} className="title-icon" aria-hidden="true" />
            <h2 id="help-title">What Can I Do? (Voice Commands)</h2>
          </div>
          <div className="modal-header-actions">
            <button
              className="speak-all-btn"
              onClick={() => onSpeak(t.whatCanIDo)}
              aria-label="Read all voice commands aloud"
            >
              <Volume2 size={20} aria-hidden="true" />
              <span>Read Aloud</span>
            </button>
            <button
              className="close-modal-btn"
              onClick={onClose}
              aria-label="Close help modal"
            >
              <X size={24} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="modal-body scrollable-content">
          <p className="help-intro" tabIndex={0}>
            VisionGuide AI is voice-first. You can speak any of the following natural commands at any time:
          </p>

          <div className="categories-grid">
            {commandCategories.map((cat, idx) => (
              <section key={idx} className="command-category-card" aria-label={cat.title}>
                <div className="category-header">
                  {cat.icon}
                  <h3>{cat.title}</h3>
                </div>
                <ul className="command-list">
                  {cat.commands.map((cmd, cIdx) => (
                    <li key={cIdx} className="command-item">
                      <strong className="command-phrase">"{cmd.phrase}"</strong>
                      <span className="command-desc">{cmd.desc}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button className="primary-action-btn" onClick={onClose}>
            Got it, Back to App
          </button>
        </div>
      </div>
    </div>
  );
};
