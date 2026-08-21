// mobile/app/components/Analysis/AnalysisOverview.tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '../Text';
import { AnalysisStyles } from '../../styles';

interface AnalysisOverviewProps {
  userMessages: number;
  opponentMessages: number;
}

export const AnalysisOverview: React.FC<AnalysisOverviewProps> = ({ userMessages, opponentMessages }) => {
  const total = userMessages + opponentMessages;

  return (
    <View style={AnalysisStyles.overviewCard}>
      <Text style={AnalysisStyles.overviewTitle}>📊 Session Overview</Text>
      <View style={AnalysisStyles.overviewStats}>
        <View style={AnalysisStyles.overviewStat}>
          <Text style={AnalysisStyles.overviewStatNumber}>{userMessages}</Text>
          <Text style={AnalysisStyles.overviewStatLabel}>Your Messages</Text>
        </View>
        <View style={AnalysisStyles.overviewStat}>
          <Text style={AnalysisStyles.overviewStatNumber}>{opponentMessages}</Text>
          <Text style={AnalysisStyles.overviewStatLabel}>Opponent Messages</Text>
        </View>
        <View style={AnalysisStyles.overviewStat}>
          <Text style={AnalysisStyles.overviewStatNumber}>{total}</Text>
          <Text style={AnalysisStyles.overviewStatLabel}>Total Messages</Text>
        </View>
      </View>
    </View>
  );
};