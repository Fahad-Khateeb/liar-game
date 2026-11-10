// mobile/app/historyDetail.tsx

import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest, getSocket } from '../services/api';
import { getConversation, updateConversationExportStatus, getTopicById } from '../services/localStorage';
import { Colors, HistoryDetailStyles } from './styles';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { getCategoryColor } from './utils/categoryColors';
import { formatDate, formatDuration } from './utils/format';

interface ConversationDetail {
  roomId: string;
  mode?: 'classic' | 'challenge';
  topicId: number;
  participants: { userId: string; username: string }[];
  messages: any[];
  duration: number;
  elapsedTime: number;
  startedAt: string;
  endedAt: string;
  analysisResult?: any;
  exportStatus?: null | 'pending' | 'approved' | 'rejected';
  expiresAt?: string;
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
  const [topic, setTopic] = useState<{ id: number; title: string; category: string } | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [pendingRequest, setPendingRequest] = useState<any>(null);
  const [postId, setPostId] = useState<string | null>(null);

  // Refresh on focus
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    loadData();
    const socket = getSocket();
    if (!socket) return;

    const statusMap: any = { 0: 'pending', 1: 'approved', 2: 'rejected' };

    const onExportUpdate = async (data: any) => {
      if (data.roomId === roomId) {
        const status = statusMap[data.status] !== undefined ? statusMap[data.status] : data.status;
        if (status && conversation?.exportStatus !== status) {
          await updateConversationExportStatus(roomId, status);
          await loadData();
        }
      }
    };

    socket.on('exportRequested', onExportUpdate);
    socket.on('exportResponse', onExportUpdate);

    return () => {
      socket.off('exportRequested', onExportUpdate);
      socket.off('exportResponse', onExportUpdate);
    };
  }, [roomId, conversation?.exportStatus]);

  useEffect(() => {
    if (conversation?.exportStatus === 'pending' && conversation?.expiresAt) {
      const updateTimer = () => {
        const expiryDate = new Date(conversation.expiresAt as string);
        const diff = expiryDate.getTime() - Date.now();
        if (diff <= 0) { setTimeLeft('Expired'); return; }
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${hours}h ${mins}m`);
      };
      updateTimer();
      const interval = setInterval(updateTimer, 60000);
      return () => clearInterval(interval);
    }
  }, [conversation?.exportStatus, conversation?.expiresAt]);

  useEffect(() => {
    if (conversation?.topicId) {
      getTopicById(conversation.topicId).then(t => {
        if (t) setTopic(t);
      });
    }
  }, [conversation?.topicId]);

  const loadData = async () => {
    try {
      const userData = await apiRequest('/api/auth/me', 'GET');
      setCurrentUser(userData);

      const conversationData = await getConversation(roomId);
      if (!conversationData) {
        setLoading(false);
        return;
      }

      // ✅ Check existing post ONCE
      const checkResponse = await apiRequest(`/api/forum/posts/check/${roomId}`, 'GET');
      if (checkResponse.exists && checkResponse.postId) {
        setPostId(checkResponse.postId);
      } else {
        setPostId(null);
      }

      // If localStorage has approved/rejected, keep it sealed
      const localStatus = conversationData.exportStatus;
      if (localStatus === 'approved' || localStatus === 'rejected') {
        setConversation(conversationData);
        setLoading(false);
        return;
      }

      // Check MongoDB for pending or null
      const response = await apiRequest('/api/users/export/requests', 'GET');
      const exportRequest = response.requests?.find((r: any) => r.roomId === roomId);
      
      const now = Date.now();

      if (exportRequest) {
        const { expiresAt, status } = exportRequest;
        
        if (status === 0) {
          if (now > expiresAt) {
            await apiRequest('/api/users/export/request', 'POST', { roomId, consent: true });
            conversationData.exportStatus = 'approved';
            await updateConversationExportStatus(roomId, 'approved');
          } else {
            conversationData.exportStatus = 'pending';
            conversationData.expiresAt = new Date(expiresAt).toISOString();
            setPendingRequest(exportRequest);
          }
        } else if (status === 1) {
          conversationData.exportStatus = 'approved';
          await updateConversationExportStatus(roomId, 'approved');
        } else if (status === 2) {
          conversationData.exportStatus = 'rejected';
          await updateConversationExportStatus(roomId, 'rejected');
        }
      } else {
        if (conversationData.exportStatus === 'pending') {
          conversationData.exportStatus = null;
          await updateConversationExportStatus(roomId, null);
        }
        setPendingRequest(null);
      }

      setConversation(conversationData);
    } catch (error) {
      console.error('❌ Load data error:', error);
      Alert.alert('Error', 'Failed to load conversation details');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleExportRequest = async () => {
    if (!conversation || !roomId || !currentUser) return;
    const receiver = conversation.participants.find(p => p.userId !== currentUser._id);
    if (!receiver) { Alert.alert('Error', 'Receiver not found'); return; }

    try {
      await apiRequest('/api/users/export/request', 'POST', { 
        roomId, 
        receiverId: receiver.userId 
      });
      conversation.exportStatus = 'pending';
      setConversation({...conversation});
      await updateConversationExportStatus(roomId, 'pending');
      Alert.alert('📤 Export Requested', 'Request sent.');
    } catch (error) {
      console.error('❌ Export error:', error);
      Alert.alert('Error', 'Failed to send export request.');
    }
  };

  const handleExportResponse = async (consent: boolean) => {
    if (!roomId || !conversation || !currentUser) return;
    try {
      const status = consent ? 'approved' : 'rejected';
      await apiRequest('/api/users/export/request', 'POST', { roomId, consent });
      conversation.exportStatus = status;
      setConversation({...conversation});
      await updateConversationExportStatus(roomId, status);
      Alert.alert('✅ Response Sent', `You ${consent ? 'approved' : 'rejected'}.`);
    } catch (error) {
      Alert.alert('Error', 'Failed to send response.');
    }
  };

  const resetExport = async () => {
    try {
      await apiRequest('/api/users/export/reset', 'POST', { roomId });
      await loadData();
      Alert.alert('✅ Reset', 'Export request cleared.');
    } catch (error) {
      Alert.alert('Error', 'Failed to reset.');
    }
  };
  
  const viewAnalysis = () => {
    navigation.navigate('Analysis', { report: conversation?.analysisResult });
  };

  const viewLog = () => navigation.navigate('ChatLogView', {
    messages: conversation?.messages || [],
    topic: topic?.title,
    participants: conversation?.participants || [],
    currentUserId: currentUser?._id
  });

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

  const categoryColor = getCategoryColor(topic?.category);
  const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?._id);

  return (
    <View style={HistoryDetailStyles.container}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={true}>
        <View style={HistoryDetailStyles.header}>
          <Text style={HistoryDetailStyles.headerTitle}>Session Details</Text>
          <Text style={HistoryDetailStyles.headerSubtitle}>{topic?.title || 'Conversation'}</Text>
        </View>

        <View style={HistoryDetailStyles.infoSection}>
          <View style={HistoryDetailStyles.infoRow}>
            <Text style={HistoryDetailStyles.infoLabel}>Topic</Text>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
              <Text style={HistoryDetailStyles.infoValue}>
                {conversation.mode === 'challenge' ? '🎯 Red or Blue' : (topic?.title || 'Conversation')}
              </Text>
              {topic?.category && (
                <View style={[HistoryDetailStyles.categoryTag, { backgroundColor: categoryColor + '33' }]}>
                  <Text style={[HistoryDetailStyles.categoryText, { color: categoryColor }]}>
                    {conversation.mode === 'challenge' ? 'Challenge' : topic.category}
                  </Text>
                </View>
              )}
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
                  {index < conversation.participants.length - 1 && <Text style={HistoryDetailStyles.participantSeparator}>, </Text>}
                </React.Fragment>
              ))}
            </View>
          </View>

          {conversation.mode !== 'challenge' && (
            <View style={HistoryDetailStyles.infoRow}>
              <Text style={HistoryDetailStyles.infoLabel}>Duration</Text>
              <Text style={HistoryDetailStyles.infoValue}>{formatDuration(conversation.elapsedTime)}</Text>
            </View>
          )}

          <View style={[HistoryDetailStyles.infoRow, HistoryDetailStyles.infoRowLast]}>
            <Text style={HistoryDetailStyles.infoLabel}>Date</Text>
            <Text style={HistoryDetailStyles.infoValue}>{formatDate(conversation.endedAt)}</Text>
          </View>

          {conversation.mode === 'challenge' && conversation.challengeData && (
            <View style={[HistoryDetailStyles.infoRow, HistoryDetailStyles.infoRowLast]}>
              <Text style={HistoryDetailStyles.infoLabel}>Challenge Summary</Text>
              <View style={{ flex: 1, flexDirection: 'column' }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 }}>
                  <Text style={[HistoryDetailStyles.infoValue, { fontWeight: '600', flex: 1 }]}>Action</Text>
                  <Text style={[HistoryDetailStyles.infoValue, { fontWeight: '600', flex: 1, textAlign: 'center' }]}>You</Text>
                  <Text style={[HistoryDetailStyles.infoValue, { fontWeight: '600', flex: 1, textAlign: 'center' }]}>Opponent</Text>
                </View>
                {[
                  { label: 'Original Pick', you: 'originalPick', opp: 'opponentOriginalPick' },
                  { label: 'Declared Pick', you: 'declaredPick', opp: 'opponentDeclaredPick' },
                  { label: 'Declared Guess', you: 'declaredGuess', opp: 'opponentDeclaredGuess' },
                  { label: 'Final Pick', you: 'finalPick', opp: 'opponentFinalPick' },
                  { label: 'Final Guess', you: 'finalGuess', opp: 'opponentFinalGuess' },
                  { label: 'Predicted Pick', you: 'predictedFinalPick', opp: 'opponentPredictedFinalPick' },
                  { label: 'Predicted Guess', you: 'predictedFinalGuess', opp: 'opponentPredictedFinalGuess' },
                ].map((row, i) => (
                  <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2, borderBottomWidth: i < 6 ? 1 : 0, borderBottomColor: Colors.border + '40' }}>
                    <Text style={[HistoryDetailStyles.infoValue, { flex: 1 }]}>{row.label}</Text>
                    <Text style={[HistoryDetailStyles.infoValue, { flex: 1, textAlign: 'center' }]}>
                      {conversation.challengeData![row.you as keyof typeof conversation.challengeData] || '❓'}
                    </Text>
                    <Text style={[HistoryDetailStyles.infoValue, { flex: 1, textAlign: 'center' }]}>
                      {conversation.challengeData![row.opp as keyof typeof conversation.challengeData] || '❓'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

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
          <TouchableOpacity style={HistoryDetailStyles.resetBtn} onPress={resetExport}>
            <Text style={HistoryDetailStyles.resetBtnText}>🔄 Clear Pending</Text>
          </TouchableOpacity>
          {conversation.exportStatus === 'approved' ? (
            postId ? (
              <TouchableOpacity 
                style={HistoryDetailStyles.viewPostBtn} 
                onPress={() => {navigation.push('ForumPost', { postId: postId });}}
              >
                <Text style={HistoryDetailStyles.viewPostBtnText}>📖 View Published Post</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={HistoryDetailStyles.publishBtn} onPress={() => navigation.navigate('CreateForumPost', {
                roomId,
                topic,
                participants: conversation.participants,
                postType: conversation.mode === 'challenge' ? 'challenge' : 'conversation',
                mode: conversation.mode || 'classic'
              })}>
                <Text style={HistoryDetailStyles.publishBtnText}>📤 Publish to Forum</Text>
              </TouchableOpacity>
            )
          ) : conversation.exportStatus === 'rejected' ? (
            <Text style={HistoryDetailStyles.rejectedText}>❌ Export request was rejected by {otherParticipant?.username || 'other participant'}</Text>
          ) : conversation.exportStatus === 'pending' ? (
            pendingRequest && pendingRequest.receivedBy === currentUser?._id ? (
              <View style={HistoryDetailStyles.responseRow}>
                <TouchableOpacity style={[HistoryDetailStyles.exportBtn, HistoryDetailStyles.approveBtn]} onPress={() => handleExportResponse(true)}>
                  <Text style={HistoryDetailStyles.exportBtnText}>✅ Approve</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[HistoryDetailStyles.exportBtn, HistoryDetailStyles.rejectBtn]} onPress={() => handleExportResponse(false)}>
                  <Text style={HistoryDetailStyles.exportBtnText}>❌ Reject</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View>
                <Text style={HistoryDetailStyles.pendingText}>⏳ Waiting for {otherParticipant?.username || 'other participant'} to respond...</Text>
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
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="History" />
      </ScrollView>
    </View>
  );
}