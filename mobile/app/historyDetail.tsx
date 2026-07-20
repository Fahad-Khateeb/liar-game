import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, Alert } from 'react-native';
import { apiRequest } from '../services/api';
import { Layout, Typography, Colors } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

interface Message {
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
}

interface DebateDetail {
  roomId: string;
  topic: {
    id: string;
    title: string;
  };
  participants: {
    userId: string;
    username: string;
    role: string;
  }[];
  messages: Message[];
  duration: number;
  startedAt: string;
  endedAt: string;
}

export default function HistoryDetailScreen({ route, navigation }: any) {
  const { roomId } = route.params;
  const [debate, setDebate] = useState<DebateDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchDebateDetail();
  }, []);

  const fetchDebateDetail = async () => {
    try {
      const data = await apiRequest(`/api/history/${roomId}`, 'GET');
      setDebate(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load debate details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getOpponentName = () => {
    if (!debate) return 'Unknown';
    return debate.participants.find(p => p.role === 'listener')?.username || 'Unknown';
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={Layout.historyDetailMessage}>
      <Text style={Typography.historyDetailUsername}>{item.username}</Text>
      <Text style={Typography.historyDetailText}>{item.text}</Text>
      <Text style={Typography.historyDetailTime}>{formatTime(item.timestamp)}</Text>
    </View>
  );

  if (loading) {
    return (
      <View style={Layout.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.loadingText}>Loading debate details...</Text>
      </View>
    );
  }

  if (!debate) {
    return (
      <View style={Layout.container}>
        <Text style={Typography.historyTitle}>History</Text>
        <Text style={Typography.historyEmptyText}>Debate not found.</Text>
      </View>
    );
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <View style={Layout.historyDetailHeader}>
        <Text style={Typography.historyTitle}>Debate Transcript</Text>
        <Text style={Typography.historyDetailTopic}>Topic: {debate.topic.title}</Text>
        <Text style={Typography.historyDetailOpponent}>Opponent: {getOpponentName()}</Text>
        <Text style={Typography.historyDetailDuration}>
          Duration: {Math.floor(debate.duration / 60)}m {debate.duration % 60}s
        </Text>
      </View>

      <FlatList
        data={debate.messages}
        renderItem={renderMessage}
        keyExtractor={(item, index) => `${debate.roomId}-${index}`}
        contentContainerStyle={Layout.historyListContent}
        showsVerticalScrollIndicator={false}
      />

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="HistoryDetail"
      />
    </View>
  );
}