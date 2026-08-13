// mobile/app/components/Analysis/AnalysisHeader.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../styles/colors';

interface AnalysisHeaderProps {
  topic: string;
  duration: number;
  date: string;
}

export const AnalysisHeader: React.FC<AnalysisHeaderProps> = ({ topic, duration, date }) => {
  return (
    <View style={styles.header}>
      <Text style={styles.title}>🧠 Analysis</Text>
      <View style={styles.headerInfo}>
        <Text style={styles.subtitle}>
          {topic} • {Math.floor(duration / 60)} min
        </Text>
        <Text style={styles.date}>{date}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerInfo: {
    alignItems: 'flex-start',
    marginTop: 4,
  },
  title: {
    marginTop: 12,
    alignSelf: 'center',
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  date: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});