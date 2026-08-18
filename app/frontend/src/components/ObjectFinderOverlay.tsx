import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { Crosshair, ArrowLeft, ArrowUp, ArrowRight, X } from 'lucide-react-native';
import type { ObjectFinderTarget, SpatialSector } from '../types/accessibility';

interface Props {
  target: ObjectFinderTarget | null;
  direction?: SpatialSector;
  distanceMeters?: number;
  isFound: boolean;
  onCancel: () => void;
}

export const ObjectFinderOverlay: React.FC<Props> = ({
  target,
  direction,
  distanceMeters,
  isFound,
  onCancel
}) => {
  if (!target || !target.isActive) return null;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        
        {/* Top */}
        <View style={styles.topRow}>
          <View style={styles.infoRow}>
            <Crosshair size={22} color="#1a73e8" />
            <View>
              <Text style={styles.targetLabel}>Searching for target:</Text>
              <Text style={styles.targetName}>{target.friendlyName}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={onCancel} style={styles.closeBtn}>
            <X size={20} color="#5f6368" />
          </TouchableOpacity>
        </View>

        {/* Status */}
        {isFound ? (
          <View style={styles.foundBox}>
            <View style={styles.iconCircle}>
              {direction === 'left' && <ArrowLeft size={32} color="#0f9d58" />}
              {direction === 'ahead' && <ArrowUp size={32} color="#0f9d58" />}
              {direction === 'right' && <ArrowRight size={32} color="#0f9d58" />}
            </View>
            <View>
              <Text style={styles.foundTag}>TARGET LOCATED</Text>
              <Text style={styles.distanceText}>
                {distanceMeters?.toFixed(1)}m ({direction?.toUpperCase()})
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.searchingBox}>
            <Text style={styles.searchingText}>Pan camera slowly around...</Text>
          </View>
        )}

      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    left: 12,
    right: 12,
    zIndex: 90,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 12,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    borderWidth: 1,
    borderColor: '#e8eaed',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  targetLabel: {
    fontSize: 10,
    color: '#5f6368',
    fontWeight: '700',
  },
  targetName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1a73e8',
  },
  closeBtn: {
    padding: 4,
  },
  foundBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f4ea',
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
    gap: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  foundTag: {
    fontSize: 10,
    fontWeight: '800',
    color: '#0f9d58',
  },
  distanceText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#137333',
  },
  searchingBox: {
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    padding: 8,
    marginTop: 8,
    alignItems: 'center',
  },
  searchingText: {
    fontSize: 12,
    color: '#5f6368',
    fontStyle: 'italic',
  },
});
