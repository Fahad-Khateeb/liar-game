import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Text } from '../Text';
import { Colors } from '../../styles';

interface ErrorStateProps {
  error: string | null;
  onBack: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ error, onBack }) => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: Colors.background }}>
    <Text style={{ fontSize: 48, marginBottom: 16 }}>🔍</Text>
    <Text style={{ fontSize: 20, fontWeight: 'bold', color: Colors.text, marginBottom: 8 }}>No Analysis Available</Text>
    <Text style={{ fontSize: 16, color: Colors.textSecondary, textAlign: 'center', marginBottom: 24 }}>
      {error || 'This conversation has not been analyzed yet'}
    </Text>
    <TouchableOpacity
      style={{ backgroundColor: Colors.primary, paddingVertical: 12, paddingHorizontal: 32, borderRadius: 8 }}
      onPress={onBack}
    >
      <Text style={{ color: '#fff', fontSize: 16, fontWeight: '600' }}>Go Back</Text>
    </TouchableOpacity>
  </View>
);