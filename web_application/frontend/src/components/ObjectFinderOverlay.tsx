import React from 'react';
import { Crosshair, ArrowLeft, ArrowUp, ArrowRight, X } from 'lucide-react';
import type { ObjectFinderTarget, SpatialSector } from '../types/accessibility';

interface Props {
  target: ObjectFinderTarget | null;
  direction?: SpatialSector;
  distanceMeters?: number;
  isFound: boolean;
  onCancel: () => void;
}

export const ObjectFinderOverlay: React.FC<Props> = ({
  target,
  direction,
  distanceMeters,
  isFound,
  onCancel
}) => {
  if (!target || !target.isActive) return null;

  return (
    <div className="object-finder-hud" role="region" aria-live="assertive" aria-label={`Object Finder searching for ${target.friendlyName}`}>
      <div className="finder-card">
        <div className="finder-top">
          <div className="finder-target-info">
            <Crosshair size={24} className="spin-slow" color="#1a73e8" />
            <div>
              <span className="finder-label">Searching for target:</span>
              <strong className="finder-name">{target.friendlyName}</strong>
            </div>
          </div>
          <button className="finder-close-btn" onClick={onCancel} aria-label="Cancel object search">
            <X size={22} />
          </button>
        </div>

        {isFound ? (
          <div className="finder-guidance found-state">
            <div className="direction-icon-wrapper">
              {direction === 'left' && <ArrowLeft size={36} color="#0f9d58" />}
              {direction === 'ahead' && <ArrowUp size={36} color="#0f9d58" />}
              {direction === 'right' && <ArrowRight size={36} color="#0f9d58" />}
            </div>
            <div className="guidance-text-box">
              <span className="found-tag">TARGET LOCATED</span>
              <strong className="distance-info">
                {distanceMeters?.toFixed(1)} meters ({direction?.toUpperCase()})
              </strong>
            </div>
          </div>
        ) : (
          <div className="finder-guidance searching-state">
            <p>Pan your camera slowly around the room...</p>
          </div>
        )}
      </div>
    </div>
  );
};
