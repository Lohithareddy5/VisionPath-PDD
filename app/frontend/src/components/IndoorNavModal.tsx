import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView, TextInput 
} from 'react-native';
import { 
  QrCode, MapPin, Navigation, X, ArrowRight, Building, Search, Volume2 
} from 'lucide-react-native';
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

  const handleSearchCode = () => {
    if (!searchCode) return;
    const found = IndoorNavigationService.lookupLandmark(searchCode);
    if (found) {
      handleSelect(found);
    } else {
      onSpeak(`Landmark code ${searchCode} not found.`);
    }
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <QrCode size={22} color="#1a73e8" />
              <Text style={styles.titleText}>Indoor & QR Navigation</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={22} color="#5f6368" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView style={styles.bodyScroll}>
            
            {/* Search Input */}
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                placeholder="Enter QR Code (e.g. HOSP-ENTRANCE)"
                value={searchCode}
                onChangeText={setSearchCode}
                onSubmitEditing={handleSearchCode}
              />
              <TouchableOpacity style={styles.searchBtn} onPress={handleSearchCode}>
                <Search size={16} color="#ffffff" />
              </TouchableOpacity>
            </View>

            {selectedLandmark ? (
              <View style={styles.selectedView}>
                <View style={styles.landmarkHero}>
                  <Building size={24} color="#1a73e8" />
                  <View style={styles.heroText}>
                    <Text style={styles.landmarkName}>{selectedLandmark.name}</Text>
                    <Text style={styles.landmarkSub}>{selectedLandmark.building} • {selectedLandmark.floor}</Text>
                  </View>
                </View>

                <Text style={styles.landmarkDesc}>{selectedLandmark.description}</Text>

                {activeStepInstruction && (
                  <View style={styles.activeStepBox}>
                    <Navigation size={18} color="#0f9d58" />
                    <Text style={styles.activeStepText}>{activeStepInstruction}</Text>
                    <TouchableOpacity onPress={() => onSpeak(activeStepInstruction)}>
                      <Volume2 size={16} color="#0f9d58" />
                    </TouchableOpacity>
                  </View>
                )}

                <Text style={styles.destHeader}>Where would you like to go inside?</Text>
                
                <View style={styles.destList}>
                  {selectedLandmark.directionsToAdjacent?.map((adj, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.destItem}
                      onPress={() => handleStartDirection(adj.destination, adj.instructions)}
                    >
                      <View style={styles.destInfo}>
                        <Text style={styles.destName}>{adj.destination}</Text>
                        <Text style={styles.destInst}>{adj.instructions}</Text>
                      </View>
                      <ArrowRight size={18} color="#1a73e8" />
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={styles.backBtn} onPress={() => setSelectedLandmark(null)}>
                  <Text style={styles.backBtnText}>← Select Another Venue</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.listSection}>
                <Text style={styles.sectionHeader}>Registered Venues & Landmarks:</Text>
                {allLandmarks.map((lm) => (
                  <TouchableOpacity
                    key={lm.id}
                    style={styles.landmarkCard}
                    onPress={() => handleSelect(lm)}
                  >
                    <MapPin size={20} color="#1a73e8" />
                    <View style={styles.cardInfo}>
                      <Text style={styles.cardName}>{lm.name}</Text>
                      <Text style={styles.cardSub}>{lm.building} ({lm.floor})</Text>
                    </View>
                    <View style={styles.codePill}>
                      <Text style={styles.codeText}>{lm.code}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

          </ScrollView>

          {/* Footer */}
          <TouchableOpacity style={styles.footerBtn} onPress={onClose}>
            <Text style={styles.footerBtnText}>Done</Text>
          </TouchableOpacity>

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
    maxHeight: '85%',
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
  searchRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#f1f3f4',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  searchBtn: {
    backgroundColor: '#1a73e8',
    borderRadius: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedView: {
    gap: 10,
  },
  landmarkHero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  heroText: {
    flex: 1,
  },
  landmarkName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#202124',
  },
  landmarkSub: {
    fontSize: 12,
    color: '#5f6368',
  },
  landmarkDesc: {
    fontSize: 13,
    color: '#3c4043',
    lineHeight: 18,
  },
  activeStepBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f4ea',
    padding: 10,
    borderRadius: 10,
    gap: 8,
  },
  activeStepText: {
    flex: 1,
    fontSize: 13,
    color: '#137333',
    fontWeight: '600',
  },
  destHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#202124',
    marginTop: 6,
  },
  destList: {
    gap: 8,
  },
  destItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  destInfo: {
    flex: 1,
  },
  destName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#202124',
  },
  destInst: {
    fontSize: 11,
    color: '#5f6368',
    marginTop: 2,
  },
  backBtn: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  backBtnText: {
    fontSize: 13,
    color: '#1a73e8',
    fontWeight: '700',
  },
  listSection: {
    gap: 8,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '800',
    color: '#5f6368',
    marginBottom: 4,
  },
  landmarkCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 10,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 13,
    fontWeight: '700',
    color: '#202124',
  },
  cardSub: {
    fontSize: 11,
    color: '#5f6368',
  },
  codePill: {
    backgroundColor: '#e8eaed',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  codeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#5f6368',
  },
  footerBtn: {
    backgroundColor: '#1a73e8',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  footerBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
});
