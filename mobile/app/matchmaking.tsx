// mobile/app/matchmaking.tsx
import React, { useEffect, useState, useRef } from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { connectSocket, getMe } from '../services/api';
import { Colors, MatchmakingStyles } from './styles';
import { Socket } from 'socket.io-client';
import { useConversation } from './context/ConversationContext';

export default function MatchmakingScreen({ route, navigation }: any) {
  const { topic, duration, mode } = route.params || {};
  const isChallenge = mode === 'challenge';
  const [queueStatus, setQueueStatus] = useState('Loading...');
  const socketRef = useRef<Socket | null>(null);
  const userRef = useRef<any>(null);
  const { setIsInConversation } = useConversation();

  useEffect(() => {
    init();
    return () => {
      if (socketRef.current) {
        socketRef.current.emit('leaveQueue');
      }
    };
  }, []);

  const init = async () => {
    try {
      setQueueStatus('Loading user data...');
      const userData = await getMe();
      userRef.current = userData;
      console.log('✅ User loaded:', userData.username);

      setQueueStatus('Connecting to server...');
      const socket = await connectSocket();
      if (!socket) {
        throw new Error('Socket connection failed');
      }
      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('✅ Socket connected:', socket.id);
      });

      socket.on('queued', (data: any) => {
        console.log('✅ Queued event received');
        setQueueStatus(data.message || 'Waiting for opponent...');
      });

      socket.on('classicFound', (data: any) => {
        console.log('🎯 Classic match found!', data);
        setIsInConversation(true);
        navigation.replace('Classic', { 
          roomId: data.roomId, 
          opponent: data.opponent,
          topicId: data.topicId,
          opponentId: data.opponentId,
          mode: mode
         });
      });

      socket.on('challengeFound', (data: any) => {
        console.log('🎯 Challenge match found!', data);
        setIsInConversation(true);
        console.log('🔌 Socket connected?', socket.connected);
        navigation.replace('Challenge', { 
          roomId: data.roomId, 
          opponent: data.opponent,
          opponentId: data.opponentId ,
          mode: mode
         });
      });

      socket.on('connect_error', (error: any) => {
        console.log('❌ Socket error:', error);
        Alert.alert('Error', 'Connection failed');
        navigation.goBack();
      });

      socket.on('matchError', (error: any) => {
        console.log('❌ Match error:', error);
        Alert.alert('Error', error.message || 'Failed to find match');
        navigation.goBack();
      });

      setQueueStatus('Searching for opponent...');
      socket.emit('joinQueue', {
        userId: userData._id,
        username: userData.username,
        topicId: isChallenge ? null : topic?._id || null,
        topicTitle: isChallenge ? null : topic?.title || null,
        duration: isChallenge ? null : duration || 300
      });
      
      console.log('📋 Join queue emitted for:', userData.username, 'mode:', mode);
      
    } catch (error: any) {
      console.log('❌ Init error:', error);
      Alert.alert('Error', error.message || 'Failed to initialize matchmaking');
      navigation.goBack();
    }
  };

  const handleCancel = () => {
    if (socketRef.current) {
      socketRef.current.emit('leaveQueue');
    }
    navigation.goBack();
  };

  return (
    <View style={MatchmakingStyles.container}>
      <Text style={MatchmakingStyles.title}>
        {isChallenge ? '🎯 Challenge Matchmaking' : 'Matchmaking'}
      </Text>
      {!isChallenge && topic && (
        <>
          <Text style={MatchmakingStyles.subtitle}>Topic: {topic.title}</Text>
          <Text style={MatchmakingStyles.duration}>Duration: {duration / 60} minutes</Text>
        </>
      )}
      {isChallenge && (
        <Text style={MatchmakingStyles.subtitle}>Finding opponent for a challenge...</Text>
      )}
      
      <View style={MatchmakingStyles.queueBox}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={MatchmakingStyles.status}>{queueStatus}</Text>
        <Text style={MatchmakingStyles.waiting}>Looking for opponent...</Text>
      </View>
      
      <TouchableOpacity style={MatchmakingStyles.btn} onPress={handleCancel}>
        <Text style={[MatchmakingStyles.btnText, { color: Colors.primary }]}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}