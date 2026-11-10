// mobile/app/components/OngoingConversationRibbon.tsx

import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getSocket } from '../../services/api';
import { ORStyles } from '../styles/OnGoingConversationRibbon';

interface ClassicState {
  mode: 'classic' | null;
  roomId: string | null;
  userId: string | null;
  username: string | null;
  opponentId: string | null;
  opponent: string | null;
  topicId: number | null;
  duration: number | null;
}

interface ChallengeState {
  mode: 'challenge' | null;
  roomId: string | null;
  userId: string | null;
  username: string | null;
  opponentId: string | null;
  opponent: string | null;
}

export default function OngoingConversationRibbon() {
  const navigation = useNavigation<any>();
  const [classicState, setClassicState] = useState<ClassicState>({
    mode: null,
    roomId: null,
    userId: null,
    username: null,
    opponentId: null,
    opponent: null,
    topicId: null,
    duration: null
  });
  const [challengeState, setChallengeState] = useState<ChallengeState>({
    mode: null,
    roomId: null,
    userId: null,
    username: null,
    opponentId: null,
    opponent: null
  });
  const [socketReady, setSocketReady] = useState(false);

  useEffect(() => {
    let attempts = 0;
    const maxAttempts = 10;
    const checkSocket = () => {
      const socket = getSocket();
      if (socket?.connected) {
        console.log('🔔 Ribbon: socket found, connected');
        setSocketReady(true);
        return;
      }
      attempts++;
      if (attempts < maxAttempts) {
        setTimeout(checkSocket, 200);
      } else {
        console.log('🔔 Ribbon: socket not ready after max attempts');
      }
    };
    checkSocket();
  }, []);

  useEffect(() => {
    if (!socketReady) return;
    const socket = getSocket();
    if (!socket) return;

    const checkSession = () => {
      console.log('🔔 Ribbon: checking active session');
      socket.emit('checkActiveSession');
    };

    const onClassicFound = (data: any) => {
      if (data.roomId) {
        setClassicState({
          mode: 'classic',
          roomId: data.roomId,
          userId: data.userId,
          username: data.username,
          opponentId: data.opponentId,
          opponent: data.opponent,
          topicId: data.topicId,
          duration: data.duration
        });
      }
    };

    const onChallengeFound = (data: any) => {
      console.log('🔔 Ribbon: challengeFound received', data);
      if (data.roomId) {
        setChallengeState({
          mode: 'challenge',
          roomId: data.roomId,
          userId: data.userId,
          username: data.username,
          opponentId: data.opponentId,
          opponent: data.opponent
        });
      }
    };

    const onClassicEnded = () => {
      console.log('🔔 Ribbon: classicEnded received, clearing classic state');
      setClassicState({
        mode: null,
        roomId: null,
        userId: null,
        username: null,
        opponentId: null,
        opponent: null,
        topicId: null,
        duration: null
      });
    };

    const onChallengeEnded = () => {
      console.log('🔔 Ribbon: challengeEnded received, clearing challenge state');
      setChallengeState({
        mode: null,
        roomId: null,
        userId: null,
        username: null,
        opponentId: null,
        opponent: null
      });
    };

    socket.on('classicFound', onClassicFound);
    socket.on('challengeFound', onChallengeFound);
    socket.on('classicEnded', onClassicEnded);
    socket.on('challengeEnded', onChallengeEnded);
    socket.on('reconnect', checkSession);

    checkSession();

    return () => {
      socket.off('classicFound', onClassicFound);
      socket.off('challengeFound', onChallengeFound);
      socket.off('classicEnded', onClassicEnded);
      socket.off('challengeEnded', onChallengeEnded);
      socket.off('reconnect', checkSession);
    };
  }, [socketReady]);

  const activeMode = classicState.mode || challengeState.mode;
  const activeRoomId = classicState.roomId || challengeState.roomId;

  if (!activeMode || !activeRoomId) return null;

  const handlePress = () => {
    if (classicState.mode === 'classic') {
      const { mode, ...rest } = classicState;
      navigation.navigate('Classic', rest);
    } else if (challengeState.mode === 'challenge') {
      const { mode, ...rest } = challengeState;
      navigation.navigate('Challenge', rest);
    }
  };

  const isClassic = classicState.mode === 'classic';

  return (
    <TouchableOpacity style={ORStyles.floatingButton} onPress={handlePress} activeOpacity={0.8}>
      <View style={ORStyles.buttonContent}>
        <Text style={ORStyles.icon}>{isClassic ? '💬' : '🎯'}</Text>
        <View style={ORStyles.textContainer}>
          <Text style={ORStyles.title}>{isClassic ? 'Classic' : 'Challenge'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}