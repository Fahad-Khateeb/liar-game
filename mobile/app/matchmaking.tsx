import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { connectSocket, getSocket, disconnectSocket, getMe } from '../services/api';
import { Layout, Typography, ButtonStyles, Colors } from './styles';

export default function MatchmakingScreen({ route, navigation }: any) {
  const { topic, duration } = route.params;  // ✅ Receive duration from Home
  const [queueStatus, setQueueStatus] = useState('Loading...');
  const socketRef = useRef<any>(null);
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
      const userData = await getMe();
      userRef.current = userData;
      console.log('User loaded:', userData.username);

      setQueueStatus('Connecting to server...');
      const socket = await connectSocket();
      if (!socket) {
        throw new Error('Socket connection failed');
      }
      socketRef.current = socket;

      socket.on('connect', () => {
        console.log('Socket connected:', socket.id);
      });

      socket.on('queued', (data: any) => {
        console.log('Queued event received');
        setQueueStatus(data.message);
      });

      socket.on('matchFound', (data: any) => {
        console.log('Match found!');
        setQueueStatus('Match found! Entering debate...');
        setTimeout(() => {
          navigation.replace('Debate', {
            roomId: data.roomId,
            topic: data.topic,
            opponent: data.opponent
          });
        }, 1000);
      });

      socket.on('connect_error', (error: any) => {
        console.log('Socket error:', error);
        Alert.alert('Error', 'Connection failed');
        navigation.goBack();
      });

      // ✅ Join queue with duration from Home
      setQueueStatus('Searching for opponent...');
      socket.emit('joinQueue', {
        userId: userData._id,
        username: userData.username,
        topicId: topic._id,
        topicTitle: topic.title,
        duration: duration  // ✅ Use duration from Home
      });
      
      console.log('Join queue emitted for:', userData.username);
      
    } catch (error) {
      console.log('Init error:', error);
      Alert.alert('Error', 'Failed to initialize matchmaking');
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
    <View style={Layout.container}>
      <Text style={Typography.title}>Matchmaking</Text>
      <Text style={Typography.topicSubtitle}>Topic: {topic.title}</Text>
      <Text style={Typography.durationLabel}>Duration: {duration / 60} minutes</Text>
      
      <View style={Layout.queueContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.statusText}>{queueStatus}</Text>
        <Text style={Typography.waitingText}>Looking for opponent...</Text>
      </View>
      
      <TouchableOpacity style={ButtonStyles.secondary} onPress={handleCancel}>
        <Text style={[Typography.buttonText, { color: Colors.primary }]}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}