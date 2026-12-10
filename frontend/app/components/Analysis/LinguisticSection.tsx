// frontend/app/components/Analysis/LinguisticSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, GridColors } from '../../styles/colors';

// Native NeuroBiber order — 96 features, MSB-first byte packing.
// Source: analysis/models/linguistic.py FEATURE_NAMES.
const NATIVE_96 = [
  'BIN_QUAN','BIN_QUPR','BIN_AMP','BIN_PASS','BIN_XX0','BIN_JJ','BIN_BEMA','BIN_CAUS',
  'BIN_CONC','BIN_COND','BIN_CONJ','BIN_CONT','BIN_DPAR','BIN_DWNT','BIN_EX','BIN_FPP1',
  'BIN_GER','BIN_RB','BIN_PIN','BIN_INPR','BIN_TO','BIN_NEMD','BIN_OSUB','BIN_PASTP',
  'BIN_VBD','BIN_PHC','BIN_PIRE','BIN_PLACE','BIN_POMD','BIN_PRMD','BIN_WZPRES','BIN_VPRT',
  'BIN_PRIV','BIN_PIT','BIN_PUBV','BIN_SPP2','BIN_SMP','BIN_SERE','BIN_STPR','BIN_SUAV',
  'BIN_SYNE','BIN_TPP3','BIN_TIME','BIN_NOMZ','BIN_BYPA','BIN_PRED','BIN_TOBJ','BIN_TSUB',
  'BIN_THVC','BIN_NN','BIN_DEMP','BIN_DEMO','BIN_WHQU','BIN_EMPH','BIN_HDG','BIN_WZPAST',
  'BIN_THAC','BIN_PEAS','BIN_ANDC','BIN_PRESP','BIN_PROD','BIN_SPAU','BIN_SPIN','BIN_THATD',
  'BIN_WHOBJ','BIN_WHSUB','BIN_WHCL','BIN_ART','BIN_AUXB','BIN_CAP','BIN_SCONJ','BIN_CCONJ',
  'BIN_DET','BIN_EMOJ','BIN_EMOT','BIN_EXCL','BIN_HASH','BIN_INF','BIN_UH','BIN_NUM',
  'BIN_LAUGH','BIN_PRP','BIN_PREP','BIN_NNP','BIN_QUES','BIN_QUOT','BIN_AT','BIN_SBJP',
  'BIN_URL','BIN_WH','BIN_INDA','BIN_ACCU','BIN_PGAS','BIN_CMADJ','BIN_SPADJ','BIN_X',
];

const decode = (bits: string): number[] => {
  const raw = atob(bits);
  const out: number[] = [];
  for (let i = 0; i < raw.length; i++) {
    const b = raw.charCodeAt(i);
    for (let j = 7; j >= 0; j--) out.push((b >> j) & 1);
  }
  return out;
};

interface Props {
  bits: string;
}

export const LinguisticSection: React.FC<Props> = ({ bits }) => {
  if (!bits) {
    return (
      <View style={s.card}>
        <Text style={s.title}>📊 Linguistic Features</Text>
        <Text style={s.empty}>No linguistic data</Text>
      </View>
    );
  }

  const v = decode(bits);

  return (
    <View style={s.card}>
      <Text style={s.title}>📊 Linguistic Features (96)</Text>
      <View style={s.grid}>
        {NATIVE_96.map((name, i) => (
          <View key={name} style={s.cell}>
            <Text style={s.cellName} numberOfLines={1}>{name.replace('BIN_', '')}</Text>
            <Text style={[s.mark, { color: v[i] ? GridColors.present : GridColors.absent }]}>
              {v[i] ? '✓' : '✗'}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const s = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  title: { fontSize: 15, fontWeight: 'bold', color: Colors.text, marginBottom: 10 },
  empty: { fontSize: 13, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '16.666%', paddingVertical: 6, alignItems: 'center' },
  cellName: { fontSize: 8, color: Colors.textSecondary, marginBottom: 2 },
  mark: { fontSize: 12, fontWeight: 'bold' },
});