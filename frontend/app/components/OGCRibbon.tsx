// frontend/app/components/OGCRibbon.tsx

import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getSocket } from '../services/api';
import { ORStyles } from '../styles';
import { Ribbon } from '../types';

export default function OGCRibbon() {
  const navigation = useNavigation<any>();
  const [ribbon, setRibbon] = useState<Ribbon | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let n = 0;
    const tick = () => {
      const s = getSocket();
      if (s?.connected) return setReady(true);
      if (++n < 20) setTimeout(tick, 200);
    };
    tick();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const socket = getSocket();
    if (!socket) return;

    const check = () => socket.emit('checkActiveSession');
    const onFound = (d: any) => d.roomId && setRibbon(d);
    const onEnd = () => setRibbon(null);

    socket.on('classicFound', onFound);
    socket.on('challengeFound', onFound);
    socket.on('classicEnded', onEnd);
    socket.on('challengeEnded', onEnd);
    socket.on('reconnect', check);
    check();

    return () => {
      socket.off('classicFound', onFound);
      socket.off('challengeFound', onFound);
      socket.off('classicEnded', onEnd);
      socket.off('challengeEnded', onEnd);
      socket.off('reconnect', check);
    };
  }, [ready]);

  if (!ribbon) return null;

  const go = () => navigation.navigate(
    ribbon.topicId != null ? 'Classic' : 'Challenge',
    ribbon
  );

  return (
    <TouchableOpacity style={ORStyles.floatingButton} onPress={go} activeOpacity={0.8}>
      <View style={ORStyles.buttonContent}>
        <Text style={ORStyles.icon}>{ribbon.topicId != null ? '💬' : '🎯'}</Text>
        <View style={ORStyles.textContainer}>
          <Text style={ORStyles.title}>{ribbon.topicId != null ? 'Classic' : 'Challenge'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}