// mobile/app/historyDetail.tsx
import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest } from '../services/api';
import { 
  getConversationLog, 
  getReportLocal,
  updateConversationExportStatus
} from '../services/localStorage';
import { Colors, HistoryDetailStyles } from './styles';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { getCategoryColor } from './utils/categoryColors';

interface Message {
  userId: string;
  username: string;
  text: string;
  timestamp: Date;
}

interface ConversationDetail {
  roomId: string;
  mode?: 'classic' | 'challenge';
  challengeData?: {
    originalPick: string | null;
    declaredPick: string | null;
    declaredGuess: string | null;
    finalPick: string | null;
    finalGuess: string | null;
    predictedFinalPick: string | null;
    predictedFinalGuess: string | null;
    opponentOriginalPick: string | null;
    opponentDeclaredPick: string | null;
    opponentDeclaredGuess: string | null;
    opponentFinalPick: string | null;
    opponentFinalGuess: string | null;
    opponentPredictedFinalPick: string | null;
    opponentPredictedFinalGuess: string | null;
  };
  topic: {
    id: string;
    title: string;
    category?: string;
  };
  participants: {
    userId: string;
    username: string;
  }[];
  messages: Message[];
  duration: number;
  startedAt: string;
  endedAt: string;
  report?: any;
  exportStatus?: null | 'pending' | 'approved' | 'rejected';
  expiresAt?: string;
}

export default function HistoryDetailScreen({ route, navigation }: any) {
  const { roomId } = route.params;
  
  if (!roomId) {
    Alert.alert('Error', 'Invalid conversation');
    navigation.goBack();
    return null;
  }

  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [hasExistingAnalysis, setHasExistingAnalysis] = useState(false);
  const [checkingAnalysis, setCheckingAnalysis] = useState(true);
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    loadData();
  }, [roomId]);

  useEffect(() => {
    if (conversation?.exportStatus === 'pending' && conversation?.expiresAt) {
      const updateTimer = () => {
        const expiryDate = new Date(conversation.expiresAt as string);
        const diff = expiryDate.getTime() - Date.now();
        if (diff <= 0) {
          setTimeLeft('Expired');
          return;
        }
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${hours}h ${mins}m`);
      };
      updateTimer();
      const interval = setInterval(updateTimer, 60000);
      return () => clearInterval(interval);
    }
  }, [conversation?.exportStatus, conversation?.expiresAt]);

  const loadData = async () => {
    try {
      const userData = await apiRequest('/api/auth/me', 'GET');
      setCurrentUser(userData);
      
      const conversationData = await getConversationLog(roomId);
      if (conversationData) {
        setConversation(conversationData);
      } else {
        Alert.alert('Error', 'Conversation not found');
        navigation.goBack();
        return;
      }
      
      await checkExistingAnalysis(roomId);
    } catch (error) {
      console.error('❌ Load data error:', error);
      Alert.alert('Error', 'Failed to load conversation details');
      navigation.goBack();
    } finally {
      setLoading(false);
      setCheckingAnalysis(false);
    }
  };

  const checkExistingAnalysis = async (roomId: string) => {
    try {
      const localReport = await getReportLocal(roomId);
      if (localReport) {
        setAnalysis(localReport);
        setHasExistingAnalysis(true);
      }
    } catch (error) {
      console.log('❌ Error checking existing analysis:', error);
      setHasExistingAnalysis(false);
      setAnalysis(null);
    }
  };

  const handleExportRequest = async () => {
    if (!conversation || !roomId || !currentUser) return;
    
    // Find receiver (other participant)
    const receiver = conversation.participants.find(p => p.userId !== currentUser._id);
    if (!receiver) {
      Alert.alert('Error', 'Receiver not found');
      return;
    }

    try {
      await apiRequest('/api/export/update', 'POST', {
        roomId,
        receiverId: receiver.userId
      });
      
      // Update localStorage
      await updateConversationExportStatus(roomId, 'pending');
      
      // Refresh to show updated status
      await loadData();
      
      Alert.alert('📤 Export Requested', 'Your export request has been sent to the other participant.');
    } catch (error) {
      Alert.alert('Error', 'Failed to send export request. Please try again.');
    }
  };

  const handleExportResponse = async (consent: boolean) => {
    if (!roomId) return;

    try {
      await apiRequest('/api/export/update', 'POST', {
        roomId,
        consent
      });
      
      // Update localStorage
      await updateConversationExportStatus(roomId, consent ? 'approved' : 'rejected');
      
      // Refresh to show updated status
      await loadData();
      
      Alert.alert('✅ Response Sent', `You ${consent ? 'approved' : 'rejected'} the export request.`);
    } catch (error) {
      Alert.alert('Error', 'Failed to send response. Please try again.');
    }
  };

  const viewAnalysis = () => {
    navigation.navigate('Analysis', { 
      roomId: roomId,
      report: analysis 
    });
  };

  const viewLog = () => {
    navigation.navigate('ChatLogView', {
      messages: conversation?.messages || [],
      topic: conversation?.topic,
      participants: conversation?.participants || [],
      mode: conversation?.mode || 'classic'
    });
  };

  if (loading) {
    return (
      <View style={HistoryDetailStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={HistoryDetailStyles.loadingText}>Loading conversation...</Text>
      </View>
    );
  }

  if (!conversation) {
    return (
      <View style={HistoryDetailStyles.container}>
        <Text style={HistoryDetailStyles.emptyText}>Conversation not found</Text>
      </View>
    );
  }

  const isRequester = conversation.exportStatus === 'pending' && 
    conversation.participants.find(p => p.userId === currentUser?._id)?.userId === conversation.participants[0]?.userId;

  return (
    <View style={HistoryDetailStyles.container}>
      <View style={HistoryDetailStyles.header}>
        <Text style={HistoryDetailStyles.headerTitle}>Session Details</Text>
        <Text style={HistoryDetailStyles.headerSubtitle}>
          {conversation.topic?.title || 'Conversation'}
        </Text>
      </View>

      <View style={HistoryDetailStyles.infoSection}>
        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Topic</Text>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
            <Text style={HistoryDetailStyles.infoValue}>
              {conversation.mode === 'challenge' ? '🎯 Red or Blue' : conversation.topic.title}
            </Text>
            <View style={[
              HistoryDetailStyles.categoryTag,
              { backgroundColor: getCategoryColor(conversation.topic.category) + '33' }
            ]}>
              <Text style={[
                HistoryDetailStyles.categoryText,
                { color: getCategoryColor(conversation.topic.category) }
              ]}>
                {conversation.mode === 'challenge' ? 'Challenge' : conversation.topic.category || 'general'}
              </Text>
            </View>
          </View>
        </View>

        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Participants</Text>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
            {conversation.participants.map((p, index) => (
              <React.Fragment key={p.userId}>
                <TouchableOpacity onPress={() => navigation.navigate('Profile', { userId: p.userId })}>
                  <Text style={HistoryDetailStyles.participantName}>{p.username}</Text>
                </TouchableOpacity>
                {index < conversation.participants.length - 1 && (
                  <Text style={HistoryDetailStyles.participantSeparator}>, </Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Duration</Text>
          <Text style={HistoryDetailStyles.infoValue}>{formatDuration(conversation.duration)}</Text>
        </View>

        <View style={[HistoryDetailStyles.infoRow, HistoryDetailStyles.infoRowLast]}>
          <Text style={HistoryDetailStyles.infoLabel}>Date</Text>
          <Text style={HistoryDetailStyles.infoValue}>{formatDate(conversation.startedAt)}</Text>
        </View>

        <View style={[HistoryDetailStyles.infoRow, HistoryDetailStyles.infoRowLast]}>
          <Text style={HistoryDetailStyles.infoLabel}>Summary</Text>
          <View style={{ flex: 1, flexDirection: 'column', alignItems: 'flex-start' }}>
            <Text style={HistoryDetailStyles.infoValue}>
              You: {conversation.challengeData?.originalPick || '❓'} → 
              {conversation.challengeData?.declaredPick || '❓'} → 
              {conversation.challengeData?.finalPick || '❓'}
            </Text>
            <Text style={HistoryDetailStyles.infoValue}>
              Opp: {conversation.challengeData?.opponentOriginalPick || '❓'} → 
              {conversation.challengeData?.opponentDeclaredPick || '❓'} → 
              {conversation.challengeData?.opponentFinalPick || '❓'}
            </Text>
          </View>
        </View>

        <TouchableOpacity style={HistoryDetailStyles.viewLogBtn} onPress={viewLog}>
          <Text style={HistoryDetailStyles.viewLogBtnText}>📜 View Full Log</Text>
        </TouchableOpacity>

        <View style={HistoryDetailStyles.analysisSection}>
          <Text style={HistoryDetailStyles.analysisTitle}>🧠 Communication Analysis</Text>
          <Text style={HistoryDetailStyles.analysisSubtitle}>Results and AI Analysis</Text>
          <TouchableOpacity style={HistoryDetailStyles.viewAnalysisBtn} onPress={viewAnalysis}>
            <Text style={HistoryDetailStyles.viewAnalysisBtnText}>📊 View Analysis Results</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Export Box */}
      <View style={HistoryDetailStyles.exportBox}>
        {conversation.exportStatus === 'approved' ? (
          <TouchableOpacity
            style={HistoryDetailStyles.publishBtn}
            onPress={() => navigation.navigate('CreateForumPost', { roomId })}
          >
            <Text style={HistoryDetailStyles.publishBtnText}>📤 Publish to Forum</Text>
          </TouchableOpacity>
        ) : conversation.exportStatus === 'rejected' ? (
          <Text style={HistoryDetailStyles.rejectedText}>❌ Export request was rejected</Text>
        ) : conversation.exportStatus === 'pending' ? (
          // Check if current user is the receiver (needs to respond)
          conversation.participants.find(p => p.userId === currentUser?._id)?.userId !== conversation.participants[0]?.userId ? (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <TouchableOpacity
                style={[HistoryDetailStyles.exportBtn, { flex: 1, backgroundColor: Colors.success }]}
                onPress={() => handleExportResponse(true)}
              >
                <Text style={HistoryDetailStyles.exportBtnText}>✅ Approve</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[HistoryDetailStyles.exportBtn, { flex: 1, backgroundColor: Colors.error }]}
                onPress={() => handleExportResponse(false)}
              >
                <Text style={HistoryDetailStyles.exportBtnText}>❌ Reject</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={HistoryDetailStyles.pendingText}>⏳ Waiting for other participant to respond...</Text>
              <Text style={HistoryDetailStyles.timerText}>Expires in: {timeLeft}</Text>
            </View>
          )
        ) : (
          <TouchableOpacity style={HistoryDetailStyles.exportBtn} onPress={handleExportRequest}>
            <Text style={HistoryDetailStyles.exportBtnText}>📤 Request Export</Text>
          </TouchableOpacity>
        )}
      </View>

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

// Helper functions
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};