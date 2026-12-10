// frontend/app/components/Analysis/CriticalSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../styles/colors';

type Snap = [number, number]; // [entailment, contradiction]

interface Props {
  data: { declare?: Snap; full?: Snap } | null;
  mode: 0 | 1;
}

const SnapshotBlock: React.FC<{ label: string; e: number; c: number }> = ({ label, e, c }) => {
  const rows: [string, number, string][] = [
    ['Entailment',    e, Colors.success],
    ['Contradiction', c, Colors.error],
  ];
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={s.phase}>{label}</Text>
      {rows.map(([name, val, color]) => (
        <View key={name} style={s.row}>
          <Text style={s.label}>{name}</Text>
          <View style={s.bar}>
            <View style={[s.fill, { width: `${Math.round(Math.max(0, val) * 100)}%`, backgroundColor: color }]} />
          </View>
          <Text style={s.value}>{Math.round(Math.max(0, val) * 100)}%</Text>
        </View>
      ))}
    </View>
  );
};

export const CriticalSection: React.FC<Props> = ({ data, mode }) => {
  if (!data || !data.full) {
    return (
      <View style={s.card}>
        <Text style={s.title}>🧠 Reasoning Coherence</Text>
        <Text style={s.empty}>No analysis available</Text>
      </View>
    );
  }
  return (
    <View style={s.card}>
      <Text style={s.title}>🧠 Reasoning Coherence</Text>
      {mode === 0 && data.declare && (
        <SnapshotBlock label="Declare Phase" e={data.declare[0]} c={data.declare[1]} />
      )}
      <SnapshotBlock label={mode === 0 ? 'Decide Phase' : 'Full Session'} e={data.full[0]} c={data.full[1]} />
    </View>
  );
};

const s = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  title: { fontSize: 16, fontWeight: 'bold', color: Colors.text, marginBottom: 12 },
  empty: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 12 },
  phase: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 13, color: Colors.textSecondary, width: 100 },
  bar: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3, marginHorizontal: 8, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  value: { fontSize: 13, color: Colors.text, fontWeight: '600', width: 40, textAlign: 'right' },
});