import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Mic, X, Sparkles, Volume2 } from 'lucide-react-native';
import type { LanguageCode } from '../types/accessibility';
import { translations } from '../i18n/translations';

interface Props {
  isListening: boolean;
  transcript: string;
  assistantResponse: string;
  language: LanguageCode;
  onClose: () => void;
  onExecuteSample: (cmd: string) => void;
}

export const VoiceAssistantOverlay: React.FC<Props> = ({
  isListening,
  transcript,
  assistantResponse,
  language,
  onClose,
  onExecuteSample
}) => {
  const t = translations[language] || translations.en;

  if (!isListening && !transcript && !assistantResponse) return null;

  return (
    <View style={styles.overlayContainer}>
      <View style={styles.card}>
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.indicatorRow}>
            <View style={[styles.pulseDot, isListening && styles.pulseDotActive]} />
            <Mic size={20} color={isListening ? "#0f9d58" : "#1a73e8"} />
            <Text style={styles.headerTitle}>
              {isListening ? t.listening : "VisionGuide Assistant"}
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <X size={18} color="#5f6368" />
          </TouchableOpacity>
        </View>

        {/* Transcript */}
        {transcript ? (
          <View style={styles.transcriptBox}>
            <Text style={styles.transcriptLabel}>You said:</Text>
            <Text style={styles.transcriptText}>"{transcript}"</Text>
          </View>
        ) : isListening ? (
          <View style={styles.listeningHint}>
            <Text style={styles.wakeWordText}>{t.wakeWordPrompt}</Text>
            <View style={styles.chipsRow}>
              {["Take me home", "What is in front of me?", "Find an ATM", "Read this"].map((cmd, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.quickChip}
                  onPress={() => onExecuteSample(cmd)}
                >
                  <Sparkles size={10} color="#1a73e8" />
                  <Text style={styles.chipText}>{cmd}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {/* Response */}
        {assistantResponse ? (
          <View style={styles.responseBox}>
            <Volume2 size={16} color="#0f9d58" />
            <Text style={styles.responseText}>{assistantResponse}</Text>
          </View>
        ) : null}

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlayContainer: {
    position: 'absolute',
    top: 90,
    left: 12,
    right: 12,
    zIndex: 99,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1a73e8',
  },
  pulseDotActive: {
    backgroundColor: '#0f9d58',
  },
  headerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#202124',
  },
  closeBtn: {
    padding: 4,
  },
  transcriptBox: {
    backgroundColor: '#f8f9fa',
    padding: 8,
    borderRadius: 8,
  },
  transcriptLabel: {
    fontSize: 10,
    color: '#5f6368',
    fontWeight: '600',
  },
  transcriptText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1a73e8',
    marginTop: 2,
  },
  listeningHint: {
    marginTop: 4,
  },
  wakeWordText: {
    fontSize: 11,
    color: '#5f6368',
    fontStyle: 'italic',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  quickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 4,
  },
  chipText: {
    fontSize: 11,
    color: '#1a73e8',
    fontWeight: '600',
  },
  responseBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#e6f4ea',
    padding: 8,
    borderRadius: 8,
    marginTop: 6,
    gap: 6,
  },
  responseText: {
    fontSize: 12,
    color: '#137333',
    fontWeight: '600',
    flex: 1,
  },
});
