// mobile/app/components/OngoingConversationRibbon.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { useConversation } from '../context/ConversationContext';
import { Colors } from '../styles/colors';

export default function OngoingConversationRibbon() {
  const navigation = useNavigation<any>();
  const { 
    isInConversation, 
    conversationRoomId, 
    conversationTopic, 
    opponent,
    conversationMode 
  } = useConversation();

  if (!isInConversation || !conversationRoomId) return null;

  const screenName = conversationMode === 'challenge' ? 'Challenge' : 'Classic';

  const handlePress = () => {
    console.log('🔍 Ribbon pressed, navigating to:', {
      screenName,
      roomId: conversationRoomId,
      topic: conversationTopic,
      opponent: opponent,
      mode: conversationMode
    });
    
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ 
          name: screenName, 
          params: {
            roomId: conversationRoomId,
            topic: conversationTopic || { title: 'Active' },
            opponent: opponent || 'Opponent',
            mode: conversationMode || 'classic'
          }
        }],
      })
    );
  };

  return (
    <TouchableOpacity
      style={styles.floatingButton}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      <View style={styles.buttonContent}>
        <Text style={styles.icon}>{conversationMode === 'challenge' ? '🎯' : '💬'}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.title}>
            {conversationMode === 'challenge' ? 'Challenge' : 'Conversation'}
          </Text>
          <Text style={styles.subtitle}>{opponent || 'Opponent'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    bottom: 100,
    left: 16,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: Colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: {
    fontSize: 20,
  },
  textContainer: {
    flexDirection: 'column',
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.text,
  },
  subtitle: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
});