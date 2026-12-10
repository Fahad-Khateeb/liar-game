// frontend/app/History.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { Text } from '../components/Text';
import { getAllConversations } from '../services/localStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, HistoryStyles } from '../styles';
import Sidebar, { SideBarButton } from '../components/SideBar';
import { formatDate, formatTime } from '../utils';
import { Conversation } from '../types';

const HistoryItem = ({ item, navigation }: { item: any; navigation: any }) => {
  const isChallenge = Boolean(item.challengeData);

  return (
    <TouchableOpacity
      style={HistoryStyles.card}
      onPress={() => navigation.navigate('HistoryDetail', { conversation: item })}
      activeOpacity={0.7}
    >
      <View style={HistoryStyles.cardHeader}>
        {!isChallenge && (
        <View style={[HistoryStyles.categoryTag, { backgroundColor: Colors.getCategoryColor(item.topic?.category) + '33' }]}>
            <Text style={[HistoryStyles.categoryText, { color: Colors.getCategoryColor(item.topic?.category) }]}>
              {item.topic?.category}
            </Text>
        </View>
        )}
        <View style={HistoryStyles.cardMetaBottom}>
          <Text style={HistoryStyles.duration}>
            ⏱️ {formatTime(item.elapsedTime)}
          </Text>
      </View>
        <View style={HistoryStyles.cardTags}>
          
          <Text style={[HistoryStyles.modeTag, isChallenge ? HistoryStyles.modeTagChallenge : HistoryStyles.modeTagClassic]}>
            {isChallenge ? '🎯 Challenge' : '💬 Classic'}
          </Text>
        </View>
      </View>

      <Text style={HistoryStyles.topicTitle} numberOfLines={1}>
        {item.topic?.title || 'Red or Blue'} 
      </Text>

      <View style={HistoryStyles.cardMeta}>
        <Text style={HistoryStyles.participants}>
          {item.participants.map((p: any) => p.username).join(', ')}
        </Text>

        {item.exportStatus === 'approved' && (
            <Text style={{ fontSize: 11, color: Colors.primary }}>Approved for Export</Text>
          )}

        <Text style={HistoryStyles.cardDate}>
          {formatDate(item.endedAt)}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default function HistoryScreen({ navigation }: any) {
  const [history, setHistory] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const logs = await getAllConversations();
      const sortedLogs = logs.sort((a, b) => b.startedAt - a.startedAt);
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
          renderItem={({ item }) => <HistoryItem item={item} navigation={navigation} />}
          keyExtractor={(item, index) => `${item.roomId}-${index}`}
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