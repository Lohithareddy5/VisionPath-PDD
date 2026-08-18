import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal 
} from 'react-native';
import { 
  ShieldAlert, VolumeX, Volume2, PhoneCall, CheckCircle, MapPin 
} from 'lucide-react-native';
import type { EmergencyContact, LanguageCode } from '../types/accessibility';
import { EmergencySosService } from '../services/EmergencySosService';
import { translations } from '../i18n/translations';

interface Props {
  isOpen: boolean;
  isFallTriggered: boolean;
  countdownSeconds: number;
  emergencyContacts: EmergencyContact[];
  gpsCoords?: { latitude: number; longitude: number };
  language: LanguageCode;
  onCancel: () => void;
  onConfirmSos: () => void;
  onSpeak: (text: string) => void;
}

export const EmergencySosModal: React.FC<Props> = ({
  isOpen,
  isFallTriggered,
  countdownSeconds,
  emergencyContacts,
  gpsCoords,
  language,
  onCancel
}) => {
  const [isSirenMuted, setIsSirenMuted] = useState(false);
  const t = translations[language] || translations.en;

  if (!isOpen && !isFallTriggered) return null;

  const toggleMute = () => {
    if (isSirenMuted) {
      EmergencySosService.startSiren();
      setIsSirenMuted(false);
    } else {
      EmergencySosService.stopSiren();
      setIsSirenMuted(true);
    }
  };

  const primaryContact = emergencyContacts.find(c => c.isPrimary) || emergencyContacts[0];

  return (
    <Modal visible={isOpen || isFallTriggered} animationType="fade" transparent={true} onRequestClose={onCancel}>
      <View style={styles.modalBackdrop}>
        <View style={styles.emergencyCard}>
          
          {/* Header */}
          <View style={styles.header}>
            <ShieldAlert size={48} color="#d93025" />
            <Text style={styles.headerTitle}>
              {isFallTriggered ? "POSSIBLE FALL DETECTED" : "EMERGENCY SOS ACTIVE"}
            </Text>
          </View>

          {/* Body */}
          <View style={styles.body}>
            {isFallTriggered && countdownSeconds > 0 ? (
              <View style={styles.countdownBox}>
                <Text style={styles.countdownNumber}>{countdownSeconds}</Text>
                <Text style={styles.countdownText}>
                  {t.fallCountdown(countdownSeconds)}
                </Text>
              </View>
            ) : (
              <View style={styles.sosActiveBox}>
                <Text style={styles.sosText}>{t.sosTriggered}</Text>
                {gpsCoords && (
                  <View style={styles.locationBadge}>
                    <MapPin size={14} color="#1a73e8" />
                    <Text style={styles.locationText}>
                      GPS: {gpsCoords.latitude.toFixed(5)}, {gpsCoords.longitude.toFixed(5)}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {primaryContact && (
              <View style={styles.contactBox}>
                <Text style={styles.contactSub}>Primary Caregiver:</Text>
                <Text style={styles.contactName}>{primaryContact.name} ({primaryContact.phone})</Text>
                <TouchableOpacity
                  style={styles.callBtn}
                  onPress={() => EmergencySosService.callCaregiver(primaryContact.phone)}
                >
                  <PhoneCall size={18} color="#ffffff" />
                  <Text style={styles.callBtnText}>Call Caregiver Now</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <CheckCircle size={22} color="#ffffff" />
              <Text style={styles.cancelBtnText}>I AM OKAY / CANCEL SOS</Text>
            </TouchableOpacity>

            {!isFallTriggered && (
              <TouchableOpacity style={styles.muteBtn} onPress={toggleMute}>
                {isSirenMuted ? <Volume2 size={18} color="#5f6368" /> : <VolumeX size={18} color="#5f6368" />}
                <Text style={styles.muteBtnText}>{isSirenMuted ? "Unmute Siren" : "Mute Siren"}</Text>
              </TouchableOpacity>
            )}
          </View>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  emergencyCard: {
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#d93025',
    marginTop: 8,
    textAlign: 'center',
  },
  body: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  countdownBox: {
    alignItems: 'center',
    marginVertical: 10,
  },
  countdownNumber: {
    fontSize: 54,
    fontWeight: '900',
    color: '#d93025',
  },
  countdownText: {
    fontSize: 13,
    color: '#5f6368',
    textAlign: 'center',
    marginTop: 4,
  },
  sosActiveBox: {
    alignItems: 'center',
    marginVertical: 8,
  },
  sosText: {
    fontSize: 13,
    color: '#202124',
    textAlign: 'center',
    fontWeight: '600',
    lineHeight: 18,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    marginTop: 8,
    gap: 6,
  },
  locationText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1a73e8',
  },
  contactBox: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  contactSub: {
    fontSize: 11,
    color: '#5f6368',
  },
  contactName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#202124',
    marginTop: 2,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f9d58',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
    marginTop: 10,
    gap: 6,
  },
  callBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  actions: {
    width: '100%',
    gap: 8,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d93025',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  cancelBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  muteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f3f4',
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  muteBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5f6368',
  },
});
