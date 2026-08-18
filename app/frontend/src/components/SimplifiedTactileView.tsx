import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Mic, Eye, FileText, ShieldAlert, Navigation } from 'lucide-react-native';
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
    <View style={styles.container}>
      <View style={styles.grid}>
        
        {/* Quadrant 1: Voice Command */}
        <TouchableOpacity
          style={[styles.quadrant, styles.quadVoice, isListening && styles.quadVoiceActive]}
          onPress={() => handleTouch(onTriggerVoice)}
          accessible={true}
          accessibilityLabel={isListening ? "Listening. Tap to finish command" : "Quadrant 1: Voice Command. Tap to speak"}
        >
          <Mic size={48} color="#ffffff" />
          <Text style={styles.quadTitle}>{isListening ? "Listening..." : "1. Voice Command"}</Text>
          <Text style={styles.quadSub}>Tap and speak anything</Text>
        </TouchableOpacity>

        {/* Quadrant 2: Describe Surroundings */}
        <TouchableOpacity
          style={[styles.quadrant, styles.quadDescribe]}
          onPress={() => handleTouch(onDescribeSurroundings)}
          accessible={true}
          accessibilityLabel="Quadrant 2: Describe Surroundings. Tap to hear what is in front of you"
        >
          <Eye size={48} color="#ffffff" />
          <Text style={styles.quadTitle}>2. Describe Scene</Text>
          <Text style={styles.quadSub}>What is around you</Text>
        </TouchableOpacity>

        {/* Quadrant 3: Read Text / OCR */}
        <TouchableOpacity
          style={[styles.quadrant, styles.quadRead]}
          onPress={() => handleTouch(onReadText)}
          accessible={true}
          accessibilityLabel="Quadrant 3: Read Text. Tap to read medicine, books, signs, menus"
        >
          <FileText size={48} color="#ffffff" />
          <Text style={styles.quadTitle}>3. Read Text</Text>
          <Text style={styles.quadSub}>Scan signs & documents</Text>
        </TouchableOpacity>

        {/* Quadrant 4: Emergency SOS */}
        <TouchableOpacity
          style={[styles.quadrant, styles.quadSos]}
          onPress={() => handleTouch(onTriggerSos)}
          accessible={true}
          accessibilityLabel="Quadrant 4: Emergency SOS. Tap to sound alarm and send help alert"
        >
          <ShieldAlert size={48} color="#ffffff" />
          <Text style={styles.quadTitle}>4. Emergency SOS</Text>
          <Text style={styles.quadSub}>Send alert & siren</Text>
        </TouchableOpacity>

      </View>

      <TouchableOpacity
        style={styles.exitBtn}
        onPress={onToggleNormalUi}
        accessible={true}
        accessibilityLabel="Switch back to standard camera and map view"
      >
        <Navigation size={18} color="#ffffff" />
        <Text style={styles.exitBtnText}>Switch to Map & Camera View</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 8,
  },
  grid: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quadrant: {
    width: '48.5%',
    height: '47%',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  quadVoice: {
    backgroundColor: '#1a73e8',
  },
  quadVoiceActive: {
    backgroundColor: '#0f9d58',
  },
  quadDescribe: {
    backgroundColor: '#188038',
  },
  quadRead: {
    backgroundColor: '#9334e8',
  },
  quadSos: {
    backgroundColor: '#d93025',
  },
  quadTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#ffffff',
    marginTop: 8,
    textAlign: 'center',
  },
  quadSub: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
    textAlign: 'center',
  },
  exitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3c4043',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
    gap: 6,
  },
  exitBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
});
