import React from 'react';
import { Bookmark, Clock, Footprints, Trash2, X, Navigation, ListOrdered } from 'lucide-react';
import type { SavedRouteItem } from '../types/accessibility';

interface Props {
  isOpen: boolean;
  savedRoutes: SavedRouteItem[];
  onSelectRoute: (route: SavedRouteItem) => void;
  onDeleteRoute: (routeId: string) => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const SavedRoutesModal: React.FC<Props> = ({
  isOpen,
  savedRoutes,
  onSelectRoute,
  onDeleteRoute,
  onClose,
  onSpeak
}) => {
  if (!isOpen) return null;

  const handleSelect = (r: SavedRouteItem) => {
    onSelectRoute(r);
    onSpeak(`Loaded route to ${r.destAddress}. Total distance ${r.distance}, estimated time ${r.duration}.`);
    onClose();
  };

  const handleDelete = (r: SavedRouteItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Remove saved route to ${r.destAddress}?`)) {
      onDeleteRoute(r.id);
      onSpeak(`Removed saved route to ${r.destAddress}.`);
    }
  };

  return (
    <div className="accessible-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="saved-routes-title">
      <div className="accessible-modal-card large-modal">
        <div className="modal-header">
          <div className="title-row">
            <Bookmark size={28} className="title-icon" aria-hidden="true" color="#1a73e8" />
            <h2 id="saved-routes-title">Saved Routes & Navigation Guides ({savedRoutes.length})</h2>
          </div>
          <button className="close-modal-btn" onClick={onClose} aria-label="Close saved routes">
            <X size={24} aria-hidden="true" />
          </button>
        </div>

        <div className="modal-body scrollable-content">
          {savedRoutes.length === 0 ? (
            <div className="empty-saved-routes">
              <Bookmark size={48} color="#9aa0a6" />
              <p>No saved routes yet.</p>
              <small>When you search any destination, click <strong>Save Route</strong> to store its distance, duration, and turn-by-turn guidance for instant access.</small>
            </div>
          ) : (
            <div className="saved-routes-list" role="list">
              {savedRoutes.map((r) => (
                <div key={r.id} className="saved-route-card" role="listitem">
                  <div className="route-card-main">
                    <div className="route-header-line">
                      <strong className="route-dest">{r.destAddress}</strong>
                      <span className="route-mode-pill">
                        <Footprints size={14} />
                        <span>{r.travelMode}</span>
                      </span>
                    </div>

                    <p className="route-start-sub">From: {r.startAddress}</p>

                    {/* Distance & Time Badges */}
                    <div className="route-metrics-row">
                      <span className="metric-pill dist-pill">
                        <Navigation size={14} />
                        <strong>{r.distance || "Distance N/A"}</strong>
                      </span>
                      <span className="metric-pill time-pill">
                        <Clock size={14} />
                        <strong>{r.duration || "Time N/A"}</strong>
                      </span>
                      <span className="metric-pill steps-pill">
                        <ListOrdered size={14} />
                        <span>{r.steps?.length || 0} Steps</span>
                      </span>
                    </div>

                    {/* Steps Preview */}
                    {r.steps && r.steps.length > 0 && (
                      <div className="route-guide-preview">
                        <span className="guide-preview-label">Guide Preview:</span>
                        <p className="guide-first-step">1. {r.steps[0].instruction} ({r.steps[0].distance})</p>
                      </div>
                    )}
                  </div>

                  <div className="route-card-actions">
                    <button
                      className="load-route-btn"
                      onClick={() => handleSelect(r)}
                      aria-label={`Start walking navigation to ${r.destAddress}. Distance ${r.distance}, duration ${r.duration}`}
                    >
                      <Navigation size={18} />
                      <span>Start Route</span>
                    </button>
                    <button
                      className="delete-route-btn"
                      onClick={(e) => handleDelete(r, e)}
                      aria-label={`Delete saved route to ${r.destAddress}`}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="primary-action-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
