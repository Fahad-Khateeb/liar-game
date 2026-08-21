// mobile/app/conversation/classic/ClassicScreen.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Alert, View, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { getSocket } from '../../../services/api';
import { Colors, ConversationStyles } from '../../styles';
import { Text } from '../../components/Text';
import { useConversation } from '../../context/ConversationContext';
import { requestConversationAnalysis } from '../../../services/api';
import { saveReportLocal, saveConversationLog, getConversationLog, updateConversationExportStatus } from '../../../services/localStorage';
import { apiRequest } from '../../../services/api';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

export default function ClassicScreen({ route, navigation }: any) {
  const { roomId } = route.params || {};
  const [timeLeft, setTimeLeft] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [opponentTyping, setOpponentTyping] = useState(false);
  const [opponent, setOpponent] = useState('');
  const [topic, setTopic] = useState<any>(null);
  const [duration, setDuration] = useState(0);
  const [messages, setMessages] = useState<Message[]>([]);

  const socket = getSocket();
  const { user } = useAuth();
  const flatListRef = useRef<FlatList>(null);
  const { setIsInConversation } = useConversation();

  // Join room on mount
  useEffect(() => {
    if (!roomId || !socket || !user) return;

    setIsInConversation(true);

    // Get topic and duration from navigation params or default
    const topicData = route.params?.topic || { title: 'Conversation', id: 'default' };
    const durationData = route.params?.duration || 300;
    setTopic(topicData);
    setDuration(durationData);

    // Fetch opponent info from backend or use param
    const opponentName = route.params?.opponent || 'Opponent';
    setOpponent(opponentName);

    socket.emit('joinClassic', {
      roomId,
      userId: user.id,
      username: user.username,
      topicId: topicData.id || 'default',
      duration: durationData
    });

    // Socket event listeners
    const onTimerUpdate = (data: { timeLeft: number }) => {
      setTimeLeft(data.timeLeft);
    };

    const onTimerEnd = () => {
      Alert.alert('⏰ Time\'s Up', 'The conversation time has ended.');
    };

    const onNewMessage = (message: Message) => {
      setMessages(prev => [...prev, message]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    };

    const onUserTyping = ({ isTyping }: { isTyping: boolean }) => {
      setOpponentTyping(isTyping);
    };

    const onConversationEnded = async (data: { reason: string }) => {
      if (data.reason === 'completed') {
        await triggerAnalysis();
        await saveConversation();
        
        Alert.alert(
          '✅ Session Completed',
          'Your log and analysis have been saved. Would you like to request export?',
          [
            { text: 'Later', style: 'cancel' },
            {
            text: 'Request Export',
            onPress: async () => {
              const log = await getConversationLog(roomId);
              const receiver = log?.participants?.find((p: any) => p.userId !== user?.id);
              if (receiver) {
              await apiRequest('/api/export/update', 'POST', {
                roomId,
                receiverId: receiver.userId
              });
              await updateConversationExportStatus(roomId, 'pending');
              Alert.alert('📤 Export Requested', 'Your request has been sent.');
              }
            }
            }
          ]
        );
      } else {
          Alert.alert('Session Cancelled', 'The session was cancelled.');
      }
      navigation.navigate('Home');
    };

    socket.on('timerUpdate', onTimerUpdate);
    socket.on('timerEnd', onTimerEnd);
    socket.on('newMessage', onNewMessage);
    socket.on('userTyping', onUserTyping);
    socket.on('conversationEnded', onConversationEnded);

    return () => {
      socket.off('timerUpdate', onTimerUpdate);
      socket.off('timerEnd', onTimerEnd);
      socket.off('newMessage', onNewMessage);
      socket.off('userTyping', onUserTyping);
      socket.off('conversationEnded', onConversationEnded);
      setIsInConversation(false);
    };
  }, [roomId, socket, user]);

  const triggerAnalysis = useCallback(async () => {
    if (!user || !roomId) return;
    
    const formattedMessages = messages.map(msg => ({
      text: msg.text,
      sender: msg.userId === user.id ? 'user' : 'opponent',
      senderId: msg.userId
    }));
    
    try {
      const result = await requestConversationAnalysis(
        roomId,
        formattedMessages,
        topic?.title || 'Classic Conversation',
        opponent || 'Opponent',
        duration,
        'classic'
      );
      console.log('📊 Classic analysis result:', result);
      setAnalysisResult(result);
      await saveReportLocal(result.report || result);
    } catch (error) {
      console.error('❌ Classic analysis failed:', error);
    }
  }, [roomId, topic, opponent, duration, user, messages]);

  const saveConversation = async () => {
    await saveConversationLog(roomId, {
      roomId,
      topic,
      mode: 'classic',
      participants: [
        { userId: user?.id, username: user?.username },
        { userId: 'unknown', username: opponent || 'Opponent' }
      ],
      messages,
      duration,
      startedAt: new Date(),
      endedAt: new Date(),
      report: analysisResult
    });
  };

  const handleEnd = () => {
    Alert.alert(
      'End Conversation',
      'Are you sure you want to end this conversation?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Conversation',
          style: 'destructive',
          onPress: () => {
            if (socket) {
              socket.emit('endConversation', { roomId });
            }
            navigation.navigate('Home');
          }
        }
      ]
    );
  };

  const sendMessage = () => {
    if (!socket || !user || !inputText.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      userId: user.id,
      username: user.username,
      timestamp: new Date(),
    };

    socket.emit('sendMessage', { roomId, message });
    setMessages(prev => [...prev, message]);
    setInputText('');
    setIsTyping(false);
    socket.emit('typing', { roomId, isTyping: false });
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleTextChange = (text: string) => {
    setInputText(text);
    const typing = text.length > 0;
    if (typing !== isTyping) {
      setIsTyping(typing);
      socket?.emit('typing', { roomId, isTyping: typing });
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    if (item.userId === 'system') {
      return (
        <View style={ConversationStyles.systemMessageContainer}>
          <Text style={ConversationStyles.systemMessageText}>{item.text}</Text>
        </View>
      );
    }
    
    const isOwn = item.userId === user?.id;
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
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
          <View style={ConversationStyles.container}>
            {/* Header */}
            <View style={ConversationStyles.header}>
              <Text style={ConversationStyles.title}>{topic?.title || 'Conversation'}</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                <Text style={[ConversationStyles.timerText, { color: timeLeft < 60 ? Colors.error : Colors.primary }]}>
                  ⏱️ {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                </Text>
                <TouchableOpacity style={ConversationStyles.endBtn} onPress={handleEnd}>
                  <Text style={ConversationStyles.endBtnText}>⏹</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Messages */}
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item, index) => item.id || `msg-${index}-${item.timestamp}`}
              style={ConversationStyles.chatArea}
              contentContainerStyle={ConversationStyles.chatContent}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            />

            {/* Input */}
            <View style={ConversationStyles.inputRow}>
              <TextInput
                style={ConversationStyles.input}
                placeholder="Type your message..."
                placeholderTextColor={Colors.textSecondary}
                value={inputText}
                onChangeText={handleTextChange}
                multiline
                maxLength={500}
              />
              <TouchableOpacity 
                style={[ConversationStyles.sendBtn, !inputText.trim() && ConversationStyles.sendBtnDisabled]} 
                onPress={sendMessage}
                disabled={!inputText.trim()}
              >
                <Text style={ConversationStyles.sendBtnText}>Send</Text>
              </TouchableOpacity>
            </View>

            {opponentTyping && (
              <View style={ConversationStyles.typingBox}>
                <Text style={ConversationStyles.typingIndicator}>Opponent is typing...</Text>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}