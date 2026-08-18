import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';
import { 
  Mic, HelpCircle, Settings, ShieldAlert, Wifi, WifiOff, Volume2, Globe, Bookmark 
} from 'lucide-react-native';
import type { AccessibilitySettings } from '../types/accessibility';

interface Props {
  settings: AccessibilitySettings;
  isOnline: boolean;
  isListening: boolean;
  savedRoutesCount: number;
  onOpenHelp: () => void;
  onOpenSettings: () => void;
  onOpenSos: () => void;
  onOpenSavedRoutes: () => void;
  onToggleVoiceAssistant: () => void;
  onRepeatInstruction: () => void;
}

export const AccessibleHeader: React.FC<Props> = ({
  settings,
  isOnline,
  isListening,
  savedRoutesCount,
  onOpenHelp,
  onOpenSettings,
  onOpenSos,
  onOpenSavedRoutes,
  onToggleVoiceAssistant,
  onRepeatInstruction
}) => {
  const isHighContrast = settings.highContrast;

  return (
    <View style={[
      styles.headerContainer, 
      isHighContrast ? styles.highContrastHeader : styles.standardHeader
    ]} accessible={true} accessibilityRole="header">
      
      {/* Top Branding & Status */}
      <View style={styles.brandingRow}>
        <View style={styles.titleContainer}>
          <Text style={[styles.titleText, isHighContrast && styles.highContrastText]}>
            VisionGuide <Text style={styles.aiBadge}>AI</Text>
          </Text>
        </View>

        <View style={styles.statusPillsRow}>
          <View style={[styles.statusPill, isOnline ? styles.onlinePill : styles.offlinePill]}>
            {isOnline ? (
              <Wifi size={12} color={isOnline ? '#0f9d58' : '#d93025'} />
            ) : (
              <WifiOff size={12} color="#d93025" />
            )}
            <Text style={[styles.statusText, isOnline ? styles.onlineText : styles.offlineText]}>
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>

          <View style={styles.langPill}>
            <Globe size={12} color="#1a73e8" />
            <Text style={styles.langText}>{settings.language.toUpperCase()}</Text>
          </View>
        </View>
      </View>

      {/* Quick Action Accessibility Buttons */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={onOpenHelp}
          accessible={true}
          accessibilityLabel="What can I do? Read available voice commands"
          accessibilityRole="button"
        >
          <HelpCircle size={20} color="#1a73e8" />
          <Text style={styles.btnLabel}>Help</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerBtn}
          onPress={onOpenSavedRoutes}
          accessible={true}
          accessibilityLabel={`Saved Routes. ${savedRoutesCount} saved`}
          accessibilityRole="button"
        >
          <Bookmark size={20} color="#1a73e8" />
          <Text style={styles.btnLabel}>
            Routes{savedRoutesCount > 0 ? ` (${savedRoutesCount})` : ''}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerBtn}
          onPress={onRepeatInstruction}
          accessible={true}
          accessibilityLabel="Repeat last instruction"
          accessibilityRole="button"
        >
          <Volume2 size={20} color="#0f9d58" />
          <Text style={styles.btnLabel}>Repeat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.micBtn, isListening && styles.micBtnActive]}
          onPress={onToggleVoiceAssistant}
          accessible={true}
          accessibilityLabel={isListening ? "Listening for command. Tap to stop." : "Voice Assistant. Tap to speak command."}
          accessibilityRole="button"
        >
          <Mic size={22} color={isListening ? "#ffffff" : "#1a73e8"} />
          <Text style={[styles.micLabel, isListening && styles.micLabelActive]}>
            {isListening ? "Listening" : "Voice"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerBtn}
          onPress={onOpenSettings}
          accessible={true}
          accessibilityLabel="Open accessibility settings"
          accessibilityRole="button"
        >
          <Settings size={20} color="#5f6368" />
          <Text style={styles.btnLabel}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.sosBtn}
          onPress={onOpenSos}
          accessible={true}
          accessibilityLabel="Emergency SOS button"
          accessibilityRole="button"
        >
          <ShieldAlert size={22} color="#ffffff" />
          <Text style={styles.sosLabel}>SOS</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: 12,
    paddingTop: Platform.OS === 'ios' ? 8 : 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    zIndex: 10,
  },
  standardHeader: {
    backgroundColor: '#ffffff',
    borderBottomColor: '#e0e0e0',
  },
  highContrastHeader: {
    backgroundColor: '#000000',
    borderBottomColor: '#FFFF00',
  },
  brandingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#202124',
    letterSpacing: -0.3,
  },
  highContrastText: {
    color: '#FFFF00',
  },
  aiBadge: {
    color: '#1a73e8',
    fontSize: 16,
    fontWeight: '700',
  },
  statusPillsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  onlinePill: {
    backgroundColor: '#e6f4ea',
  },
  offlinePill: {
    backgroundColor: '#fce8e6',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  onlineText: {
    color: '#137333',
  },
  offlineText: {
    color: '#c5221f',
  },
  langPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  langText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1a73e8',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 8,
  },
  btnLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#3c4043',
    marginTop: 2,
  },
  micBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#e8f0fe',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d2e3fc',
  },
  micBtnActive: {
    backgroundColor: '#0f9d58',
    borderColor: '#0f9d58',
  },
  micLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1a73e8',
    marginTop: 2,
  },
  micLabelActive: {
    color: '#ffffff',
  },
  sosBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d93025',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  sosLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#ffffff',
    marginTop: 2,
  },
});
