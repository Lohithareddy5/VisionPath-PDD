import React from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView, ActivityIndicator 
} from 'react-native';
import { 
  FileText, Volume2, X, RotateCcw, Tag 
} from 'lucide-react-native';
import type { OCRResult } from '../types/accessibility';

interface Props {
  isOpen: boolean;
  ocrResult: OCRResult | null;
  isLoading: boolean;
  onClose: () => void;
  onReadAloud: () => void;
  onScanAgain: () => void;
}

export const OCRResultModal: React.FC<Props> = ({
  isOpen,
  ocrResult,
  isLoading,
  onClose,
  onReadAloud,
  onScanAgain
}) => {
  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <FileText size={22} color="#1a73e8" />
              <Text style={styles.titleText}>Text & Document Reader</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={22} color="#5f6368" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView style={styles.bodyScroll}>
            {isLoading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#1a73e8" />
                <Text style={styles.loadingText}>Extracting text from camera frame using OCR...</Text>
              </View>
            ) : ocrResult && ocrResult.cleanText ? (
              <View style={styles.contentBox}>
                {ocrResult.detectedType && ocrResult.detectedType !== 'generic' && (
                  <View style={styles.typeBadge}>
                    <Tag size={12} color="#1a73e8" />
                    <Text style={styles.typeBadgeText}>Detected: {ocrResult.detectedType.toUpperCase()}</Text>
                  </View>
                )}
                <View style={styles.textArea}>
                  {ocrResult.blocks.map((block, idx) => (
                    <Text key={idx} style={styles.blockLine}>{block}</Text>
                  ))}
                </View>
              </View>
            ) : (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyTitle}>No readable text detected in current frame.</Text>
                <Text style={styles.emptySub}>Ensure the text is well-lit and held steady in front of camera.</Text>
              </View>
            )}
          </ScrollView>

          {/* Footer */}
          <View style={styles.footer}>
            {ocrResult && ocrResult.cleanText ? (
              <TouchableOpacity style={styles.primaryBtn} onPress={onReadAloud}>
                <Volume2 size={18} color="#ffffff" />
                <Text style={styles.primaryBtnText}>Read Aloud</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity style={styles.secondaryBtn} onPress={onScanAgain}>
              <RotateCcw size={16} color="#5f6368" />
              <Text style={styles.secondaryBtnText}>Scan Again</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 16,
    maxHeight: '80%',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f3f4',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#202124',
  },
  closeBtn: {
    padding: 4,
  },
  bodyScroll: {
    marginVertical: 12,
  },
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: '#5f6368',
    textAlign: 'center',
  },
  contentBox: {
    gap: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    alignSelf: 'flex-start',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    gap: 4,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1a73e8',
  },
  textArea: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  blockLine: {
    fontSize: 14,
    color: '#202124',
    marginBottom: 6,
    lineHeight: 20,
  },
  emptyBox: {
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5f6368',
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 12,
    color: '#80868b',
    textAlign: 'center',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryBtn: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a73e8',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f3f4',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 6,
  },
  secondaryBtnText: {
    color: '#3c4043',
    fontSize: 13,
    fontWeight: '700',
  },
});
