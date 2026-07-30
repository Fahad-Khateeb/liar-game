// historyDetail.tsx
import React, { useEffect, useState } from 'react';
import { View, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { apiRequest, requestDebateAnalysis, getDebateAnalysis } from '../services/api';
import { getDebateLog, getReportLocal, saveReportLocal } from '../services/localStorage';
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

interface DebateDetail {
  roomId: string;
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
  const [debate, setDebate] = useState<DebateDetail | null>(null);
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
      const debateData = await apiRequest(`/api/history/${roomId}`, 'GET');
      setDebate(debateData);
      
      // Check for existing analysis after loading debate
      await checkExistingAnalysis(roomId);
    } catch (error) {
      console.error('❌ Load data error:', error);
      Alert.alert('Error', 'Failed to load debate details');
      navigation.goBack();
    } finally {
      setLoading(false);
      setCheckingAnalysis(false);
    }
  };

  const checkExistingAnalysis = async (roomId: string) => {
    try {
      console.log('🔍 Checking for existing analysis for room:', roomId);
      
      // Check local storage first
      const localReport = await getReportLocal(roomId);
      if (localReport) {
        console.log('✅ Found analysis locally');
        setAnalysis(localReport);
        setHasExistingAnalysis(true);
        return;
      }

      // Check server
      const serverReport = await getDebateAnalysis(roomId);
      if (serverReport && serverReport.status === 'completed') {
        console.log('✅ Found analysis on server');
        setAnalysis(serverReport);
        setHasExistingAnalysis(true);
        // Save to local storage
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
    if (!debate) return;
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

  // NEW: Handle analysis request
  const handleAnalyze = async () => {
    if (!debate || requestingAnalysis) return;

    // Check if analysis already exists before making request
    if (hasExistingAnalysis) {
      Alert.alert('Analysis Exists', 'This debate has already been analyzed.');
      return;
    }

    const messages = debate.messages || [];
    if (messages.length === 0) {
      Alert.alert('No Messages', 'This debate has no messages to analyze.');
      return;
    }

    console.log('🔍 Preparing analysis with:');
    console.log('📝 Room ID:', roomId);
    console.log('📝 Messages count:', messages.length);

    // Get opponent info
    const opponent = debate.participants.find(p => p.userId !== currentUser?._id);
    
    setRequestingAnalysis(true);
    try {
      const formattedMessages = messages.map((msg: any) => ({
        text: msg.text,
        sender: msg.userId === currentUser?._id ? 'user' : 'opponent',
        senderId: msg.userId,
        timestamp: msg.timestamp
      }));
      
      console.log('📤 Sending messages to API:', formattedMessages.length);
      
      const result = await requestDebateAnalysis(
        roomId,
        formattedMessages,
        debate.topic.title || 'General Debate',
        opponent?.userId || 'unknown',
        opponent?.username || 'Opponent',
        debate.duration || 0,
        'classic'
      );

      console.log('✅ Analysis result:', result);

      if (result.report) {
        // Save to local storage
        await saveReportLocal(result.report);
        
        // Refresh the analysis state to ensure UI updates
        await refreshAnalysis();
        
        // Show success alert with navigation
        Alert.alert(
          '✅ Analysis Complete',
          'Your debate has been analyzed!',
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
        Alert.alert('Analysis Exists', 'This debate has already been analyzed.');
        await refreshAnalysis();
      } else {
        Alert.alert('Error', 'Failed to analyze debate. Please try again.');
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

  // NEW: View analysis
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
        <Text style={HistoryDetailStyles.loadingText}>Loading debate...</Text>
      </View>
    );
  }

  if (!debate) {
    return (
      <View style={HistoryDetailStyles.container}>
        <Text style={HistoryDetailStyles.emptyText}>Debate not found</Text>
      </View>
    );
  }

  const requesterUsername = debate.participants.find(
    p => p.userId === debate.exportRequested?.requestedBy
  )?.username || debate.exportRequested?.requestedBy || 'Unknown';

  const isRequester = currentUser?._id === debate.exportRequested?.requestedBy;

  console.log('🔍 Debug - Analysis section should show:', {
    hasMessages: debate?.messages?.length > 0,
    hasAnalysis: hasExistingAnalysis,
    debateId: debate?.roomId
  });
  
  return (
    <View style={HistoryDetailStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />

      {/* ✅ Header - Centered */}
      <View style={HistoryDetailStyles.header}>
        <Text style={HistoryDetailStyles.headerTitle}>Session Details</Text>
        <Text style={HistoryDetailStyles.headerSubtitle}>
          {debate.topic?.title || 'Debate'}
        </Text>
      </View>

      {/* Debate Info - Elegant, left-aligned */}
      <View style={HistoryDetailStyles.infoSection}>
        {/* Topic with Category Tag */}
        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Topic</Text>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
            <Text style={HistoryDetailStyles.infoValue}>{debate.topic.title}</Text>
            <View style={[
              HistoryDetailStyles.categoryTag,
              { backgroundColor: getCategoryColor(debate.topic.category) + '33' }
            ]}>
              <Text style={[
                HistoryDetailStyles.categoryText,
                { color: getCategoryColor(debate.topic.category) }
              ]}>
                {debate.topic.category || 'general'}
              </Text>
            </View>
          </View>
        </View>

        {/* Participants - Clickable */}
        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Participants</Text>
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
            {debate.participants.map((p, index) => (
              <React.Fragment key={p.userId}>
                <TouchableOpacity
                  onPress={() => navigation.navigate('Profile', { userId: p.userId })}
                >
                  <Text style={HistoryDetailStyles.participantName}>{p.username}</Text>
                </TouchableOpacity>
                {index < debate.participants.length - 1 && (
                  <Text style={HistoryDetailStyles.participantSeparator}>, </Text>
                )}
              </React.Fragment>
            ))}
          </View>
        </View>

        {/* Duration */}
        <View style={HistoryDetailStyles.infoRow}>
          <Text style={HistoryDetailStyles.infoLabel}>Duration</Text>
          <Text style={HistoryDetailStyles.infoValue}>{formatDuration(debate.duration)}</Text>
        </View>

        {/* Date */}
        <View style={[HistoryDetailStyles.infoRow, HistoryDetailStyles.infoRowLast]}>
          <Text style={HistoryDetailStyles.infoLabel}>Date</Text>
          <Text style={HistoryDetailStyles.infoValue}>{formatDate(debate.startedAt)}</Text>
        </View>

        {/* View Log button */}
        <TouchableOpacity
          style={HistoryDetailStyles.viewLogBtn}
          onPress={() => {
            const opponent = debate.participants.find(p => p.userId !== currentUser?._id)?.username || 'Unknown';
            navigation.navigate('Debate', {
              roomId: debate.roomId,
              topic: debate.topic,
              opponent: opponent,
              isHistory: true,
              messages: debate.messages,
            });
          }}
        >
          <Text style={HistoryDetailStyles.viewLogBtnText}>📜 View Full Log</Text>
        </TouchableOpacity>

        {/* NEW: NeuroBiber Analysis Section */}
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
                {requestingAnalysis ? '⏳ Analyzing...' : '🔬 Analyze Debate'}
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
              {analysis?.summary?.dominant_style && (
                <Text style={HistoryDetailStyles.analysisPreview}>
                  Style: {analysis.summary.dominant_style} • 
                  Effectiveness: {analysis.summary.communication_effectiveness || 0}%
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Export Section */}
      <View style={HistoryDetailStyles.exportBox}>
        <Text style={HistoryDetailStyles.exportTitle}>📤 Export to Forum</Text>
        <Text style={HistoryDetailStyles.exportSubtitle}>
          Share this debate with the community
        </Text>

        {(!debate.exportRequested || debate.exportRequested.status === 'none') && !debate.exportedBy && (
          <TouchableOpacity
            style={HistoryDetailStyles.btn}
            onPress={handleExportRequest}
          >
            <Text style={HistoryDetailStyles.btnText}>Request Export</Text>
          </TouchableOpacity>
        )}

        {debate.exportRequested?.status === 'pending' && (
          <>
            <Text style={HistoryDetailStyles.exportTimer}>
              ⏳ Export requested by {requesterUsername}
            </Text>
            
            {debate.exportConsent?.map((consent) => {
              if (consent.userId === currentUser?._id && consent.respondedAt) {
                return (
                  <Text key={consent.userId} style={HistoryDetailStyles.statusText}>
                    You {consent.consented ? '✅ approved' : '❌ rejected'} this request.
                  </Text>
                );
              }
              return null;
            })}
            
            {debate.exportConsent?.map((consent) => {
              const user = debate.participants.find(p => p.userId === consent.userId);
              if (user && 
                  consent.userId !== debate.exportRequested?.requestedBy &&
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
                ⏳ Waiting for {debate.participants.find(p => p.userId !== debate.exportRequested?.requestedBy)?.username || 'the other participant'} to respond...
              </Text>
            )}
          </>
        )}

        {debate.exportRequested?.status === 'approved' && (
          <>
            <Text style={HistoryDetailStyles.exportSuccess}>✅ Export approved!</Text>
            {isRequester && !debate.exportedBy && (
              <TouchableOpacity
                style={[HistoryDetailStyles.btn, { marginTop: 10 }]}
                onPress={() => {
                  navigation.navigate('CreateForumPost', {
                    roomId: debate.roomId,
                    participants: debate.participants,
                    topic: debate.topic,
                    postType: 'debate'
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

        {debate.exportRequested?.status === 'rejected' && (
          <Text style={HistoryDetailStyles.exportRejected}>❌ Export was rejected.</Text>
        )}

        {debate.exportRequested?.status === 'expired' && (
          <Text style={HistoryDetailStyles.exportRejected}>
            ⏰ Export request expired (48-hour window passed).
          </Text>
        )}

        {debate.exportedBy && (
          <Text style={HistoryDetailStyles.exportSuccess}>
            📤 Exported by {debate.exportedBy} on {formatDate(debate.exportedAt || '')}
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