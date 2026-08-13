// mobile/app/components/Analysis/SocialEmotionalSection.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors } from '../../styles/colors';

interface SocialEmotionalSectionProps {
  data: {
    per_message: Array<{
      text: string;
      char_count: number;
      emotions: Record<string, number>;
      dominant_emotion: string;
      dominant_score: number;
    }>;
    count: number;
    average: {
      emotions: Record<string, number>;
      dominant_emotion: string;
      dominant_score: number;
    };
    weighted_average: {
      emotions: Record<string, number>;
      dominant_emotion: string;
      dominant_score: number;
    };
  } | null;
}

const EMOTION_COLORS: Record<string, string> = {
  anger: Colors.error || '#e74c3c',
  disgust: '#8e44ad',
  fear: '#f39c12',
  joy: '#2ecc71',
  neutral: Colors.textSecondary || '#95a5a6',
  sadness: '#3498db',
  surprise: '#e67e22',
};

export const SocialEmotionalSection: React.FC<SocialEmotionalSectionProps> = ({ data }) => {
  const [viewMode, setViewMode] = useState<'average' | 'weighted'>('average');

  if (!data || data.count === 0) {
    return (
      <View style={styles.card}>
        <Text style={styles.title}>❤️ Emotion Profile</Text>
        <Text style={styles.emptyText}>No emotion analysis available</Text>
      </View>
    );
  }

  const stats = viewMode === 'average' ? data.average : data.weighted_average;
  const emotions = stats.emotions || {};
  const dominant = stats.dominant_emotion || 'neutral';
  const dominantScore = stats.dominant_score || 0;

  // Sort emotions by score descending
  const sortedEmotions = Object.entries(emotions)
    .sort((a, b) => b[1] - a[1]);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>❤️ Emotion Profile</Text>
      
      {/* Toggle */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, viewMode === 'average' && styles.toggleBtnActive]}
          onPress={() => setViewMode('average')}
        >
          <Text style={[styles.toggleText, viewMode === 'average' && styles.toggleTextActive]}>Average</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, viewMode === 'weighted' && styles.toggleBtnActive]}
          onPress={() => setViewMode('weighted')}
        >
          <Text style={[styles.toggleText, viewMode === 'weighted' && styles.toggleTextActive]}>Length-Weighted</Text>
        </TouchableOpacity>
      </View>

      {/* Dominant Emotion */}
      <View style={styles.dominantContainer}>
        <Text style={styles.dominantLabel}>Dominant Emotion</Text>
        <View style={[styles.dominantBadge, { backgroundColor: EMOTION_COLORS[dominant] + '33' }]}>
          <Text style={[styles.dominantText, { color: EMOTION_COLORS[dominant] || Colors.text }]}>
            {dominant.toUpperCase()}
          </Text>
          <Text style={styles.dominantScore}>{Math.round(dominantScore * 100)}%</Text>
        </View>
      </View>

      {/* Emotion Bars */}
      <View style={styles.emotionsContainer}>
        {sortedEmotions.map(([label, score]) => (
          <View key={label} style={styles.emotionRow}>
            <Text style={styles.emotionLabel}>{label}</Text>
            <View style={styles.emotionBar}>
              <View style={[styles.emotionFill, { 
                width: `${Math.round((score || 0) * 100)}%`,
                backgroundColor: EMOTION_COLORS[label] || Colors.primary
              }]} />
            </View>
            <Text style={styles.emotionValue}>{Math.round((score || 0) * 100)}%</Text>
          </View>
        ))}
      </View>

      <Text style={styles.messageCount}>📝 {data.count} messages analyzed</Text>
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
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Colors.border,
    borderRadius: 8,
    padding: 2,
    marginBottom: 12,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 6,
  },
  toggleBtnActive: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  toggleTextActive: {
    color: Colors.text,
  },
  dominantContainer: {
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  dominantLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  dominantBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  dominantText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  dominantScore: {
    fontSize: 14,
    color: Colors.text,
    fontWeight: '600',
  },
  emotionsContainer: {
    gap: 6,
  },
  emotionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emotionLabel: {
    fontSize: 12,
    color: Colors.textSecondary,
    width: 60,
    textTransform: 'capitalize',
  },
  emotionBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.border,
    borderRadius: 3,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  emotionFill: {
    height: '100%',
    borderRadius: 3,
  },
  emotionValue: {
    fontSize: 12,
    color: Colors.text,
    fontWeight: '500',
    width: 36,
    textAlign: 'right',
  },
  messageCount: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 10,
    textAlign: 'center',
  },
});