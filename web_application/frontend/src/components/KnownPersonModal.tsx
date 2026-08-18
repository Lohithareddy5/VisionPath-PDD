import React, { useState } from 'react';
import { UserCheck, UserPlus, Trash2, X, Shield } from 'lucide-react';
import type { EnrolledPerson } from '../types/accessibility';
import { KnownPersonService } from '../services/KnownPersonService';

interface Props {
  isOpen: boolean;
  userId: string;
  enrolledPeople: EnrolledPerson[];
  onRefresh: () => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const KnownPersonModal: React.FC<Props> = ({
  isOpen,
  userId,
  enrolledPeople,
  onRefresh,
  onClose,
  onSpeak
}) => {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<'Caregiver' | 'Family' | 'Friend' | 'Doctor' | 'Other'>('Caregiver');
  const [notes, setNotes] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Please enter a name.");
      return;
    }
    if (!consentGiven) {
      alert("Explicit user consent is required to register a trusted person.");
      return;
    }

    setIsSaving(true);
    try {
      await KnownPersonService.enrollPerson(userId || 'guest-user', name.trim(), relation, notes.trim());
      setName('');
      setNotes('');
      setConsentGiven(false);
      onRefresh();
      onSpeak(`Registered ${name} as trusted ${relation}.`);
    } catch (e: any) {
      alert("Enrollment error: " + e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async (personId: string, personName: string) => {
    if (confirm(`Remove ${personName} from trusted list?`)) {
      await KnownPersonService.removeEnrolledPerson(userId || 'guest-user', personId);
      onRefresh();
      onSpeak(`Removed ${personName}.`);
    }
  };

  return (
    <div className="accessible-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="person-title">
      <div className="accessible-modal-card large-modal">
        <div className="modal-header">
          <div className="title-row">
            <UserCheck size={28} className="title-icon" aria-hidden="true" />
            <h2 id="person-title">Caregiver & Trusted Person Registration</h2>
          </div>
          <button className="close-modal-btn" onClick={onClose} aria-label="Close modal">
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body scrollable-content">
          <div className="privacy-notice-box">
            <Shield size={20} color="#1a73e8" />
            <div>
              <strong>Biometric & Data Privacy Protection</strong>
              <p>Trusted contacts are stored securely in your private encrypted profile. Data is never shared or published.</p>
            </div>
          </div>

          <form className="enroll-person-form" onSubmit={handleEnroll}>
            <h3>Enroll New Trusted Person</h3>
            <div className="form-group">
              <label htmlFor="p-name">Full Name</label>
              <input
                id="p-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Sarah (Caregiver)"
                className="form-input"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="p-rel">Relationship</label>
              <select
                id="p-rel"
                value={relation}
                onChange={(e: any) => setRelation(e.target.value)}
                className="form-select"
              >
                <option value="Caregiver">Caregiver</option>
                <option value="Family">Family Member</option>
                <option value="Doctor">Doctor / Physician</option>
                <option value="Friend">Friend</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="p-notes">Notes / Details (Optional)</label>
              <input
                id="p-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Primary morning caregiver"
                className="form-input"
              />
            </div>

            <label className="consent-checkbox-label">
              <input
                type="checkbox"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                required
              />
              <span>I give explicit consent to enroll this person for proximity identification.</span>
            </label>

            <button type="submit" className="primary-action-btn" disabled={isSaving || !consentGiven}>
              <UserPlus size={18} />
              <span>{isSaving ? "Saving..." : "Enroll Trusted Person"}</span>
            </button>
          </form>

          <div className="enrolled-people-section">
            <h3>Registered Trusted People ({enrolledPeople.length})</h3>
            {enrolledPeople.length === 0 ? (
              <p className="empty-subtext">No trusted people registered yet.</p>
            ) : (
              <div className="enrolled-grid">
                {enrolledPeople.map((p) => (
                  <div key={p.id} className="person-badge-card">
                    <div className="person-badge-info">
                      <strong>{p.name}</strong>
                      <span className="relation-pill">{p.relationship}</span>
                      {p.notes ? <small>{p.notes}</small> : null}
                    </div>
                    <button
                      className="delete-person-btn"
                      onClick={() => handleRemove(p.id, p.name)}
                      aria-label={`Remove ${p.name}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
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
