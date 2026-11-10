// mobile/app/matchmaking.tsx

import React, { useEffect, useState, useRef } from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { connectSocket, apiRequest } from '../services/api';
import { Colors, MatchmakingStyles } from './styles';
import { Socket } from 'socket.io-client';

export default function MatchmakingScreen({ route, navigation }: any) {
  const { topicId, duration } = route.params || {};
  const isChallenge = !topicId;
  const [queueStatus, setQueueStatus] = useState('Loading...');
  const socketRef = useRef<Socket | null>(null);
  const userRef = useRef<any>(null);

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
      const userData = await apiRequest('/api/auth/me', 'GET');
      userRef.current = userData;
      console.log('✅ User loaded:', userData.username);

      setQueueStatus('Connecting to server...');
      const socket = await connectSocket();
      if (!socket) {
        throw new Error('Socket connection failed');
      }
      socketRef.current = socket;

      // ✅ Set up listeners FIRST
      socket.on('connect', () => {
        console.log('✅ Socket connected:', socket.id);
      });

      socket.on('classicFound', (data: any) => {
        navigation.replace('Classic', data);
      });

      socket.on('challengeFound', (data: any) => {
        console.log('🎯 Challenge match found!', data);
        navigation.replace('Challenge', data);
      });

      socket.on('connect_error', (error: any) => {
        console.log('❌ Socket error:', error);
        Alert.alert('Error', 'Connection failed');
        navigation.goBack();
      });

      socket.on('matchError', (error: any) => {
        console.log('❌ Match error:', error);
        Alert.alert('Error', error.message || 'Failed to find match');
        navigation.navigate('Home');
      });

      // ✅ THEN emit joinQueue
      setQueueStatus('Searching for opponent...');
      socket.emit('joinQueue', {
        userId: userData._id,
        username: userData.username,
        topicId: topicId || null,
        duration: duration || null,
      });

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
      {!isChallenge && topicId && (
        <>
          <Text style={MatchmakingStyles.subtitle}>Topic: {topicId}</Text>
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