import React, { useEffect, useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../app/components/Text';
import { getSocket, getMe, apiRequest } from '../services/api';
import { useDebate } from './context/DebateContext';
import { Colors, DebateStyles } from './styles';
import { saveDebateLog, getDebateLog, getAllDebateLogs } from '../services/localStorage';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

interface TimerState {
  timeLeft: number;
  isRunning: boolean;
}

export default function DebateScreen({ route, navigation }: any) {
  const { roomId, topic, opponent, isHistory, messages: historyMessages } = route.params;
  const [inputText, setInputText] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [timer, setTimer] = useState<TimerState>({ timeLeft: 300, isRunning: false });
  const [opponentTyping, setOpponentTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const socket = getSocket();
  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);
  
  const { 
    setIsInDebate, 
    setDebateDetails, 
    debateMessages, 
    setDebateMessages, 
    addDebateMessage,
    clearDebateMessages 
  } = useDebate();
  
  const messages = isHistory ? (historyMessages || []) : debateMessages;

  useEffect(() => {
    if (!isHistory) {
      setIsInDebate(true);
      setDebateDetails(roomId, topic, opponent);
      console.log('🔴 Debate started - isInDebate: true');
      console.log('📝 Debate details:', { roomId, topic, opponent });
    } else if (isHistory && historyMessages) {
      setDebateMessages(historyMessages);
      console.log('📚 History view - loaded messages:', historyMessages.length);
    }
    
    return () => {
      if (!isHistory) {
        clearDebateMessages();
      }
    };
  }, [isHistory]);

  const saveDebateLogLocally = async () => {
    try {
      const debateLog = {
        roomId: roomId,
        topic: topic,
        participants: [
          { userId: currentUser?._id, username: currentUser?.username },
          { userId: 'unknown', username: opponent || 'Opponent' }
        ],
        messages: messages,
        duration: 300 - timer.timeLeft,
        startedAt: new Date(Date.now() - (300 - timer.timeLeft) * 1000),
        endedAt: new Date()
      };
      
      console.log('💾 Saving debate log with roomId:', roomId);
      console.log('📝 Messages count:', messages.length);
      
      await saveDebateLog(roomId, debateLog);
      
      const saved = await getDebateLog(roomId);
      console.log('✅ Verification - Log saved:', saved ? 'YES' : 'NO');
    } catch (error) {
      console.error('❌ Failed to save debate log:', error);
    }
  };

  const directExportRequest = async (roomId: string) => {
    try {
      console.log('📤 Direct export request for room:', roomId);
      const response = await apiRequest(`/api/history/${roomId}/export-request`, 'POST');
      console.log('✅ Export request response:', response);
      Alert.alert(
        '✅ Export Requested',
        'Your export request has been sent. The other participant will be notified.',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error: any) {
      console.error('❌ Direct export request failed:', error);
      let message = error.message || 'Failed to request export.';
      if (error.message?.includes('pending')) {
        message = 'An export request is already pending.';
      } else if (error.message?.includes('already exported')) {
        message = 'This debate has already been exported.';
      }
      Alert.alert('❌ Export Request Failed', message, [
        { text: 'OK', onPress: () => navigation.navigate('Home') }
      ]);
    }
  };

  useEffect(() => {
    loadUserAndSetup();

    return () => {
      if (socket) {
        if (currentUser) {
          socket.emit('debateInactive', { roomId, userId: currentUser._id });
        }
        socket.off('newMessage');
        socket.off('timerUpdate');
        socket.off('timerEnd');
        socket.off('userTyping');
        socket.off('debateEnded');
      }
    };
  }, []);

  const loadUserAndSetup = async () => {
    try {
      const user = await getMe();
      setCurrentUser(user);
      console.log('✅ Current user loaded:', user.username);

      if (isHistory) {
        console.log('📚 History view - skipping socket setup');
        setTimer({ timeLeft: 300, isRunning: false });
        return;
      }

      if (!socket) {
        Alert.alert('Error', 'Lost connection to server');
        navigation.goBack();
        return;
      }

      if (!socket.connected) {
        console.log('⚠️ Socket disconnected, reconnecting...');
        socket.connect();
      }

      socket.emit('debateActive', { roomId, userId: user._id });
      console.log('📡 Joining debate room:', roomId);
      socket.emit('joinDebate', { roomId, userId: user._id, username: user.username });

      socket.on('newMessage', (message: Message) => {
        console.log('📩 Received message:', message);
        addDebateMessage(message);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      });

      socket.on('timerUpdate', ({ timeLeft }: { timeLeft: number }) => {
        if (timeLeft % 10 === 0 || timeLeft < 5) {
          console.log(`⏱️ Timer update: ${timeLeft}s`);
        }
        setTimer({ timeLeft, isRunning: timeLeft > 0 });
      });

      socket.on('timerEnd', async ({ roomId }: { roomId: string }) => {
        console.log('⏱️ Timer ended for room:', roomId);
        setTimer({ timeLeft: 0, isRunning: false });
        
        await saveDebateLogLocally();
        
        Alert.alert(
          '⏰ Time\'s Up!',
          'The debate has ended. Would you like to export it?',
          [
            { text: '🏠 Home', style: 'cancel', onPress: () => {
              setIsInDebate(false);
              navigation.navigate('Home');
            }},
            { text: '📤 Request Export', onPress: () => directExportRequest(roomId) }
          ]
        );
      });

      socket.on('userTyping', ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
        if (userId !== socket.id) {
          setOpponentTyping(isTyping);
        }
      });

      socket.on('debateEnded', async ({ roomId }: { roomId: string }) => {
        console.log(`🏁 Debate ended for room ${roomId}`);
        
        await saveDebateLogLocally();

        const allLogs = await getAllDebateLogs();
        console.log('📝 Debates in storage:', allLogs.length);
        
        const savedLog = await getDebateLog(roomId);
        console.log('📝 Saved log messages:', savedLog?.messages?.length || 0);

        setIsInDebate(false);
        
        Alert.alert(
          '🏁 Debate Ended',
          'The debate has been ended by the other user.',
          [
            { text: '🏠 Home', style: 'cancel', onPress: () => {
              setIsInDebate(false);
              navigation.navigate('Home')
            }},
            { text: '📤 Request Export', onPress: () => directExportRequest(roomId) }
          ]
        );
      });
      setTimer({ timeLeft: 300, isRunning: true });
    } catch (error) {
      console.log('❌ Failed to get user:', error);
      Alert.alert('Error', 'Failed to load user data');
      navigation.goBack();
    }
  };

  const sendMessage = () => {
    if (!inputText.trim()) return;
    if (!socket) return;
    if (!currentUser) return;
    if (!timer.isRunning) return;

    const message: Message = {
      id: Date.now().toString(),
      text: inputText,
      userId: currentUser._id,
      username: currentUser.username,
      timestamp: new Date(),
    };

    socket.emit('sendMessage', { roomId, message });
    addDebateMessage(message);
    setInputText('');
    setIsTyping(false);
    socket.emit('typing', { roomId, isTyping: false });
    
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleTextChange = (text: string) => {
    setInputText(text);
    if (!isTyping && text.length > 0 && timer.isRunning) {
      setIsTyping(true);
      socket?.emit('typing', { roomId, isTyping: true });
    } else if (isTyping && text.length === 0) {
      setIsTyping(false);
      socket?.emit('typing', { roomId, isTyping: false });
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getTimerColor = (timeLeft: number): string => {
    if (timeLeft > 60) return Colors.primary;
    if (timeLeft > 30) return Colors.timerWarning;
    return Colors.timerDanger;
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.userId === currentUser?._id;
    return (
      <View style={[
        DebateStyles.msgWrapper,
        isOwnMessage ? DebateStyles.msgOwn : DebateStyles.msgOpp
      ]}>
        <View style={[
          DebateStyles.msgBubble,
          isOwnMessage ? DebateStyles.msgBubbleOwn : DebateStyles.msgBubbleOpp
        ]}>
          <View style={DebateStyles.msgMeta}>
            <Text style={DebateStyles.msgUsername}>
              {isOwnMessage ? 'You' : item.username}
            </Text>
            <Text style={DebateStyles.msgTime}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={DebateStyles.msgText}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  const handleEndDebate = () => {
    Alert.alert(
      'End Debate',
      'Are you sure you want to end this debate?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Debate', 
          style: 'destructive',
          onPress: async () => {
            await saveDebateLogLocally();
            setIsInDebate(false);
            if (socket) {
              socket.emit('leaveDebate', { roomId });
            }
            navigation.navigate('Home');
          }
        }
      ]
    );
  };

  if (!currentUser) {
    return (
      <View style={DebateStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={DebateStyles.loadingText}>Connecting...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
          <View style={DebateStyles.container}>
            <View style={DebateStyles.header}>
              <Text style={DebateStyles.title}>{isHistory ? '📜 Debate Log' : 'Debate'}</Text>
              <Text style={DebateStyles.topicText}>Topic: {topic.title}</Text>
              <Text style={DebateStyles.opponentText}>Opponent: {opponent}</Text>
              
              {!isHistory && (
                <View style={DebateStyles.timerBox}>
                  <Text style={[DebateStyles.timerText, { color: getTimerColor(timer.timeLeft) }]}>
                    ⏱️ {formatTime(timer.timeLeft)}
                  </Text>
                  <Text style={timer.isRunning ? DebateStyles.timerStatusActive : DebateStyles.timerStatusEnded}>
                    {timer.isRunning ? '⏳ Active' : '⏹️ Ended'}
                  </Text>
                </View>
              )}
              
              {!isHistory && (
                <TouchableOpacity 
                  style={DebateStyles.endBtn} 
                  onPress={handleEndDebate}
                >
                  <Text style={DebateStyles.endBtnText}>⏹ End Debate</Text>
                </TouchableOpacity>
              )}
            </View>

            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item, index) => item.id || `msg-${index}-${item.timestamp}`}
              style={DebateStyles.chatArea}
              contentContainerStyle={DebateStyles.chatContent}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              ListEmptyComponent={
                isHistory ? (
                  <Text style={{ color: Colors.textSecondary, fontSize: 16, textAlign: 'center' }}>
                    No messages in this debate.
                  </Text>
                ) : null
              }
            />

            {!isHistory && opponentTyping && (
              <View style={DebateStyles.typingBox}>
                <Text style={DebateStyles.typingIndicator}>Opponent is typing...</Text>
              </View>
            )}

            {!isHistory && (
              <View style={DebateStyles.inputRow}>
                <TextInput
                  ref={inputRef}
                  style={DebateStyles.input}
                  placeholder="Type your argument..."
                  placeholderTextColor={Colors.textSecondary}
                  value={inputText}
                  onChangeText={handleTextChange}
                  editable={timer.isRunning}
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity 
                  style={[
                    DebateStyles.sendBtn,
                    (!timer.isRunning || !inputText.trim()) && DebateStyles.sendBtnDisabled
                  ]} 
                  onPress={sendMessage}
                  disabled={!timer.isRunning || !inputText.trim()}
                >
                  <Text style={DebateStyles.sendBtnText}>Send</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}