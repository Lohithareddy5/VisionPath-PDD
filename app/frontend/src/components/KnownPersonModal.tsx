import React, { useState } from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView, TextInput, Alert 
} from 'react-native';
import { 
  UserCheck, UserPlus, Trash2, X, Shield 
} from 'lucide-react-native';
import type { EnrolledPerson } from '../types/accessibility';
import { KnownPersonService } from '../services/KnownPersonService';

interface Props {
  isOpen: boolean;
  userId: string;
  enrolledPeople: EnrolledPerson[];
  onRefresh: () => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const KnownPersonModal: React.FC<Props> = ({
  isOpen,
  userId,
  enrolledPeople,
  onRefresh,
  onClose,
  onSpeak
}) => {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState<EnrolledPerson['relationship']>('Caregiver');
  const [notes, setNotes] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const relationships: EnrolledPerson['relationship'][] = [
    'Caregiver', 'Family', 'Doctor', 'Friend', 'Other'
  ];

  const handleEnroll = async () => {
    if (!name.trim()) {
      Alert.alert("Required", "Please enter a name.");
      return;
    }
    if (!consentGiven) {
      Alert.alert("Consent Required", "Explicit user consent is required to register a trusted person.");
      return;
    }

    setIsSaving(true);
    try {
      await KnownPersonService.enrollPerson(userId || 'guest-user', name.trim(), relation, notes.trim());
      setName('');
      setNotes('');
      setConsentGiven(false);
      onRefresh();
      onSpeak(`Registered ${name} as trusted ${relation}.`);
    } catch (e: any) {
      Alert.alert("Enrollment Error", e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRemove = async (personId: string, personName: string) => {
    await KnownPersonService.removeEnrolledPerson(userId || 'guest-user', personId);
    onRefresh();
    onSpeak(`Removed ${personName}.`);
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <UserCheck size={22} color="#1a73e8" />
              <Text style={styles.titleText}>Caregiver Registration</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={22} color="#5f6368" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView style={styles.bodyScroll}>
            
            {/* Privacy notice */}
            <View style={styles.privacyBox}>
              <Shield size={18} color="#1a73e8" />
              <Text style={styles.privacyText}>
                Trusted contacts are stored securely in your private profile. Data is never shared or published.
              </Text>
            </View>

            {/* Form */}
            <View style={styles.formCard}>
              <Text style={styles.formTitle}>Enroll New Trusted Person</Text>
              
              <Text style={styles.inputLabel}>Full Name</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Sarah (Caregiver)"
                value={name}
                onChangeText={setName}
              />

              <Text style={styles.inputLabel}>Relationship</Text>
              <View style={styles.relRow}>
                {relationships.map((rel) => (
                  <TouchableOpacity
                    key={rel}
                    style={[styles.relPill, relation === rel && styles.relPillActive]}
                    onPress={() => setRelation(rel)}
                  >
                    <Text style={[styles.relPillText, relation === rel && styles.relPillTextActive]}>
                      {rel}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>Notes (Optional)</Text>
              <TextInput
                style={styles.textInput}
                placeholder="e.g. Primary morning caregiver"
                value={notes}
                onChangeText={setNotes}
              />

              <TouchableOpacity 
                style={styles.consentRow} 
                onPress={() => setConsentGiven(!consentGiven)}
              >
                <View style={[styles.checkbox, consentGiven && styles.checkboxActive]}>
                  {consentGiven && <Text style={styles.checkMark}>✓</Text>}
                </View>
                <Text style={styles.consentText}>
                  I give explicit consent to enroll this person for proximity identification.
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.submitBtn, (!consentGiven || isSaving) && styles.submitBtnDisabled]} 
                onPress={handleEnroll}
                disabled={!consentGiven || isSaving}
              >
                <UserPlus size={16} color="#ffffff" />
                <Text style={styles.submitBtnText}>{isSaving ? "Saving..." : "Enroll Trusted Person"}</Text>
              </TouchableOpacity>
            </View>

            {/* List */}
            <View style={styles.listSection}>
              <Text style={styles.listTitle}>Registered Trusted People ({enrolledPeople.length})</Text>
              {enrolledPeople.length === 0 ? (
                <Text style={styles.emptyText}>No trusted people registered yet.</Text>
              ) : (
                enrolledPeople.map((p) => (
                  <View key={p.id} style={styles.personCard}>
                    <View style={styles.personInfo}>
                      <Text style={styles.personName}>{p.name}</Text>
                      <View style={styles.relBadge}>
                        <Text style={styles.relBadgeText}>{p.relationship}</Text>
                      </View>
                      {p.notes ? <Text style={styles.personNotes}>{p.notes}</Text> : null}
                    </View>
                    <TouchableOpacity onPress={() => handleRemove(p.id, p.name)} style={styles.deleteBtn}>
                      <Trash2 size={16} color="#d93025" />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>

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
  privacyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    padding: 10,
    borderRadius: 10,
    gap: 8,
    marginBottom: 12,
  },
  privacyText: {
    flex: 1,
    fontSize: 11,
    color: '#1a73e8',
    lineHeight: 16,
  },
  formCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e8eaed',
    marginBottom: 14,
  },
  formTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#202124',
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5f6368',
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    borderWidth: 1,
    borderColor: '#dadce0',
  },
  relRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  relPill: {
    backgroundColor: '#ffffff',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#dadce0',
  },
  relPillActive: {
    backgroundColor: '#1a73e8',
    borderColor: '#1a73e8',
  },
  relPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#5f6368',
  },
  relPillTextActive: {
    color: '#ffffff',
  },
  consentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#5f6368',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: '#1a73e8',
    borderColor: '#1a73e8',
  },
  checkMark: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '800',
  },
  consentText: {
    flex: 1,
    fontSize: 11,
    color: '#3c4043',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1a73e8',
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 6,
  },
  submitBtnDisabled: {
    backgroundColor: '#dadce0',
  },
  submitBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  listSection: {
    gap: 8,
  },
  listTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#5f6368',
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 12,
    color: '#80868b',
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  personInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#202124',
  },
  relBadge: {
    backgroundColor: '#e8f0fe',
    alignSelf: 'flex-start',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginTop: 2,
  },
  relBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1a73e8',
  },
  personNotes: {
    fontSize: 11,
    color: '#5f6368',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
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
