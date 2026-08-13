// mobile/app/historyDetail.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest, requestConversationAnalysis, getConversationAnalysis } from '../services/api';
import { getConversationLog, getReportLocal, saveReportLocal } from '../services/localStorage';
import { Colors, HistoryDetailStyles } from './styles';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';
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
  status: string;
  exportRequested: {
    requestedBy: string;
    requestedAt: string | null;
    status: string;
  };
  exportedBy: string | null;
  exportedAt: string | null;
  exportConsent: {
    userId: string;
    consented: boolean;
    respondedAt: string | null;
  }[];
}

export default function HistoryDetailScreen({ route, navigation }: any) {
  const { roomId } = route.params;
  const [conversation, setConversation] = useState<ConversationDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  
  // Analysis states
  const [analysis, setAnalysis] = useState<any>(null);
  const [hasExistingAnalysis, setHasExistingAnalysis] = useState(false);
  const [requestingAnalysis, setRequestingAnalysis] = useState(false);
  const [checkingAnalysis, setCheckingAnalysis] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const userData = await apiRequest('/api/auth/me', 'GET');
      setCurrentUser(userData);
      const conversationData = await apiRequest(`/api/history/${roomId}`, 'GET');
      setConversation(conversationData);
      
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
      console.log('🔍 Checking for existing analysis for room:', roomId);
      
      const localReport = await getReportLocal(roomId);
      if (localReport) {
        console.log('✅ Found analysis locally');
        setAnalysis(localReport);
        setHasExistingAnalysis(true);
        return;
      }

      const serverReport = await getConversationAnalysis(roomId);
      if (serverReport && serverReport.status === 'completed') {
        console.log('✅ Found analysis on server');
        setAnalysis(serverReport);
        setHasExistingAnalysis(true);
        await saveReportLocal(serverReport);
      } else {
        console.log('ℹ️ No existing analysis found');
        setHasExistingAnalysis(false);
        setAnalysis(null);
      }
    } catch (error) {
      console.log('❌ Error checking existing analysis:', error);
      setHasExistingAnalysis(false);
      setAnalysis(null);
    }
  };

  const refreshAnalysis = async () => {
    console.log('🔄 Refreshing analysis state...');
    await checkExistingAnalysis(roomId);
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

  const handleExportRequest = async () => {
    if (!conversation) return;
    try {
      await apiRequest(`/api/history/${roomId}/export-request`, 'POST');
      Alert.alert('✅ Export Requested', 'The other participant has been notified.');
      await loadData();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to request export');
    }
  };

  const handleConsent = async (consent: boolean) => {
    try {
      await apiRequest(`/api/history/${roomId}/export-respond`, 'POST', { consent });
      Alert.alert('✅ Response Sent', `You ${consent ? 'approved' : 'rejected'} the export request.`);
      await loadData();
    } catch (error: any) {
      console.error('❌ Consent error:', error);
      Alert.alert('Error', error.message || 'Failed to send response');
    }
  };

  const handleAnalyze = async () => {
    if (!conversation || requestingAnalysis) return;

    if (hasExistingAnalysis) {
      Alert.alert('Analysis Exists', 'This conversation has already been analyzed.');
      return;
    }

    const messages = conversation.messages || [];
    if (messages.length === 0) {
      Alert.alert('No Messages', 'This conversation has no messages to analyze.');
      return;
    }

    console.log('🔍 Preparing analysis with:');
    console.log('📝 Room ID:', roomId);
    console.log('📝 Messages count:', messages.length);

    const opponent = conversation.participants.find(p => p.userId !== currentUser?._id);
    
    setRequestingAnalysis(true);
    try {
      const formattedMessages = messages.map((msg: any) => ({
        text: msg.text,
        sender: msg.userId === currentUser?._id ? 'user' : 'opponent',
        senderId: msg.userId,
        timestamp: msg.timestamp
      }));
      
      console.log('📤 Sending messages to API:', formattedMessages.length);
      
      const result = await requestConversationAnalysis(
        roomId,
        formattedMessages,
        conversation.topic.title || 'General Conversation',
        opponent?.userId || 'unknown',
        opponent?.username || 'Opponent',
        conversation.duration || 0,
        'classic'
      );

      console.log('✅ Analysis result:', result);

      if (result.report) {
        await saveReportLocal(result.report);
        await refreshAnalysis();
        
        Alert.alert(
          '✅ Analysis Complete',
          'Your conversation has been analyzed!',
          [
            {
              text: 'View Results',
              onPress: () => {
                console.log('📱 Navigating to Analysis with report:', result.report.roomId);
                navigation.navigate('Analysis', { 
                  roomId: roomId,
                  report: result.report 
                });
              }
            },
            { text: 'OK', style: 'cancel' }
          ]
        );
      } else if (result.message === 'Analysis already exists') {
        Alert.alert('Analysis Exists', 'This conversation has already been analyzed.');
        await refreshAnalysis();
      } else {
        Alert.alert('Error', 'Failed to analyze conversation. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Analysis request error:', error);
      console.error('❌ Error details:', error.message);
      Alert.alert(
        '❌ Error',
        error.message || 'Failed to request analysis. Please try again.'
      );
    } finally {
      setRequestingAnalysis(false);
    }
  };

  const viewAnalysis = () => {
    navigation.navigate('Analysis', { 
      roomId: roomId,
      report: analysis 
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

  const requesterUsername = conversation.participants.find(
    p => p.userId === conversation.exportRequested?.requestedBy
  )?.username || conversation.exportRequested?.requestedBy || 'Unknown';

  const isRequester = currentUser?._id === conversation.exportRequested?.requestedBy;

  console.log('🔍 Debug - Analysis section should show:', {
    hasMessages: conversation?.messages?.length > 0,
    hasAnalysis: hasExistingAnalysis,
    conversationId: conversation?.roomId
  });
  
  return (
    <View style={HistoryDetailStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />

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
            <Text style={HistoryDetailStyles.infoValue}>{conversation.topic.title}</Text>
            <View style={[
              HistoryDetailStyles.categoryTag,
              { backgroundColor: getCategoryColor(conversation.topic.category) + '33' }
            ]}>
              <Text style={[
                HistoryDetailStyles.categoryText,
                { color: getCategoryColor(conversation.topic.category) }
              ]}>
                {conversation.topic.category || 'general'}
              </Text>
            </View>
          </View>
        </View>

        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Participants</Text>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
            {conversation.participants.map((p, index) => (
              <React.Fragment key={p.userId}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Profile', { userId: p.userId })}
                >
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

        <TouchableOpacity
          style={HistoryDetailStyles.viewLogBtn}
          onPress={() => {
            const opponent = conversation.participants.find(p => p.userId !== currentUser?._id)?.username || 'Unknown';
            navigation.navigate('Conversation', {
              roomId: conversation.roomId,
              topic: conversation.topic,
              opponent: opponent,
              isHistory: true,
              messages: conversation.messages,
            });
          }}
        >
          <Text style={HistoryDetailStyles.viewLogBtnText}>📜 View Full Log</Text>
        </TouchableOpacity>

        <View style={HistoryDetailStyles.analysisSection}>
          <Text style={HistoryDetailStyles.analysisTitle}>🧠 Communication Analysis</Text>
          <Text style={HistoryDetailStyles.analysisSubtitle}>
            Get AI-powered insights on your communication style
          </Text>

          {!hasExistingAnalysis ? (
            <TouchableOpacity
              style={[
                HistoryDetailStyles.analyzeBtn,
                requestingAnalysis && HistoryDetailStyles.analyzeBtnDisabled
              ]}
              onPress={handleAnalyze}
              disabled={requestingAnalysis}
            >
              <Text style={HistoryDetailStyles.analyzeBtnText}>
                {requestingAnalysis ? '⏳ Analyzing...' : '🔬 Analyze Conversation'}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={HistoryDetailStyles.viewAnalysisBtn}
              onPress={viewAnalysis}
            >
              <Text style={HistoryDetailStyles.viewAnalysisBtnText}>
                📊 View Analysis Results
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={HistoryDetailStyles.exportBox}>
        <Text style={HistoryDetailStyles.exportTitle}>📤 Export to Forum</Text>
        <Text style={HistoryDetailStyles.exportSubtitle}>
          Share this conversation with the community
        </Text>

        {(!conversation.exportRequested || conversation.exportRequested.status === 'none') && !conversation.exportedBy && (
          <TouchableOpacity
            style={HistoryDetailStyles.btn}
            onPress={handleExportRequest}
          >
            <Text style={HistoryDetailStyles.btnText}>Request Export</Text>
          </TouchableOpacity>
        )}

        {conversation.exportRequested?.status === 'pending' && (
          <>
            <Text style={HistoryDetailStyles.exportTimer}>
              ⏳ Export requested by {requesterUsername}
            </Text>
            
            {conversation.exportConsent?.map((consent) => {
              if (consent.userId === currentUser?._id && consent.respondedAt) {
                return (
                  <Text key={consent.userId} style={HistoryDetailStyles.statusText}>
                    You {consent.consented ? '✅ approved' : '❌ rejected'} this request.
                  </Text>
                );
              }
              return null;
            })}
            
            {conversation.exportConsent?.map((consent) => {
              const user = conversation.participants.find(p => p.userId === consent.userId);
              if (user && 
                  consent.userId !== conversation.exportRequested?.requestedBy &&
                  !consent.respondedAt &&
                  consent.userId === currentUser?._id) {
                return (
                  <View key={consent.userId} style={HistoryDetailStyles.consentBtns}>
                    <TouchableOpacity
                      style={HistoryDetailStyles.approveBtn}
                      onPress={() => handleConsent(true)}
                    >
                      <Text style={HistoryDetailStyles.btnText}>✅ Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={HistoryDetailStyles.rejectBtn}
                      onPress={() => handleConsent(false)}
                    >
                      <Text style={HistoryDetailStyles.btnText}>❌ Reject</Text>
                    </TouchableOpacity>
                  </View>
                );
              }
              return null;
            })}
            
            {isRequester && (
              <Text style={HistoryDetailStyles.statusText}>
                ⏳ Waiting for {conversation.participants.find(p => p.userId !== conversation.exportRequested?.requestedBy)?.username || 'the other participant'} to respond...
              </Text>
            )}
          </>
        )}

        {conversation.exportRequested?.status === 'approved' && (
          <>
            <Text style={HistoryDetailStyles.exportSuccess}>✅ Export approved!</Text>
            {isRequester && !conversation.exportedBy && (
              <TouchableOpacity
                style={[HistoryDetailStyles.btn, { marginTop: 10 }]}
                onPress={() => {
                  navigation.navigate('CreateForumPost', {
                    roomId: conversation.roomId,
                    participants: conversation.participants,
                    topic: conversation.topic,
                    postType: 'conversation'
                  });
                }}
              >
                <Text style={HistoryDetailStyles.btnText}>📤 Share to Forum</Text>
              </TouchableOpacity>
            )}
            {!isRequester && (
              <Text style={HistoryDetailStyles.statusText}>
                Waiting for {requesterUsername} to share.
              </Text>
            )}
          </>
        )}

        {conversation.exportRequested?.status === 'rejected' && (
          <Text style={HistoryDetailStyles.exportRejected}>❌ Export was rejected.</Text>
        )}

        {conversation.exportRequested?.status === 'expired' && (
          <Text style={HistoryDetailStyles.exportRejected}>
            ⏰ Export request expired (48-hour window passed).
          </Text>
        )}

        {conversation.exportedBy && (
          <Text style={HistoryDetailStyles.exportSuccess}>
            📤 Exported by {conversation.exportedBy} on {formatDate(conversation.exportedAt || '')}
          </Text>
        )}
      </View>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="History"
      />
    </View>
  );
}