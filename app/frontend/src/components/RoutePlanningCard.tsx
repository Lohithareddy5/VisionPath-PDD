import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, ScrollView 
} from 'react-native';
import { 
  Footprints, Car, Train, Navigation, Bookmark, X, Clock, 
  ChevronDown, ChevronUp, Volume2, CheckCircle2, ArrowRight, ArrowLeft, ArrowUp 
} from 'lucide-react-native';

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
  const [showFullGuide, setShowFullGuide] = useState(false);

  const getStepIcon = (instruction: string) => {
    const text = instruction.toLowerCase();
    if (text.includes('left')) return <ArrowLeft size={16} color="#1a73e8" />;
    if (text.includes('right')) return <ArrowRight size={16} color="#1a73e8" />;
    if (text.includes('arrive') || text.includes('destination')) return <CheckCircle2 size={16} color="#0f9d58" />;
    return <ArrowUp size={16} color="#1a73e8" />;
  };

  const readWholeGuideAloud = () => {
    const summary = `Walking route to ${destAddress}. Total distance ${distanceText}, estimated time ${durationText}. Steps: ` +
      steps.map((s, idx) => `Step ${idx + 1}: ${s.instruction} for ${s.distance}`).join('. ');
    onSpeak(summary);
  };

  return (
    <View style={styles.cardContainer}>
      
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.tagText}>WALKING ROUTE CALCULATED</Text>
          <Text style={styles.destHeading} numberOfLines={1}>{destAddress}</Text>
          <Text style={styles.originSub} numberOfLines={1}>From: {originAddress || "Current GPS Location"}</Text>
        </View>
        <TouchableOpacity style={styles.closeBtn} onPress={onClose} accessibilityLabel="Close route card">
          <X size={20} color="#5f6368" />
        </TouchableOpacity>
      </View>

      {/* Mode Selector */}
      <View style={styles.tabsRow}>
        <TouchableOpacity
          style={[styles.modeTab, travelMode === 'WALKING' && styles.modeTabActive]}
          onPress={() => onSetTravelMode('WALKING')}
        >
          <Footprints size={16} color={travelMode === 'WALKING' ? '#ffffff' : '#5f6368'} />
          <Text style={[styles.modeTabText, travelMode === 'WALKING' && styles.modeTabTextActive]}>Walking</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeTab, travelMode === 'TRANSIT' && styles.modeTabActive]}
          onPress={() => onSetTravelMode('TRANSIT')}
        >
          <Train size={16} color={travelMode === 'TRANSIT' ? '#ffffff' : '#5f6368'} />
          <Text style={[styles.modeTabText, travelMode === 'TRANSIT' && styles.modeTabTextActive]}>Transit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeTab, travelMode === 'DRIVING' && styles.modeTabActive]}
          onPress={() => onSetTravelMode('DRIVING')}
        >
          <Car size={16} color={travelMode === 'DRIVING' ? '#ffffff' : '#5f6368'} />
          <Text style={[styles.modeTabText, travelMode === 'DRIVING' && styles.modeTabTextActive]}>Driving</Text>
        </TouchableOpacity>
      </View>

      {/* Metrics Row */}
      <View style={styles.metricsRow}>
        <View style={styles.metricBox}>
          <Navigation size={18} color="#1a73e8" />
          <View>
            <Text style={styles.metricLabel}>DISTANCE</Text>
            <Text style={styles.metricVal}>{distanceText || "Calculating..."}</Text>
          </View>
        </View>

        <View style={styles.metricBox}>
          <Clock size={18} color="#ea8600" />
          <View>
            <Text style={styles.metricLabel}>ESTIMATED TIME</Text>
            <Text style={styles.metricVal}>{durationText || "Calculating..."}</Text>
          </View>
        </View>
      </View>

      {/* Primary Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.startBtn} onPress={onStartNavigation}>
          <Navigation size={18} color="#ffffff" />
          <Text style={styles.startBtnText}>Start Walking</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.saveBtn, isSaved && styles.saveBtnSaved]} onPress={onSaveRoute}>
          <Bookmark size={18} color={isSaved ? "#ffffff" : "#1a73e8"} />
          <Text style={[styles.saveBtnText, isSaved && styles.saveBtnTextSaved]}>
            {isSaved ? "Saved ✓" : "Save"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Guide Toggle */}
      <View style={styles.guideHeaderRow}>
        <TouchableOpacity style={styles.toggleGuideBtn} onPress={() => setShowFullGuide(!showFullGuide)}>
          <Text style={styles.guideTitle}>Route Steps ({steps.length})</Text>
          {showFullGuide ? <ChevronUp size={18} color="#1a73e8" /> : <ChevronDown size={18} color="#1a73e8" />}
        </TouchableOpacity>

        <TouchableOpacity style={styles.speakGuideBtn} onPress={readWholeGuideAloud}>
          <Volume2 size={16} color="#0f9d58" />
          <Text style={styles.speakGuideText}>Read Guide</Text>
        </TouchableOpacity>
      </View>

      {/* Steps List */}
      {showFullGuide && (
        <ScrollView style={styles.stepsList} nestedScrollEnabled={true}>
          {steps.map((step, idx) => (
            <View key={idx} style={styles.stepItem}>
              <Text style={styles.stepNum}>{idx + 1}</Text>
              <View style={styles.stepIcon}>{getStepIcon(step.instruction)}</View>
              <View style={styles.stepInfo}>
                <Text style={styles.stepText}>{step.instruction}</Text>
                <Text style={styles.stepDist}>{step.distance}</Text>
              </View>
              <TouchableOpacity
                onPress={() => onSpeak(`Step ${idx + 1}: ${step.instruction} for ${step.distance}`)}
                style={styles.stepSpeak}
              >
                <Volume2 size={16} color="#1a73e8" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 14,
    margin: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  tagText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#1a73e8',
    letterSpacing: 0.5,
  },
  destHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#202124',
    marginTop: 2,
  },
  originSub: {
    fontSize: 12,
    color: '#5f6368',
    marginTop: 2,
  },
  closeBtn: {
    padding: 4,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  modeTab: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f3f4',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  modeTabActive: {
    backgroundColor: '#1a73e8',
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#5f6368',
  },
  modeTabTextActive: {
    color: '#ffffff',
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  metricBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 8,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: '700',
    color: '#5f6368',
  },
  metricVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#202124',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  startBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a73e8',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  startBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f0fe',
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    borderWidth: 1,
    borderColor: '#d2e3fc',
  },
  saveBtnSaved: {
    backgroundColor: '#0f9d58',
    borderColor: '#0f9d58',
  },
  saveBtnText: {
    color: '#1a73e8',
    fontSize: 13,
    fontWeight: '700',
  },
  saveBtnTextSaved: {
    color: '#ffffff',
  },
  guideHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f1f3f4',
  },
  toggleGuideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  guideTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a73e8',
  },
  speakGuideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  speakGuideText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0f9d58',
  },
  stepsList: {
    maxHeight: 160,
    marginTop: 8,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
    gap: 8,
  },
  stepNum: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5f6368',
    width: 16,
  },
  stepIcon: {
    width: 20,
    alignItems: 'center',
  },
  stepInfo: {
    flex: 1,
  },
  stepText: {
    fontSize: 12,
    color: '#202124',
    fontWeight: '500',
  },
  stepDist: {
    fontSize: 11,
    color: '#5f6368',
  },
  stepSpeak: {
    padding: 4,
  },
});
