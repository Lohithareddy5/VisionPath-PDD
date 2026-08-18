import React from 'react';
import { 
  StyleSheet, View, Text, TouchableOpacity, Modal, ScrollView 
} from 'react-native';
import { 
  Bookmark, Clock, Footprints, Trash2, X, Navigation, ListOrdered 
} from 'lucide-react-native';
import type { SavedRouteItem } from '../types/accessibility';

interface Props {
  isOpen: boolean;
  savedRoutes: SavedRouteItem[];
  onSelectRoute: (route: SavedRouteItem) => void;
  onDeleteRoute: (routeId: string) => void;
  onClose: () => void;
  onSpeak: (text: string) => void;
}

export const SavedRoutesModal: React.FC<Props> = ({
  isOpen,
  savedRoutes,
  onSelectRoute,
  onDeleteRoute,
  onClose,
  onSpeak
}) => {
  const handleSelect = (r: SavedRouteItem) => {
    onSelectRoute(r);
    onSpeak(`Loaded route to ${r.destAddress}. Total distance ${r.distance}, estimated time ${r.duration}.`);
    onClose();
  };

  const handleDelete = (r: SavedRouteItem) => {
    onDeleteRoute(r.id);
    onSpeak(`Removed saved route to ${r.destAddress}.`);
  };

  return (
    <Modal visible={isOpen} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <View style={styles.modalCard}>
          
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <Bookmark size={24} color="#1a73e8" />
              <Text style={styles.titleText}>Saved Routes ({savedRoutes.length})</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={22} color="#5f6368" />
            </TouchableOpacity>
          </View>

          {/* Body */}
          <ScrollView style={styles.bodyScroll}>
            {savedRoutes.length === 0 ? (
              <View style={styles.emptyBox}>
                <Bookmark size={44} color="#bdc1c6" />
                <Text style={styles.emptyTitle}>No saved routes yet</Text>
                <Text style={styles.emptySub}>
                  When you search any destination, click Save Route to store its distance, duration, and turn-by-turn guidance.
                </Text>
              </View>
            ) : (
              savedRoutes.map((r) => (
                <View key={r.id} style={styles.routeCard}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.destText} numberOfLines={1}>{r.destAddress}</Text>
                    <View style={styles.modePill}>
                      <Footprints size={12} color="#5f6368" />
                      <Text style={styles.modeText}>{r.travelMode}</Text>
                    </View>
                  </View>

                  <Text style={styles.startSub} numberOfLines={1}>From: {r.startAddress}</Text>

                  {/* Metrics */}
                  <View style={styles.metricsRow}>
                    <View style={styles.metricItem}>
                      <Navigation size={12} color="#1a73e8" />
                      <Text style={styles.metricItemText}>{r.distance || "N/A"}</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <Clock size={12} color="#ea8600" />
                      <Text style={styles.metricItemText}>{r.duration || "N/A"}</Text>
                    </View>
                    <View style={styles.metricItem}>
                      <ListOrdered size={12} color="#5f6368" />
                      <Text style={styles.metricItemText}>{r.steps?.length || 0} Steps</Text>
                    </View>
                  </View>

                  {/* Actions */}
                  <View style={styles.cardActionsRow}>
                    <TouchableOpacity style={styles.startRouteBtn} onPress={() => handleSelect(r)}>
                      <Navigation size={16} color="#ffffff" />
                      <Text style={styles.startRouteBtnText}>Start Route</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(r)}>
                      <Trash2 size={16} color="#d93025" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          {/* Footer */}
          <TouchableOpacity style={styles.footerBtn} onPress={onClose}>
            <Text style={styles.footerBtnText}>Close</Text>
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
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#5f6368',
    marginTop: 10,
  },
  emptySub: {
    fontSize: 12,
    color: '#80868b',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  routeCard: {
    backgroundColor: '#f8f9fa',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  destText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#202124',
    flex: 1,
  },
  modePill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8eaed',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 4,
  },
  modeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#5f6368',
  },
  startSub: {
    fontSize: 11,
    color: '#5f6368',
    marginTop: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricItemText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3c4043',
  },
  cardActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#e8eaed',
  },
  startRouteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a73e8',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  startRouteBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteBtn: {
    padding: 6,
  },
  footerBtn: {
    backgroundColor: '#f1f3f4',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  footerBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#202124',
  },
});
