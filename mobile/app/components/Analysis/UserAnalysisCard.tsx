// mobile/app/components/Analysis/UserAnalysisCard.tsx
import React from 'react';
import { View } from 'react-native';
import { Text } from '../../components/Text';
import { FeatureCategory } from './FeatureCategory';
import { AnalysisStyles } from '../../styles';
import { CATEGORY_COLORS } from '../../utils/analysisUtils';
import { Colors } from '../../styles/colors';

interface UserAnalysisCardProps {
  username: string;
  isUser: boolean;
  groupedFeatures: { [key: string]: { name: string; value: number }[] };
}

export const UserAnalysisCard: React.FC<UserAnalysisCardProps> = ({
  username,
  isUser,
  groupedFeatures,
}) => {
  const hasFeatures = Object.keys(groupedFeatures || {}).length > 0;

  return (
    <View style={[AnalysisStyles.userCard, isUser ? AnalysisStyles.userCardUser : AnalysisStyles.userCardOpponent]}>
      <Text style={AnalysisStyles.userCardTitle}>{isUser ? '🧑 You' : `👤 ${username}`}</Text>

      <View style={AnalysisStyles.section}>
        <Text style={AnalysisStyles.userSectionTitle}>📊 Linguistic Features (96)</Text>
        {hasFeatures ? (
          Object.entries(groupedFeatures).map(([category, featureList]) => (
            <FeatureCategory
              key={category}
              category={category}
              features={featureList}
              color={CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || '#95A5A6'}
              defaultExpanded={category === 'Pronouns' || category === 'Verb Forms'}
            />
          ))
        ) : (
          <Text style={{ color: Colors.textSecondary, fontSize: 14, textAlign: 'center', padding: 16 }}>
            No linguistic features available.
          </Text>
        )}
      </View>
    </View>
  );
};