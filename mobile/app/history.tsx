// history.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest } from '../services/api';
import { Colors, HistoryStyles } from './styles';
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
  }[];
  duration: number;
  startedAt: string;
  endedAt: string;
  exportRequested?: {
    requestedBy: string;
    requestedAt: string | null;
    status: 'pending' | 'approved' | 'rejected' | 'expired';
  };
  exportedBy: string | null;
  exportedAt: string | null;
}

export default function HistoryScreen({ navigation }: any) {
  const [history, setHistory] = useState<DebateHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const data = await apiRequest('/api/history', 'GET');
      setHistory(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  const handleExportRequest = async (roomId: string) => {
    try {
      await apiRequest(`/api/history/${roomId}/export-request`, 'POST');
      Alert.alert('✅ Export Requested', 'The other participant has been notified.');
      fetchHistory();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to request export');
    }
  };

  const renderItem = ({ item }: { item: DebateHistory }) => (
    <TouchableOpacity
      style={HistoryStyles.card}
      onPress={() => navigation.navigate('HistoryDetail', { roomId: item.roomId })}
    >
      <Text style={HistoryStyles.cardTitle}>{item.topic.title}</Text>
      <Text style={HistoryStyles.cardMeta}>
        Participants: {item.participants.map(p => p.username).join(', ')}
      </Text>
      <Text style={HistoryStyles.cardMeta}>
        Duration: {formatDuration(item.duration)}
      </Text>
      <Text style={HistoryStyles.cardDate}>
        {formatDate(item.startedAt)}
      </Text>

      {/* Export button - only if not exported yet */}
      {!item.exportedBy && (
        <TouchableOpacity
          style={HistoryStyles.exportBtn}
          onPress={() => handleExportRequest(item.roomId)}
        >
          <Text style={HistoryStyles.exportBtnText}>📤 Request Export</Text>
        </TouchableOpacity>
      )}

      {/* Show export status if requested */}
      {item.exportRequested?.status === 'pending' && (
        <Text style={{ color: Colors.primary, fontSize: 12, marginTop: 6 }}>
          ⏳ Export requested... waiting for approval
        </Text>
      )}

      {item.exportRequested?.status === 'approved' && (
        <Text style={{ color: Colors.success, fontSize: 12, marginTop: 6 }}>
          ✅ Export approved! Go to Forum to share.
        </Text>
      )}

      {item.exportRequested?.status === 'rejected' && (
        <Text style={{ color: Colors.error, fontSize: 12, marginTop: 6 }}>
          ❌ Export request was rejected.
        </Text>
      )}

      {item.exportRequested?.status === 'expired' && (
        <Text style={{ color: Colors.textSecondary, fontSize: 12, marginTop: 6 }}>
          ⏰ Export request expired (2-hour window passed).
        </Text>
      )}

      {item.exportedBy && (
        <Text style={{ color: Colors.textSecondary, fontSize: 12, marginTop: 6 }}>
          📤 Exported by {item.exportedBy} on {formatDate(item.exportedAt || '')}
        </Text>
      )}
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={HistoryStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={HistoryStyles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  return (
    <View style={HistoryStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      <Text style={HistoryStyles.title}>History</Text>

      {history.length === 0 ? (
        <View style={HistoryStyles.empty}>
          <Text style={HistoryStyles.emptyText}>No debates yet</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={(item) => item.roomId}
          contentContainerStyle={HistoryStyles.list}
          showsVerticalScrollIndicator={false}
        />
      )}

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="History"
      />
    </View>
  );
}