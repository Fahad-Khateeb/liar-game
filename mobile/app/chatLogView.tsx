// mobile/app/chatLogView.tsx
import React from 'react';
import { View, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from './components/Text';
import { Colors, ConversationStyles } from './styles';

interface Message {
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
}

export default function ChatLogView({ route }: any) {
  const { messages, participants, topic, currentUserId } = route.params || {};

  const formatTime = (timestamp: Date) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderMessage = ({ item }: { item: Message }) => {
    if (!item) return null;
    
    if (item.userId === 'system') {
      return (
        <View style={ConversationStyles.systemMessageContainer}>
          <Text style={ConversationStyles.systemMessageText}>{item.text}</Text>
        </View>
      );
    }

    // Use currentUserId from params, fallback to participants[0] if not provided
    const userId = currentUserId || participants?.[0]?.userId;
    const isOwn = item.userId === userId;
    
    return (
      <View style={[
        ConversationStyles.msgWrapper,
        isOwn ? ConversationStyles.msgOwn : ConversationStyles.msgOpp
      ]}>
        <View style={[
          ConversationStyles.msgBubble,
          isOwn ? ConversationStyles.msgBubbleOwn : ConversationStyles.msgBubbleOpp
        ]}>
          <View style={ConversationStyles.msgMeta}>
            <Text style={ConversationStyles.msgUsername}>
              {isOwn ? 'You' : item.username}
            </Text>
            <Text style={ConversationStyles.msgTime}>
              {formatTime(item.timestamp)}
            </Text>
          </View>
          <Text style={ConversationStyles.msgText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  // Debug log to check data
  console.log('📊 ChatLogView received:', { 
    messagesCount: messages?.length, 
    participants: participants?.length,
    currentUserId 
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={ConversationStyles.container}>
        <View style={ConversationStyles.header}>
          <Text style={ConversationStyles.title}>{topic?.title || 'Chat Log'}</Text>
        </View>
        <FlatList
          data={messages || []}
          renderItem={renderMessage}
          keyExtractor={(item, index) => `msg-${index}-${item?.timestamp || Date.now()}`}
          style={ConversationStyles.chatArea}
          contentContainerStyle={ConversationStyles.chatContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={{ padding: 20, alignItems: 'center' }}>
              <Text style={{ color: Colors.textSecondary }}>No messages to display</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}