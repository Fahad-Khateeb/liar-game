// components/ClickableUsername.tsx
import React from 'react';
import { Text } from 'react-native';
import { Colors } from '../styles';

interface ClickableUsernameProps {
  userId: string;
  username: string;
  navigation: any;
}

export default function ClickableUsername({ userId, username, navigation }: ClickableUsernameProps) {
  return (
    <Text 
      style={{ color: Colors.primary, fontWeight: '500' }}
      onPress={() => navigation.navigate('Profile', { userId })}
    >
      {username}
    </Text>
  );
}