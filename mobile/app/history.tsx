// history.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { Text } from '../app/components/Text';
import { getAllConversationLogs } from '../services/localStorage';
import { Colors, HistoryStyles } from './styles';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { getCategoryColor } from './utils/categoryColors';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ConversationHistory {
  roomId: string;
  mode?: 'classic' | 'challenge';
  topic: {
    id: string;
    title: string;
    category?: string;
  };
  participants: {
    userId: string;
    username: string;
  }[];
  duration: number;
  startedAt: string;
  endedAt: string;
  exportRequested?: {
    requestedBy: string;
    requestedAt: string | null;
    status: 'pending' | 'approved' | 'rejected' | 'expired' | 'none';
  };
  exportStatus?: 'approved' | 'rejected';
}

export default function HistoryScreen({ navigation }: any) {
  const [history, setHistory] = useState<ConversationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const clearAllHistory = async () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to delete all conversation history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              const keys = await AsyncStorage.getAllKeys();
              const logKeys = keys.filter(k => k.startsWith('conversation_') || k.startsWith('analysis_'));
              await AsyncStorage.multiRemove(logKeys);
              setHistory([]);
              Alert.alert('Cleared', 'All history has been cleared.');
            } catch (error) {
              Alert.alert('Error', 'Failed to clear history');
            }
          }
        }
      ]
    );
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const logs = await getAllConversationLogs();
      // Sort by startedAt descending (latest first)
      const sortedLogs = logs.sort((a, b) => {
        const dateA = new Date(a.startedAt).getTime();
        const dateB = new Date(b.startedAt).getTime();
        return dateB - dateA;
      });
      setHistory(sortedLogs);
    } catch (error) {
      Alert.alert('Error', 'Failed to load history');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchHistory();
  };

  const formatDateTime = (dateString: string) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || seconds < 0) return '0m';
    const mins = Math.floor(seconds / 60);
    return `${mins}m`;
  };

  const renderItem = ({ item }: { item: ConversationHistory }) => {
    const categoryColor = getCategoryColor(item.topic?.category);
    const mode = item.mode || 'classic';

    return (
      <TouchableOpacity
        style={HistoryStyles.card}
        onPress={() => {
          console.log('🔄 Navigating to HistoryDetail with roomId:', item.roomId);
          navigation.navigate('HistoryDetail', { roomId: item.roomId });
        }}
        activeOpacity={0.7}
      >
        <View style={HistoryStyles.cardHeader}>
          <View style={[HistoryStyles.categoryTag, { backgroundColor: categoryColor + '33' }]}>
            <Text style={[HistoryStyles.categoryText, { color: categoryColor }]}>
              {item.topic?.category || 'General'}
            </Text>
          </View>
          <View style={HistoryStyles.cardTags}>
            {item.exportStatus === 'approved' && (
              <Text style={{ fontSize: 11, color: Colors.primary }}>📤 Exported</Text>
            )}
            <Text style={[
              HistoryStyles.modeTag,
              mode === 'challenge' ? HistoryStyles.modeTagChallenge : HistoryStyles.modeTagClassic
            ]}>
              {mode === 'challenge' ? '🎯 Challenge' : '💬 Classic'}
            </Text>
          </View>
        </View>

        <Text style={HistoryStyles.topicTitle} numberOfLines={1}>
          {item.topic.title}
        </Text>

        <View style={HistoryStyles.cardMeta}>
          <Text style={HistoryStyles.participants}>
            {item.participants.map(p => p.username).join(', ')}
          </Text>
          <Text style={HistoryStyles.cardDate}>
            {formatDateTime(item.startedAt)}
          </Text>
        </View>

        <View style={HistoryStyles.cardMetaBottom}>
          <Text style={HistoryStyles.duration}>
            ⏱️ {formatDuration(item.duration)}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={HistoryStyles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={HistoryStyles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={HistoryStyles.container}>
      <View style={HistoryStyles.header}>
        <Text style={HistoryStyles.title}>📜 Conversation History</Text>
        <TouchableOpacity onPress={clearAllHistory}>
          <Text style={{ color: Colors.error, fontSize: 14 }}>🗑️ Clear</Text>
        </TouchableOpacity>
      </View>

      {history.length === 0 ? (
        <View style={HistoryStyles.emptyContainer}>
          <Text style={HistoryStyles.emptyIcon}>🎯</Text>
          <Text style={HistoryStyles.emptyTitle}>No Conversations Yet</Text>
          <Text style={HistoryStyles.emptyText}>
            Start a conversation to see your history here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item) => item.roomId}
          contentContainerStyle={HistoryStyles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      <SideBarButton onPress={() => setSidebarOpen(true)} />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="History"
      />
    </View>
  );
}