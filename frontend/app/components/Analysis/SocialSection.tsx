// frontend/app/components/Analysis/SocialSection.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, EMOTION_COLORS } from '../../styles/colors';

const EMOTIONS = ['anger', 'disgust', 'fear', 'joy', 'neutral', 'sadness', 'surprise'];

interface Props {
  data: number[] | null; // number[8]
}

export const SocialSection: React.FC<Props> = ({ data }) => {
  if (!data || data.length !== 7) {
    return (
      <View style={s.card}>
        <Text style={s.title}>❤️ Emotion Profile</Text>
        <Text style={s.empty}>No emotion analysis available</Text>
      </View>
    );
  }

  const emotions = data;
  const dominantIdx = emotions.indexOf(Math.max(...emotions));
  const dominant = EMOTIONS[dominantIdx];
  const dominantScore = emotions[dominantIdx];

  return (
    <View style={s.card}>
      <Text style={s.title}>❤️ Emotion Profile</Text>
      <View style={s.dominantBox}>
        <Text style={s.dominantLabel}>Dominant Emotion</Text>
        <View style={[s.badge, { backgroundColor: EMOTION_COLORS[dominant] + '33' }]}>
          <Text style={[s.badgeText, { color: EMOTION_COLORS[dominant] }]}>{dominant.toUpperCase()}</Text>
          <Text style={s.badgeScore}>{Math.round(dominantScore * 100)}%</Text>
        </View>
      </View>
      {EMOTIONS.map((name, i) => (
        <View key={name} style={s.row}>
          <Text style={s.label}>{name}</Text>
          <View style={s.bar}>
            <View style={[s.fill, { width: `${Math.round(emotions[i] * 100)}%`, backgroundColor: EMOTION_COLORS[name] }]} />
          </View>
          <Text style={s.value}>{Math.round(emotions[i] * 100)}%</Text>
        </View>
      ))}
    </View>
  );
};

const s = StyleSheet.create({
  card: { backgroundColor: Colors.surface, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: Colors.border },
  title: { fontSize: 16, fontWeight: 'bold', color: Colors.text, marginBottom: 12 },
  empty: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center', paddingVertical: 12 },
  dominantBox: { alignItems: 'center', marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: Colors.border },
  dominantLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
  badge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 8 },
  badgeText: { fontSize: 16, fontWeight: 'bold' },
  badgeScore: { fontSize: 14, color: Colors.text, fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 12, color: Colors.textSecondary, width: 60, textTransform: 'capitalize' },
  bar: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3, marginHorizontal: 8, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  value: { fontSize: 12, color: Colors.text, fontWeight: '500', width: 36, textAlign: 'right' },
});