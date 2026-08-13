// mobile/app/components/OngoingConversationRibbon.tsx
import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useConversation } from '../context/ConversationContext';
import { Colors } from '../styles';

type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  History: undefined;
  Forum: undefined;
  ForumPost: undefined;
  Profile: { userId?: string } | undefined;
  Topics: undefined;
  Matchmaking: undefined;
  Conversation: { roomId: string; topic: any; opponent: string | null } | undefined;
  HistoryDetail: undefined;
  CreateForumPost: undefined;
};

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function OngoingConversationRibbon() {
  const navigation = useNavigation<NavigationProp>();
  const { isInConversation, conversationRoomId, conversationTopic, conversationOpponent } = useConversation();

  if (!isInConversation || !conversationRoomId || !conversationTopic || !conversationOpponent) return null;

  const handlePress = () => {
    navigation.navigate('Conversation', {
      roomId: conversationRoomId,
      topic: conversationTopic,
      opponent: conversationOpponent,
    });
  };

  return (
    <TouchableOpacity style={styles.ribbon} onPress={handlePress} activeOpacity={0.8}>
      <View style={styles.content}>
        <Text style={styles.icon}>🔴</Text>
        <Text style={styles.text} numberOfLines={1}>
          Ongoing Conversation - Click to return
        </Text>
        <Text style={styles.arrow}>▶</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  ribbon: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
    zIndex: 1000,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  icon: {
    fontSize: 16,
    marginRight: 10,
  },
  text: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  arrow: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
});