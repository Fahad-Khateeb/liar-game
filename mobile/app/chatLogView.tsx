// mobile/app/chatLogView.tsx
import React from 'react';
import { View, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../app/components/Text';
import { Colors, ConversationStyles } from './styles';
import Sidebar, { SideBarButton } from './components/Sidebar';

interface Message {
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
}

export default function ChatLogView({ route, navigation }: any) {
  const { messages, topic, participants, mode } = route.params || {};
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwn = item.userId === 'current_user_id'; // or use participants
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
              {item.username}
            </Text>
            <Text style={ConversationStyles.msgTime}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={ConversationStyles.msgText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <View style={ConversationStyles.container}>
        {/* Header */}
        <View style={ConversationStyles.header}>
          <Text style={ConversationStyles.title}>
            {mode === 'challenge' ? '🎯 Challenge Log' : '📜 Conversation Log'}
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={{ fontSize: 18, color: Colors.text }}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          data={messages || []}
          renderItem={renderMessage}
          keyExtractor={(_, index) => String(index)}
          style={ConversationStyles.chatArea}
          contentContainerStyle={ConversationStyles.chatContent}
          showsVerticalScrollIndicator={false}
        />

        <SideBarButton onPress={() => setSidebarOpen(true)} />
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          navigation={navigation}
          currentScreen="History"
        />
      </View>
    </SafeAreaView>
  );
}