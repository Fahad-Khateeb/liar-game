// mobile/app/components/Analysis/ComparisonSection.tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '../Text';
import { AnalysisStyles } from '../../styles';

interface ComparisonSectionProps {
  userCritical: any;
  opponentCritical: any;
  userSocial: any;
  opponentSocial: any;
  username: string;
  opponentUsername: string;
}

export const ComparisonSection: React.FC<ComparisonSectionProps> = ({
  userCritical,
  opponentCritical,
  userSocial,
  opponentSocial,
  username,
  opponentUsername,
}) => {
  // Critical - entailment scores
  const userEntailment = userCritical?.entailment_score || 0;
  const oppEntailment = opponentCritical?.entailment_score || 0;
  const userContradiction = userCritical?.contradiction_score || 0;
  const oppContradiction = opponentCritical?.contradiction_score || 0;

  // Social - dominant emotions
  const userEmotion = userSocial?.average?.dominant_emotion || 'neutral';
  const oppEmotion = opponentSocial?.average?.dominant_emotion || 'neutral';

  return (
    <View style={AnalysisStyles.comparisonCard}>
      <Text style={AnalysisStyles.comparisonTitle}>⚖️ Comparison</Text>
      
      <View style={AnalysisStyles.comparisonGrid}>
        <View style={AnalysisStyles.comparisonColumn}>
          <Text style={AnalysisStyles.comparisonName}>{username}</Text>
          <Text style={AnalysisStyles.comparisonStat}>Entailment: {Math.round(userEntailment * 100)}%</Text>
          <Text style={AnalysisStyles.comparisonStat}>Contradiction: {Math.round(userContradiction * 100)}%</Text>
          <Text style={AnalysisStyles.comparisonStat}>Mood: {userEmotion}</Text>
        </View>
        
        <View style={AnalysisStyles.comparisonDivider}>
          <Text style={AnalysisStyles.comparisonVs}>VS</Text>
        </View>
        
        <View style={AnalysisStyles.comparisonColumn}>
          <Text style={AnalysisStyles.comparisonName}>{opponentUsername}</Text>
          <Text style={AnalysisStyles.comparisonStat}>Entailment: {Math.round(oppEntailment * 100)}%</Text>
          <Text style={AnalysisStyles.comparisonStat}>Contradiction: {Math.round(oppContradiction * 100)}%</Text>
          <Text style={AnalysisStyles.comparisonStat}>Mood: {oppEmotion}</Text>
        </View>
      </View>
    </View>
  );
};