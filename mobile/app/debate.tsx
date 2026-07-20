import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, Alert } from 'react-native';
import { getSocket, getMe } from '../services/api';
import { Layout, Typography, ButtonStyles, InputStyles, Colors } from './styles';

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
  const { roomId, topic, opponent } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [timer, setTimer] = useState<TimerState>({ timeLeft: 300, isRunning: false });
  const [opponentTyping, setOpponentTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const socket = getSocket();

  useEffect(() => {
    loadUserAndSetup();
    return () => {
      if (socket) {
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

      if (!socket) {
        Alert.alert('Error', 'Lost connection to server');
        navigation.goBack();
        return;
      }

      if (!socket.connected) {
        console.log('⚠️ Socket disconnected, reconnecting...');
        socket.connect();
      }

      console.log('📡 Joining debate room:', roomId);
      socket.emit('joinDebate', { 
        roomId, 
        userId: user._id, 
        username: user.username
      });

      socket.on('newMessage', (message: Message) => {
        console.log('📩 Received message:', message);
        setMessages(prev => [...prev, message]);
      });

      socket.on('timerUpdate', ({ timeLeft }: { timeLeft: number }) => {
        if (timeLeft % 10 === 0 || timeLeft < 5) {
          console.log(`⏱️ Timer update: ${timeLeft}s`);
        }
        setTimer({ timeLeft, isRunning: timeLeft > 0 });
      });

      socket.on('timerEnd', ({ roomId }: { roomId: string }) => {
        console.log('⏱️ Timer ended for room:', roomId);
        setTimer({ timeLeft: 0, isRunning: false });
        Alert.alert('Time\'s Up!', 'The debate has ended.');
      });

      socket.on('userTyping', ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
        if (userId !== socket.id) {
          setOpponentTyping(isTyping);
        }
      });

      socket.on('debateEnded', ({ roomId }: { roomId: string }) => {
        console.log(`🏁 Debate ended for room ${roomId}`);
        Alert.alert('Debate Ended', 'The debate has been ended.');
        navigation.navigate('Home');
      });

      // Set initial timer state (will be updated by backend)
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
    setMessages(prev => [...prev, message]);
    setInputText('');
    // Stop typing indicator
    setIsTyping(false);
    socket.emit('typing', { roomId, isTyping: false });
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
        Layout.messageWrapper,
        isOwnMessage ? Layout.ownMessageWrapper : Layout.opponentMessageWrapper
      ]}>
        <View style={[
          Layout.messageBubble,
          isOwnMessage ? Layout.ownMessageBubble : Layout.opponentMessageBubble
        ]}>
          <View style={Layout.messageMeta}>
            <Text style={Typography.messageUsername}>
              {isOwnMessage ? 'You' : item.username}
            </Text>
            <Text style={Typography.messageTime}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={Typography.messageText}>{item.text}</Text>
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
          onPress: () => {
            // Just emit leaveDebate – the backend will handle cleanup
            if (socket) {
              socket.emit('leaveDebate', { roomId });
            }
          }
        }
      ]
    );
  };

  return (
    <View style={Layout.container}>
      <View style={Layout.header}>
        <Text style={Typography.title}>Debate</Text>
        <Text style={Typography.topicText}>Topic: {topic.title}</Text>
        <Text style={Typography.opponentText}>Opponent: {opponent}</Text>
        
        <View style={Layout.timerContainer}>
          <Text style={[Typography.timerText, { color: getTimerColor(timer.timeLeft) }]}>
            ⏱️ {formatTime(timer.timeLeft)}
          </Text>
          <Text style={timer.isRunning ? Typography.timerStatusActive : Typography.timerStatusEnded}>
            {timer.isRunning ? '⏳ Active' : '⏹️ Ended'}
          </Text>
        </View>
        <TouchableOpacity 
          style={ButtonStyles.endButton} 
          onPress={handleEndDebate}
        >
          <Text style={ButtonStyles.endButtonText}>⏹ End Debate</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        style={Layout.chatArea}
        contentContainerStyle={Layout.chatContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Typing Indicator */}
      {opponentTyping && (
        <View style={Layout.typingIndicatorContainer}>
          <Text style={Typography.typingIndicator}>Opponent is typing...</Text>
        </View>
      )}

      <View style={Layout.inputContainer}>
        <TextInput
          style={InputStyles.debateInput}
          placeholder="Type your argument..."
          placeholderTextColor={Colors.textSecondary}
          value={inputText}
          onChangeText={handleTextChange}
          editable={timer.isRunning}
        />
        <TouchableOpacity 
          style={[
            ButtonStyles.sendButton,
            (!timer.isRunning || !inputText.trim()) && ButtonStyles.sendButtonDisabled
          ]} 
          onPress={sendMessage}
          disabled={!timer.isRunning || !inputText.trim()}
        >
          <Text style={Typography.sendButtonText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}