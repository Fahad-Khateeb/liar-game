// mobile/app/components/Analysis/CriticalThinkingSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../styles/colors';

interface CriticalThinkingSectionProps {
  data: {
    entailment_score: number;
    contradiction_score: number;
    neutral_score: number;
    analysis_time?: number;
  } | null;
}

export const CriticalThinkingSection: React.FC<CriticalThinkingSectionProps> = ({ data }) => {
  if (!data) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>🧠 Reasoning Coherence</Text>
        <Text style={styles.emptyText}>No analysis available</Text>
      </View>
    );
  }

  const entailmentPercent = Math.round((data.entailment_score || 0) * 100);
  const contradictionPercent = Math.round((data.contradiction_score || 0) * 100);
  const neutralPercent = Math.round((data.neutral_score || 0) * 100);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>🧠 Reasoning Coherence</Text>
      
      <View style={styles.metricRow}>
        <Text style={styles.metricLabel}>Entailment</Text>
        <View style={styles.metricBar}>
          <View style={[styles.metricFill, { 
            width: `${entailmentPercent}%`,
            backgroundColor: Colors.success
          }]} />
        </View>
        <Text style={styles.metricValue}>{entailmentPercent}%</Text>
      </View>

      <View style={styles.metricRow}>
        <Text style={styles.metricLabel}>Contradiction</Text>
        <View style={styles.metricBar}>
          <View style={[styles.metricFill, { 
            width: `${contradictionPercent}%`,
            backgroundColor: Colors.error
          }]} />
        </View>
        <Text style={styles.metricValue}>{contradictionPercent}%</Text>
      </View>

      <View style={styles.metricRow}>
        <Text style={styles.metricLabel}>Neutral</Text>
        <View style={styles.metricBar}>
          <View style={[styles.metricFill, { 
            width: `${neutralPercent}%`,
            backgroundColor: Colors.timerWarning
          }]} />
        </View>
        <Text style={styles.metricValue}>{neutralPercent}%</Text>
      </View>

      {data.analysis_time && (
        <Text style={styles.analysisTime}>⏱️ {data.analysis_time}s</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    paddingVertical: 12,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    width: 100,
  },
  metricBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  metricFill: {
    height: '100%',
    borderRadius: 3,
  },
  metricValue: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '600',
    width: 40,
    textAlign: 'right',
  },
  analysisTime: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: 'right',
  },
});