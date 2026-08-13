import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Text } from '../Text';
import { Colors } from '../../styles';

export const LoadingState: React.FC = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
    <ActivityIndicator size="large" color={Colors.primary} />
    <Text style={{ marginTop: 12, color: Colors.textSecondary, fontSize: 16 }}>Loading analysis...</Text>
  </View>
);