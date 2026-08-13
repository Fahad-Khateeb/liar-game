import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../../components/Text';
import { AnalysisStyles } from '../../styles';

interface UserToggleProps {
  activeUser: 'user' | 'opponent';
  username: string;
  opponentUsername: string;
  onToggle: (user: 'user' | 'opponent') => void;
}

export const UserToggle: React.FC<UserToggleProps> = ({
  activeUser,
  username,
  opponentUsername,
  onToggle,
}) => (
  <View style={AnalysisStyles.toggleContainer}>
    <TouchableOpacity
      style={[
        AnalysisStyles.toggleButton,
        activeUser === 'user' && AnalysisStyles.toggleButtonActive,
      ]}
      onPress={() => onToggle('user')}
    >
      <Text
        style={[
          AnalysisStyles.toggleButtonText,
          activeUser === 'user' && AnalysisStyles.toggleButtonTextActive,
        ]}
      >
        {username || 'You'}
      </Text>
    </TouchableOpacity>
    <TouchableOpacity
      style={[
        AnalysisStyles.toggleButton,
        activeUser === 'opponent' && AnalysisStyles.toggleButtonActive,
      ]}
      onPress={() => onToggle('opponent')}
    >
      <Text
        style={[
          AnalysisStyles.toggleButtonText,
          activeUser === 'opponent' && AnalysisStyles.toggleButtonTextActive,
        ]}
      >
        {opponentUsername || 'Opponent'}
      </Text>
    </TouchableOpacity>
  </View>
);