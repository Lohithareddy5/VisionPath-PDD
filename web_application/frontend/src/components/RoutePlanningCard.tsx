import React, { useState } from 'react';
import { 
  Footprints, Car, Train, Navigation, Bookmark, X, Clock, 
  ChevronDown, ChevronUp, Volume2, CheckCircle2, ArrowRight, ArrowLeft, ArrowUp 
} from 'lucide-react';

interface Props {
  originAddress: string;
  destAddress: string;
  distanceText: string;
  durationText: string;
  travelMode: 'WALKING' | 'DRIVING' | 'TRANSIT';
  steps: {
    instruction: string;
    distance: string;
    duration: string;
  }[];
  isSaved: boolean;
  onSetTravelMode: (mode: 'WALKING' | 'DRIVING' | 'TRANSIT') => void;
  onStartNavigation: () => void;
  onSaveRoute: () => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const RoutePlanningCard: React.FC<Props> = ({
  originAddress,
  destAddress,
  distanceText,
  durationText,
  travelMode,
  steps,
  isSaved,
  onSetTravelMode,
  onStartNavigation,
  onSaveRoute,
  onClose,
  onSpeak
}) => {
  const [showFullGuide, setShowFullGuide] = useState(true);

  const getStepIcon = (instruction: string) => {
    const text = instruction.toLowerCase();
    if (text.includes('left')) return <ArrowLeft size={18} color="#1a73e8" />;
    if (text.includes('right')) return <ArrowRight size={18} color="#1a73e8" />;
    if (text.includes('arrive') || text.includes('destination')) return <CheckCircle2 size={18} color="#0f9d58" />;
    return <ArrowUp size={18} color="#1a73e8" />;
  };

  const readWholeGuideAloud = () => {
    const summary = `Walking route to ${destAddress}. Total distance ${distanceText}, estimated time ${durationText}. Here are the ${steps.length} navigation steps: ` +
      steps.map((s, idx) => `Step ${idx + 1}: ${s.instruction} for ${s.distance}`).join('. ');
    onSpeak(summary);
  };

  return (
    <div className="route-planning-card" role="region" aria-label="Route Overview and Navigation Guide">
      
      {/* Header with Destination & Close */}
      <div className="route-plan-header">
        <div className="route-plan-title-block">
          <span className="route-plan-tag">WALKING ROUTE CALCULATED</span>
          <h2 className="route-dest-heading" title={destAddress}>{destAddress}</h2>
          <p className="route-origin-sub">From: {originAddress || "Current GPS Location"}</p>
        </div>
        <button className="plan-close-btn" onClick={onClose} aria-label="Close route overview">
          <X size={22} />
        </button>
      </div>

      {/* Travel Mode Selector */}
      <div className="travel-mode-tabs" role="tablist" aria-label="Select Travel Mode">
        <button
          className={`mode-tab ${travelMode === 'WALKING' ? 'active' : ''}`}
          onClick={() => onSetTravelMode('WALKING')}
          role="tab"
          aria-selected={travelMode === 'WALKING'}
        >
          <Footprints size={18} />
          <span>Walking</span>
        </button>
        <button
          className={`mode-tab ${travelMode === 'TRANSIT' ? 'active' : ''}`}
          onClick={() => onSetTravelMode('TRANSIT')}
          role="tab"
          aria-selected={travelMode === 'TRANSIT'}
        >
          <Train size={18} />
          <span>Transit</span>
        </button>
        <button
          className={`mode-tab ${travelMode === 'DRIVING' ? 'active' : ''}`}
          onClick={() => onSetTravelMode('DRIVING')}
          role="tab"
          aria-selected={travelMode === 'DRIVING'}
        >
          <Car size={18} />
          <span>Driving</span>
        </button>
      </div>

      {/* Key Metrics: Distance & Estimated Time */}
      <div className="route-metrics-hero" aria-label={`Distance: ${distanceText}, Time: ${durationText}`}>
        <div className="metric-box metric-dist">
          <Navigation size={22} className="metric-icon" />
          <div className="metric-content">
            <span className="metric-label">DISTANCE</span>
            <strong className="metric-val">{distanceText || "Calculating..."}</strong>
          </div>
        </div>

        <div className="metric-box metric-time">
          <Clock size={22} className="metric-icon" />
          <div className="metric-content">
            <span className="metric-label">ESTIMATED TIME</span>
            <strong className="metric-val">{durationText || "Calculating..."}</strong>
          </div>
        </div>
      </div>

      {/* Primary Actions: Start Navigation & Save Route */}
      <div className="route-primary-actions">
        <button
          className="start-nav-primary-btn"
          onClick={onStartNavigation}
          aria-label={`Start walking navigation to ${destAddress}. Total distance ${distanceText}, estimated time ${durationText}`}
        >
          <Navigation size={22} />
          <span>Start Walking Navigation</span>
        </button>

        <button
          className={`save-route-primary-btn ${isSaved ? 'saved' : ''}`}
          onClick={onSaveRoute}
          aria-label={isSaved ? "Route is saved" : "Save Route with distance, time and navigation guide"}
          title="Save Route"
        >
          <Bookmark size={20} />
          <span>{isSaved ? "Saved ✓" : "Save Route"}</span>
        </button>
      </div>

      {/* Turn-by-Turn Route Navigation Guide */}
      <div className="route-guide-section">
        <div className="guide-section-header">
          <button 
            className="toggle-guide-btn" 
            onClick={() => setShowFullGuide(!showFullGuide)}
            aria-expanded={showFullGuide}
            aria-label="Toggle step-by-step navigation guide list"
          >
            <span className="guide-title">
              Route Navigation Guide ({steps.length} Steps)
            </span>
            {showFullGuide ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
          </button>

          <button
            className="read-guide-btn"
            onClick={readWholeGuideAloud}
            aria-label="Read complete step-by-step guide aloud"
            title="Read Guide Aloud"
          >
            <Volume2 size={18} />
            <span>Read Guide</span>
          </button>
        </div>

        {showFullGuide && (
          <div className="guide-steps-list" role="list" aria-label="Turn by turn steps">
            {steps.map((step, idx) => (
              <div 
                key={idx} 
                className="guide-step-item" 
                role="listitem"
                tabIndex={0}
                aria-label={`Step ${idx + 1}: ${step.instruction}, distance ${step.distance}`}
              >
                <span className="step-number-badge">{idx + 1}</span>
                <div className="step-icon-col">
                  {getStepIcon(step.instruction)}
                </div>
                <div className="step-text-col">
                  <p className="step-instruction-text">{step.instruction}</p>
                  <span className="step-dist-text">{step.distance}</span>
                </div>
                <button
                  className="step-speak-btn"
                  onClick={() => onSpeak(`Step ${idx + 1}: ${step.instruction} for ${step.distance}`)}
                  aria-label={`Speak step ${idx + 1}`}
                  title="Read step"
                >
                  <Volume2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
