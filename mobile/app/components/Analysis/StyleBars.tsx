import React from 'react';
import { View } from 'react-native';
import { Text } from '../../components/Text';
import { AnalysisStyles } from '../../styles';

interface StyleBarsProps {
  styles: {
    persuasive: number;
    exploratory: number;
    collaborative: number;
    defensive: number;
  };
}

const STYLE_COLORS = {
  persuasive: '#FF6B6B',
  exploratory: '#4ECDC4',
  collaborative: '#45B7D1',
  defensive: '#FFA94D',
};

const renderBar = (label: string, value: number, color: string) => {
  const percentage = Math.round((value || 0) * 100);
  return (
    <View style={AnalysisStyles.styleItem}>
      <View style={AnalysisStyles.styleLabelContainer}>
        <Text style={AnalysisStyles.styleLabel}>{label}</Text>
        <Text style={AnalysisStyles.styleValue}>{percentage}%</Text>
      </View>
      <View style={AnalysisStyles.styleBar}>
        <View
          style={[
            AnalysisStyles.styleFill,
            { width: `${Math.min(percentage, 100)}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
};

export const StyleBars: React.FC<StyleBarsProps> = ({ styles }) => {
  return (
    <View style={AnalysisStyles.section}>
      <Text style={AnalysisStyles.userSectionTitle}>🎭 Communication Style</Text>
      {renderBar('Persuasive', styles.persuasive, STYLE_COLORS.persuasive)}
      {renderBar('Exploratory', styles.exploratory, STYLE_COLORS.exploratory)}
      {renderBar('Collaborative', styles.collaborative, STYLE_COLORS.collaborative)}
      {renderBar('Defensive', styles.defensive, STYLE_COLORS.defensive)}
    </View>
  );
};