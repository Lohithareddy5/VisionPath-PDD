import React, { useEffect } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView 
} from 'react-native';
import { 
  X, Volume2, Mic, MapPin, Eye, FileText, Crosshair, ShieldAlert 
} from 'lucide-react-native';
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

  const commandCategories = [
    {
      title: "Navigation & Places",
      icon: <MapPin size={20} color="#1a73e8" />,
      commands: [
        { phrase: "Take me home", desc: "Start walking navigation to your saved home location" },
        { phrase: "Navigate to nearest hospital", desc: "Find closest medical facility and start route" },
        { phrase: "Find an ATM / Pharmacy / Bus stop", desc: "Locate essential nearby amenities" }
      ]
    },
    {
      title: "AI Vision & Environment",
      icon: <Eye size={20} color="#0f9d58" />,
      commands: [
        { phrase: "What is in front of me?", desc: "Identifies objects and obstacles directly ahead" },
        { phrase: "Describe my surroundings", desc: "Full natural scene and environmental layout summary" }
      ]
    },
    {
      title: "Reading & Identification",
      icon: <FileText size={20} color="#9334e8" />,
      commands: [
        { phrase: "Read this", desc: "OCR text reader for medicine, menus, documents and signs" },
        { phrase: "Recognize currency", desc: "Identifies Indian Rupee note denomination (₹10 to ₹2000)" },
        { phrase: "What color is this?", desc: "Announces center object color with lighting details" },
        { phrase: "Find my water bottle / bag / keys", desc: "Directional audio & vibration guidance toward target" }
      ]
    },
    {
      title: "Assistance & Transit",
      icon: <Crosshair size={20} color="#ea8600" />,
      commands: [
        { phrase: "Road crossing", desc: "Checks traffic lights, zebra crossings, and approaching cars" },
        { phrase: "Indoor navigation", desc: "Scans QR landmarks at hospitals, airports, and malls" },
        { phrase: "Public transport", desc: "Reads bus numbers, train routes, and platform signs" }
      ]
    },
    {
      title: "Safety & Emergency",
      icon: <ShieldAlert size={20} color="#d93025" />,
      commands: [
        { phrase: "Emergency help / SOS", desc: "Sounds alarm, vibrates, broadcasts live GPS to contacts" },
        { phrase: "Call my caregiver", desc: "Pings designated caregiver with your live location" },
        { phrase: "I am okay", desc: "Cancels fall detection or accidental emergency countdown" }
      ]
    }
  ];

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <Mic size={22} color="#1a73e8" />
              <Text style={styles.titleText}>What Can I Do?</Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.speakAllBtn} onPress={() => onSpeak(t.whatCanIDo)}>
                <Volume2 size={16} color="#ffffff" />
                <Text style={styles.speakAllBtnText}>Read Aloud</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <X size={22} color="#5f6368" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Body */}
          <ScrollView style={styles.bodyScroll}>
            <Text style={styles.introText}>
              VisionGuide AI is voice-first. You can speak any of the following natural commands:
            </Text>

            {commandCategories.map((cat, idx) => (
              <View key={idx} style={styles.categoryCard}>
                <View style={styles.catHeader}>
                  {cat.icon}
                  <Text style={styles.catTitle}>{cat.title}</Text>
                </View>
                {cat.commands.map((cmd, cIdx) => (
                  <View key={cIdx} style={styles.cmdItem}>
                    <Text style={styles.cmdPhrase}>"{cmd.phrase}"</Text>
                    <Text style={styles.cmdDesc}>{cmd.desc}</Text>
                  </View>
                ))}
              </View>
            ))}
          </ScrollView>

          {/* Footer */}
          <TouchableOpacity style={styles.footerBtn} onPress={onClose}>
            <Text style={styles.footerBtnText}>Got it, Back to App</Text>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  speakAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a73e8',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  speakAllBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  closeBtn: {
    padding: 4,
  },
  bodyScroll: {
    marginVertical: 12,
  },
  introText: {
    fontSize: 13,
    color: '#5f6368',
    marginBottom: 12,
    lineHeight: 18,
  },
  categoryCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  catTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#202124',
  },
  cmdItem: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#f1f3f4',
  },
  cmdPhrase: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1a73e8',
  },
  cmdDesc: {
    fontSize: 11,
    color: '#5f6368',
    marginTop: 2,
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
