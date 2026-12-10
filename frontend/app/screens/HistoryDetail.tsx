// frontend/app/HistoryDetail.tsx

import React, { useEffect, useState } from 'react';
import { View, Modal, FlatList, TouchableOpacity, ActivityIndicator, Alert, ScrollView, } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { apiRequest, getSocket } from '../services/api';
import { updateConversationExportStatus } from '../services/localStorage';
import { Colors, HistoryDetailStyles, ConversationStyles } from '../styles';
import { SideBar, SideBarButton, AnalysisView, Text } from '../components';
import { formatDate, formatTime } from '../utils/format';
import { Conversation } from '../types';

export default function HistoryDetailScreen({ route, navigation }: any) {
  const { conversation } = route.params;

  if (!conversation) {
    Alert.alert('Error', 'Invalid conversation');
    navigation.goBack();
    return null;
  }

  const { roomId, participants, messages, topic, 
    challengeData, endedAt, elapsedTime, report
  } = conversation as Conversation;

  const isClassic = !Boolean(challengeData);
  const mode = Number(isClassic);

  const [exportStatus, setExportStatus] = useState(conversation.exportStatus ?? null);
  const [requestedAt, setRequestedAt] = useState(conversation.requestedAt ?? null);
  const [pendingRequest, setPendingRequest] = useState<any>(null);
  const [postId, setPostId] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showLog, setShowLog] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    loadExport();
    const socket = getSocket();
    if (!socket) return;

    const statusMap: any = { 0: 'pending', 1: 'approved', 2: 'rejected' };

    const onExportUpdate = async (data: any) => {
      if (data.roomId === roomId) {
        const status = statusMap[data.status];
        if (status && exportStatus !== status) {
          setExportStatus(status);
          await updateConversationExportStatus(roomId, status);
        }
      }
    };

    socket.on('exportRequested', onExportUpdate);
    socket.on('exportResponse', onExportUpdate);

    return () => {
      socket.off('exportRequested', onExportUpdate);
      socket.off('exportResponse', onExportUpdate);
    };
  }, [roomId, exportStatus]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', loadExport);
    return unsubscribe;
  }, [navigation]);

  useEffect(() => {
    if (exportStatus === 'pending' && requestedAt) {
      const updateTimer = () => {
        const diff = requestedAt + 48 * 60 * 60 * 1000 - Date.now();
        if (diff <= 0) { setTimeLeft('Expired'); return; }
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        setTimeLeft(`${hours}h ${mins}m`);
      };
      updateTimer();
      const interval = setInterval(updateTimer, 60000);
      return () => clearInterval(interval);
    }
  }, [exportStatus, requestedAt]);

  const loadExport = async () => {
    try {
      const userData = await apiRequest('/api/auth/me', 'GET');
      setCurrentUser(userData);

      const checkResponse = await apiRequest(`/api/forum/posts/check/${roomId}`, 'GET');
      setPostId(checkResponse.exists ? checkResponse.postId : null);

      const response = await apiRequest('/api/users/export/requests', 'GET');
      const req = response.requests?.find((r: any) => r.roomId === roomId);

      if (req) {
        const map: any = { 0: 'pending', 1: 'approved', 2: 'rejected' };
        setExportStatus(map[req.status]);
        setRequestedAt(req.requestedAt);
        setPendingRequest(req.status === 0 ? req : null);
        await updateConversationExportStatus(roomId, map[req.status]);
      } else {
        setExportStatus(null);
        setRequestedAt(null);
        setPendingRequest(null);
      }
    } catch (error) {
      console.error('❌ Load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportRequest = async () => {
    if (!currentUser) return;
    const receiver = participants.find(p => p.userId !== currentUser._id);
    if (!receiver) { Alert.alert('Error', 'Receiver not found'); return; }

    try {
      await apiRequest('/api/users/export/request', 'POST', { roomId, receiverId: receiver.userId });
      setExportStatus('pending');
      setRequestedAt(Date.now());
      await updateConversationExportStatus(roomId, 'pending');
      Alert.alert('📤 Export Requested', 'Request sent.');
    } catch (error) {
      Alert.alert('Error', 'Failed to send export request.');
    }
  };

  const handleExportResponse = async (consent: boolean) => {
    if (!currentUser) return;
    try {
      const status = consent ? 'approved' : 'rejected';
      await apiRequest('/api/users/export/request', 'POST', { roomId, consent });
      setExportStatus(status);
      await updateConversationExportStatus(roomId, status);
      Alert.alert('✅ Response Sent', `You ${consent ? 'approved' : 'rejected'}.`);
    } catch {
      Alert.alert('Error', 'Failed to send response.');
    }
  };

  if (loading) {
    return (
      <View style={HistoryDetailStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={HistoryDetailStyles.loadingText}>Loading ..</Text>
      </View>
    );
  }

  const otherParticipant = participants.find(p => p.userId !== currentUser?._id);

  return (
    <View style={HistoryDetailStyles.container}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={true}>
        <View style={HistoryDetailStyles.header}>
          <Text style={HistoryDetailStyles.headerTitle}>Session Details</Text>
        </View>

        <View style={HistoryDetailStyles.infoSection}>
          <View style={HistoryDetailStyles.infoRow}>
            <Text style={HistoryDetailStyles.infoLabel}>Topic</Text>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
              <Text style={HistoryDetailStyles.infoValue}>
                {!isClassic ? '🎯 Red or Blue' : (topic?.title || 'Conversation')}
              </Text>
              {topic?.category && (
                <View style={[HistoryDetailStyles.categoryTag, { backgroundColor: Colors.getCategoryColor(topic?.category) + '33' }]}>
                  <Text style={[HistoryDetailStyles.categoryText, { color: Colors.getCategoryColor(topic?.category) }]}>
                    {!isClassic ? 'Challenge' : topic?.category}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={HistoryDetailStyles.infoRow}>
            <Text style={HistoryDetailStyles.infoLabel}>Participants</Text>
            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
              {participants.map((p, index) => (
                <React.Fragment key={p.userId}>
                  <TouchableOpacity onPress={() => navigation.navigate('Profile', { userId: p.userId })}>
                    <Text style={HistoryDetailStyles.participantName}>{p.username}</Text>
                  </TouchableOpacity>
                  {index < participants.length - 1 && <Text style={HistoryDetailStyles.participantSeparator}>, </Text>}
                </React.Fragment>
              ))}
            </View>
          </View>

          {!isClassic && (
            <View style={HistoryDetailStyles.infoRow}>
              <Text style={HistoryDetailStyles.infoLabel}>Time Elapsed</Text>
              <Text style={HistoryDetailStyles.infoValue}>{formatTime(elapsedTime)}</Text>
            </View>
          )}

          <View style={[HistoryDetailStyles.infoRow, HistoryDetailStyles.infoRowLast]}>
            <Text style={HistoryDetailStyles.infoLabel}>Date</Text>
            <Text style={HistoryDetailStyles.infoValue}>{formatDate(endedAt)}</Text>
          </View>

          {!isClassic && challengeData && (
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
                      {challengeData[row.you as keyof typeof challengeData] || '❓'}
                    </Text>
                    <Text style={[HistoryDetailStyles.infoValue, { flex: 1, textAlign: 'center' }]}>
                      {challengeData[row.opp as keyof typeof challengeData] || '❓'}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <TouchableOpacity onPress={() => setShowLog(true)} activeOpacity={0.8}>
            <Text style={HistoryDetailStyles.viewLogBtn}>📜 View Chat Log</Text>
          </TouchableOpacity>

          <Modal visible={showLog} animationType="slide" onRequestClose={() => setShowLog(false)}>
            <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
              <View style={{ flex: 1, backgroundColor: Colors.background }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderBottomWidth: 1, borderBottomColor: Colors.border }}>
                  <Text style={{ fontSize: 18, fontWeight: 'bold', color: Colors.text }}>{topic?.title || 'Chat Log'}</Text>
                  <TouchableOpacity onPress={() => setShowLog(false)}>
                    <Text style={{ color: Colors.text, fontSize: 18 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              <FlatList
                data={messages}
                keyExtractor={(item: any, index: number) => `msg-${index}-${item?.timestamp || index}`}
                renderItem={({ item }: any) => {
                  if (item.userId === 'system') {
                    return (
                      <View style={ConversationStyles.systemMessageContainer}>
                        <Text style={ConversationStyles.systemMessageText}>{item.text}</Text>
                      </View>
                    );
                  }
                  const isOwn = item.userId === currentUser?._id;
                  return (
                    <View style={[ConversationStyles.msgWrapper, isOwn ? ConversationStyles.msgOwn : ConversationStyles.msgOpp]}>
                      <View style={[ConversationStyles.msgBubble, isOwn ? ConversationStyles.msgBubbleOwn : ConversationStyles.msgBubbleOpp]}>
                        <View style={ConversationStyles.msgMeta}>
                          <Text style={ConversationStyles.msgUsername}>{isOwn ? 'You' : item.username}</Text>
                          <Text style={ConversationStyles.msgTime}>{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                        </View>
                        <Text style={ConversationStyles.msgText}>{item.text}</Text>
                      </View>
                    </View>
                  );
                }}
                contentContainerStyle={ConversationStyles.chatContent}
                showsVerticalScrollIndicator={false}
              />
              </View>
            </SafeAreaView>
          </Modal>

          <View style={HistoryDetailStyles.analysisSection}>
            <Text style={HistoryDetailStyles.analysisTitle}>🧠 Communication Analysis</Text>
            <Text style={HistoryDetailStyles.analysisSubtitle}>Results and AI Analysis</Text>
            <TouchableOpacity
              style={HistoryDetailStyles.viewAnalysisBtn}
              onPress={() => setShowAnalysis(true)}
              activeOpacity={0.8}
            >
              <Text style={HistoryDetailStyles.viewAnalysisBtnText}>📊 View Analysis</Text>
            </TouchableOpacity>
            <Modal visible={showAnalysis} animationType="slide" onRequestClose={() => setShowAnalysis(false)}>
              <ScrollView style={{ flex: 1, backgroundColor: Colors.background, paddingHorizontal: 16, paddingTop: 12 }}>
                <TouchableOpacity onPress={() => setShowAnalysis(false)} style={{ padding: 12, alignSelf: 'flex-end' }}>
                  <Text style={{ color: Colors.text, fontSize: 16 }}>✕</Text>
                </TouchableOpacity>
                <AnalysisView report={report} />
              </ScrollView>
            </Modal>
          </View>
        </View>

        <View style={HistoryDetailStyles.exportBox}>
          {exportStatus === 'approved' ? (
            postId ? (
              <TouchableOpacity style={HistoryDetailStyles.viewPostBtn} onPress={() => navigation.push('ForumPost', { postId })}>
                <Text style={HistoryDetailStyles.viewPostBtnText}>📖 View Published Post</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={HistoryDetailStyles.publishBtn} onPress={() => navigation.navigate('CreateForumPost', { conversation, postType: mode })}>
                <Text style={HistoryDetailStyles.publishBtnText}>📤 Publish to Forum</Text>
              </TouchableOpacity>
            )
          ) : exportStatus === 'rejected' ? (
            <Text style={HistoryDetailStyles.rejectedText}>❌ Export request was rejected by {otherParticipant?.username || 'other participant'}</Text>
          ) : exportStatus === 'pending' ? (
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
        <SideBar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="History" />
      </ScrollView>
    </View>
  );
}