import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { apiRequest } from '../services/api';
import { Layout, Typography, Colors } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

interface DebateHistory {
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
  duration: number;
  endedAt: string;
}

export default function HistoryScreen({ navigation }: any) {
  const [debates, setDebates] = useState<DebateHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await apiRequest('/api/history', 'GET');
      setDebates(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load debate history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getOpponentName = (participants: any[]) => {
    return participants.find(p => p.role === 'listener')?.username || 'Unknown';
  };

  const renderDebate = ({ item }: { item: DebateHistory }) => (
    <TouchableOpacity 
      style={Layout.historyCard}
      onPress={() => navigation.navigate('HistoryDetail', { roomId: item.roomId })}
    >
      <Text style={Typography.historyCardTitle}>{item.topic.title}</Text>
      <Text style={Typography.historyCardMeta}>Opponent: {getOpponentName(item.participants)}</Text>
      <Text style={Typography.historyCardMeta}>Duration: {Math.floor(item.duration / 60)}m {item.duration % 60}s</Text>
      <Text style={Typography.historyCardDate}>{formatDate(item.endedAt)}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={Layout.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={Typography.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (debates.length === 0) {
    return (
      <View style={Layout.container}>
        <Text style={Typography.historyTitle}>History</Text>
        <Text style={Typography.historyEmptyText}>No debates yet. Start a debate to see your history here!</Text>
      </View>
    );
  }

  return (
    <View style={Layout.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <Text style={Typography.historyTitle}>History</Text>
      <FlatList
        data={debates}
        renderItem={renderDebate}
        keyExtractor={(item) => item.roomId}
        contentContainerStyle={Layout.historyListContent}
        showsVerticalScrollIndicator={false}
      />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="History"
      />
    </View>
  );
}