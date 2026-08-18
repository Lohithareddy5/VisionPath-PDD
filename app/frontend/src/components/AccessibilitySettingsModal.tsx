import React from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView, Switch 
} from 'react-native';
import { 
  X, Sliders, Volume2, Globe, Eye, Vibrate, Check 
} from 'lucide-react-native';
import type { AccessibilitySettings, LanguageCode } from '../types/accessibility';
import { OfflineStorageService } from '../services/OfflineStorageService';
import { translations } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  settings: AccessibilitySettings;
  onUpdateSettings: (newSettings: AccessibilitySettings) => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const AccessibilitySettingsModal: React.FC<Props> = ({
  isOpen,
  settings,
  onUpdateSettings,
  onClose,
  onSpeak
}) => {
  const languages: { code: LanguageCode; label: string; native: string }[] = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
    { code: 'ml', label: 'Malayalam', native: 'മലയാളം' },
    { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ' }
  ];

  const handleLanguageChange = (lang: LanguageCode) => {
    const updated = { ...settings, language: lang };
    onUpdateSettings(updated);
    OfflineStorageService.saveSettings(updated);
    const t = translations[lang] || translations.en;
    onSpeak(t.settingsSaved);
  };

  const handleChange = (key: keyof AccessibilitySettings, value: any) => {
    const updated = { ...settings, [key]: value };
    onUpdateSettings(updated);
    OfflineStorageService.saveSettings(updated);
  };

  const handleSpeedTest = (speed: number) => {
    handleChange('speechRate', speed);
    onSpeak(`Speech speed set to ${speed}x`);
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <Sliders size={22} color="#1a73e8" />
              <Text style={styles.titleText}>Settings & Accessibility</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={22} color="#5f6368" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView style={styles.bodyScroll}>
            
            {/* 1. Language Selection */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Globe size={18} color="#1a73e8" />
                <Text style={styles.sectionTitle}>Voice Language (भाषा / மொழி / భాష)</Text>
              </View>
              <View style={styles.langGrid}>
                {languages.map((l) => (
                  <TouchableOpacity
                    key={l.code}
                    style={[styles.langCard, settings.language === l.code && styles.langCardActive]}
                    onPress={() => handleLanguageChange(l.code)}
                  >
                    <Text style={[styles.langNative, settings.language === l.code && styles.langNativeActive]}>
                      {l.native}
                    </Text>
                    <Text style={[styles.langLabel, settings.language === l.code && styles.langLabelActive]}>
                      {l.label}
                    </Text>
                    {settings.language === l.code && <Check size={14} color="#1a73e8" />}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 2. Speech Speed */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Volume2 size={18} color="#0f9d58" />
                <Text style={styles.sectionTitle}>Speech Speed ({settings.speechRate}x)</Text>
              </View>
              <View style={styles.pillGroup}>
                {[0.8, 1.0, 1.3, 1.6].map((spd) => (
                  <TouchableOpacity
                    key={spd}
                    style={[styles.pillBtn, settings.speechRate === spd && styles.pillBtnActive]}
                    onPress={() => handleSpeedTest(spd)}
                  >
                    <Text style={[styles.pillBtnText, settings.speechRate === spd && styles.pillBtnTextActive]}>
                      {spd}x {spd === 1.0 ? '(Normal)' : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 3. Obstacle Alert Distance */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Eye size={18} color="#ea8600" />
                <Text style={styles.sectionTitle}>Obstacle Alert Distance ({settings.warningDistance}m)</Text>
              </View>
              <View style={styles.pillGroup}>
                {[1.5, 2.0, 3.0, 5.0].map((dist) => (
                  <TouchableOpacity
                    key={dist}
                    style={[styles.pillBtn, settings.warningDistance === dist && styles.pillBtnActive]}
                    onPress={() => handleChange('warningDistance', dist)}
                  >
                    <Text style={[styles.pillBtnText, settings.warningDistance === dist && styles.pillBtnTextActive]}>
                      {dist}m
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 4. Vibration Intensity */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Vibrate size={18} color="#9334e8" />
                <Text style={styles.sectionTitle}>Vibration Intensity ({settings.vibrationIntensity.toUpperCase()})</Text>
              </View>
              <View style={styles.pillGroup}>
                {(['high', 'medium', 'low', 'off'] as const).map((intensity) => (
                  <TouchableOpacity
                    key={intensity}
                    style={[styles.pillBtn, settings.vibrationIntensity === intensity && styles.pillBtnActive]}
                    onPress={() => handleChange('vibrationIntensity', intensity)}
                  >
                    <Text style={[styles.pillBtnText, settings.vibrationIntensity === intensity && styles.pillBtnTextActive]}>
                      {intensity.charAt(0).toUpperCase() + intensity.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* 5. Visual Toggles */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Eye size={18} color="#d93025" />
                <Text style={styles.sectionTitle}>Visual Layout & Modes</Text>
              </View>
              
              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.toggleLabel}>High Contrast Theme</Text>
                  <Text style={styles.toggleSub}>Black and vivid yellow colors</Text>
                </View>
                <Switch
                  value={settings.highContrast}
                  onValueChange={(val) => handleChange('highContrast', val)}
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.toggleLabel}>Large Text Mode</Text>
                  <Text style={styles.toggleSub}>Increases font sizes</Text>
                </View>
                <Switch
                  value={settings.largeText}
                  onValueChange={(val) => handleChange('largeText', val)}
                />
              </View>

              <View style={styles.toggleRow}>
                <View style={styles.toggleTextCol}>
                  <Text style={styles.toggleLabel}>Simplified 4-Quadrant UI</Text>
                  <Text style={styles.toggleSub}>Pure tactile mode for blind navigation</Text>
                </View>
                <Switch
                  value={settings.simplifiedUi}
                  onValueChange={(val) => handleChange('simplifiedUi', val)}
                />
              </View>
            </View>

          </ScrollView>

          {/* Footer */}
          <TouchableOpacity style={styles.footerBtn} onPress={onClose}>
            <Text style={styles.footerBtnText}>Save & Close</Text>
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
  section: {
    marginBottom: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#202124',
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  langCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#dadce0',
    alignItems: 'center',
  },
  langCardActive: {
    borderColor: '#1a73e8',
    backgroundColor: '#e8f0fe',
  },
  langNative: {
    fontSize: 14,
    fontWeight: '700',
    color: '#202124',
  },
  langNativeActive: {
    color: '#1a73e8',
  },
  langLabel: {
    fontSize: 11,
    color: '#5f6368',
    marginTop: 2,
  },
  langLabelActive: {
    color: '#1a73e8',
    fontWeight: '600',
  },
  pillGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  pillBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dadce0',
    alignItems: 'center',
  },
  pillBtnActive: {
    backgroundColor: '#1a73e8',
    borderColor: '#1a73e8',
  },
  pillBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5f6368',
  },
  pillBtnTextActive: {
    color: '#ffffff',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#e8eaed',
  },
  toggleTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  toggleLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#202124',
  },
  toggleSub: {
    fontSize: 11,
    color: '#5f6368',
    marginTop: 1,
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
