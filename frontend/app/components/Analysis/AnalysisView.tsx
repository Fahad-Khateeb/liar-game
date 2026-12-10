// frontend/app/components/Analysis/AnalysisView.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../../styles/colors';
import { LinguisticSection, CriticalSection, SocialSection } from '.';

const STAT_LABELS: [string, string][] = [
  ['honesty', 'Honesty'],
  ['trust', 'Trust'],
  ['intuition', 'Intuition'],
  ['deduction', 'Deduction'],
  ['doubt', 'Doubt'],
  ['pickPrediction', 'Pick Prediction'],
  ['guessPrediction', 'Guess Prediction'],
  ['consistency', 'Consistency'],
];

interface Props {
  report: any;
}

export const AnalysisView: React.FC<Props> = ({ report }) => {
  const [active, setActive] = useState<'user' | 'opponent'>('user');
  const mode: 0 | 1 = report.mode;

  const side = active === 'user' ? 'user' : 'opponent';

  return (
    <View>
      {report.combined_summary && (
        <View style={s.summaryBanner}>
          <Text style={s.summaryText}>📋 {report.combined_summary}</Text>
        </View>
      )}

      {mode === 0 && report.challengeData && (
        <View style={s.statGrid}>
          {STAT_LABELS.map(([key, label]) => (
            <View key={key} style={s.statCard}>
              <Text style={s.statValue}>{report.challengeData[key] ? '✅' : '❌'}</Text>
              <Text style={s.statLabel}>{label}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={s.toggleRow}>
        <TouchableOpacity style={[s.toggleBtn, active === 'user' && s.toggleActive]} onPress={() => setActive('user')}>
          <Text style={[s.toggleText, active === 'user' && s.toggleTextActive]}>{report.username || 'You'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.toggleBtn, active === 'opponent' && s.toggleActive]} onPress={() => setActive('opponent')}>
          <Text style={[s.toggleText, active === 'opponent' && s.toggleTextActive]}>{report.opponentUsername || 'Opponent'}</Text>
        </TouchableOpacity>
      </View>

      <LinguisticSection bits={report.linguistic[side].bits} />
      <CriticalSection data={report.critical[side]} mode={mode} />
      <SocialSection data={report.social[side]} />
    </View>
  );
};

const s = StyleSheet.create({
  summaryBanner: { backgroundColor: Colors.primary + '22', padding: 12, borderRadius: 8, marginBottom: 12 },
  summaryText: { fontSize: 13, color: Colors.text, lineHeight: 18 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  statCard: { width: '33.33%', alignItems: 'center', paddingVertical: 8 },
  statValue: { fontSize: 20 },
  statLabel: { fontSize: 11, color: Colors.textSecondary, marginTop: 2 },
  toggleRow: { flexDirection: 'row', backgroundColor: Colors.border, borderRadius: 8, padding: 2, marginBottom: 12 },
  toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
  toggleActive: { backgroundColor: Colors.surface },
  toggleText: { fontSize: 13, color: Colors.textSecondary },
  toggleTextActive: { color: Colors.text, fontWeight: '600' },
});