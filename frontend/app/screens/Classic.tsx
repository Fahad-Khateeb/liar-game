// frontend/app/Classic.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Alert, View, TouchableOpacity, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getSocket, apiRequest } from '../services/api';
import { Colors, ConversationStyles } from '../styles';
import { Text } from '../components';
import { ChatView } from '../components';
import { runAnalysis } from '../services/analysis';
import { updateConversationExportStatus, getTopicById } from '../services/localStorage';
import { ChatViewHandle } from '../types';
import { useFocusEffect } from '@react-navigation/native';
import { formatTimer } from '../utils'
import { ClickableUsername } from '../components';

export default function ClassicScreen({ route, navigation }: any) {
  const startedAt = Date.now();
  const { roomId, userId, username, opponent, opponentId, topicId, duration } = route.params || {};
  const { user } = useAuth();
  const socket = getSocket();
  const chatRef = useRef<ChatViewHandle>(null);

  const [timeLeft, setTimeLeft] = useState<number>(duration);
  const [topic, setTopic] = useState<any>(null);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(id);
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!roomId || !socket || !user) return;
      socket.emit('joinClassic', { roomId, userId, username, opponentId, opponent, topicId, duration });

      const onClassicStateSync = (data: any) => {
        if (data.messages) chatRef.current?.setMessages(data.messages);
        setTimeLeft(data.timeLeft);
      };

      socket.on('classicStateSync', onClassicStateSync);
      return () => { socket.off('classicStateSync', onClassicStateSync); };
    }, [roomId, socket, user])
  );

  useEffect(() => {
    getTopicById(topicId).then(setTopic);
  }, [topicId]);

  useEffect(() => {
    if (!roomId || !socket) return;

    const onTimerSync = (data: { timeLeft: number }) => setTimeLeft(data.timeLeft);
    const onTimerEnd = () => Alert.alert('⏰ Time\'s Up', 'The conversation time has ended.');

    const onClassicEnded = async () => {
      try {
        const endedAt = Date.now();
        await runAnalysis([roomId, userId, username, opponentId, opponent, chatRef.current?.getMessages(), topic, undefined, startedAt, endedAt]);
        Alert.alert('✅ Session Completed', 'Your log and analysis have been saved. Would you like to request export?', [
          { text: 'Later', style: 'cancel' },
          { text: 'Request Export', onPress: async () => {
              await apiRequest('/api/users/export/request', 'POST', { roomId, receiverId: opponentId });
              await updateConversationExportStatus(roomId, 'pending');
              Alert.alert('📤 Export Requested', 'Your request has been sent.');
          }}
        ]);
      } catch (error) {
        console.error('❌ Classic save/analysis failed:', error);
        Alert.alert('Error', 'Failed to save session.');
      }
      navigation.navigate('Home');
    };

    socket.on('classicTimerSync', onTimerSync);
    socket.on('timerEnd', onTimerEnd);
    socket.on('classicEnded', onClassicEnded);
    return () => {
      socket.off('classicTimerSync', onTimerSync);
      socket.off('timerEnd', onTimerEnd);
      socket.off('classicEnded', onClassicEnded);
    };
  }, [roomId, socket, topic, userId, username, opponent, opponentId]);

  const handleEnd = () => {
    Alert.alert('End Conversation', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'End', style: 'destructive', onPress: () => { socket?.emit('endClassic', { roomId }); navigation.navigate('Home'); } }
    ]);
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
        <View style={ConversationStyles.container}>
          
          {/* Header Block */}
          <View style={ConversationStyles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
              <Text style={ConversationStyles.title}>{topic?.title || 'Classic'}</Text>
              {topic?.category && (
                <View style={{ backgroundColor: Colors.getCategoryColor(topic.category) + '33', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 4, marginLeft: 8 }}>
                  <Text style={{ color: Colors.getCategoryColor(topic.category), fontSize: 10, fontWeight: 'bold', textTransform: 'uppercase' }}>
                    {topic.category}
                  </Text>
                </View>
              )}
                <Text style={ConversationStyles.opponent}><ClickableUsername userId={opponentId} username={opponent} navigation={navigation} /></Text>
            </View>
            
          </View>

          {/* Timer & End Row */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, marginBottom: 8, paddingHorizontal: 16 }}>
            <Text style={[ConversationStyles.timerText, { color: timeLeft < 60 ? Colors.error : Colors.primary }]}>⏱️ {formatTimer(timeLeft)}</Text>
            <TouchableOpacity style={ConversationStyles.endBtn} onPress={handleEnd}>
              <Text style={ConversationStyles.endBtnText}>⏹</Text>
            </TouchableOpacity>
          </View>

          <ChatView ref={chatRef} roomId={roomId} userId={userId} username={username} socket={socket} styles={ConversationStyles} />
        </View>
      </KeyboardAvoidingView>
    </TouchableWithoutFeedback>
  );
}