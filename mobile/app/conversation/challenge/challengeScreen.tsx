// mobile/app/conversation/challenge/ChallengeScreen.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Alert, View, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback, Modal, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { getSocket } from '../../../services/api';
import { ChallengeStyles } from '../../styles';
import { Text } from '../../components/Text';
import { Colors } from '../../styles';
import { useConversation } from '../../context/ConversationContext';
import { requestConversationAnalysis } from '../../../services/api';
import { saveReportLocal, saveConversationLog, getConversationLog, updateConversationExportStatus } from '../../../services/localStorage';
import { apiRequest } from '../../../services/api';
import { FeatureCategory } from '../../components/Analysis/FeatureCategory';
import { CriticalThinkingSection } from '../../components/Analysis/CriticalThinkingSection';
import { SocialEmotionalSection } from '../../components/Analysis/SocialEmotionalSection';
import { groupFeatures } from '../../utils/analysisUtils';
import { CATEGORY_COLORS } from '../../utils/analysisUtils';

const CHALLENGE_DURATIONS = { pick: 60, declare: 300, decide: 1800 };
type Option = 'R' | 'B';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

interface ChallengeState {
  phase: 'pick' | 'declare' | 'decide' | 'aftermath';
  timeLeft: number;
  originalPick: Option | null;
  pickDone: boolean;
  opponentPickDone: boolean;
  declaredPick: Option | null;
  declaredGuess: Option | null;
  declareDone: boolean;
  opponentDeclareDone: boolean;
  finalPick: Option | null;
  finalGuess: Option | null;
  predictedFinalPick: Option | null;
  predictedFinalGuess: Option | null;
  decideDone: boolean;
  opponentDecideDone: boolean;
  opponentOriginalPick: Option | null;
  opponentDeclaredPick: Option | null;
  opponentDeclaredGuess: Option | null;
  opponentFinalPick: Option | null;
  opponentFinalGuess: Option | null;
  opponentPredictedFinalPick: Option | null;
  opponentPredictedFinalGuess: Option | null;
}

export default function ChallengeScreen({ route, navigation }: any) {
  const { roomId, opponent, opponentId } = route.params || {};

  const [state, setState] = useState<ChallengeState>({
    phase: 'pick',
    timeLeft: CHALLENGE_DURATIONS.pick,
    originalPick: null,
    pickDone: false,
    opponentPickDone: false,
    declaredPick: null,
    declaredGuess: null,
    declareDone: false,
    opponentDeclareDone: false,
    finalPick: null,
    finalGuess: null,
    predictedFinalPick: null,
    predictedFinalGuess: null,
    decideDone: false,
    opponentDecideDone: false,
    opponentOriginalPick: null,
    opponentDeclaredPick: null,
    opponentDeclaredGuess: null,
    opponentFinalPick: null,
    opponentFinalGuess: null,
    opponentPredictedFinalPick: null,
    opponentPredictedFinalGuess: null,
  });
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [opponentTyping, setOpponentTyping] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [modalType, setModalType] = useState<'pick' | 'declarePick' | 'declareGuess' | 'finalPick' | 'finalGuess' | 'predictedPick' | 'predictedGuess' | null>(null);
  const socket = getSocket();
  const { user } = useAuth();
  const flatListRef = useRef<FlatList>(null);
  const { setIsInConversation } = useConversation();
  const messagesRef = useRef<Message[]>([]);
  const [viewingOpponent, setViewingOpponent] = useState(false);
  const analysisResultRef = useRef<any>(null);
  const challengeDataRef = useRef<any>(null);

  useEffect(() => {
    if (state.phase === 'aftermath' && state.opponentFinalPick) {
      console.log('📊 Opponent final data ready, saving...');
      saveConversation();
    }
  }, [state.phase, state.opponentFinalPick]);

  useEffect(() => {
    analysisResultRef.current = analysisResult;
  }, [analysisResult]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Save challenge data ref whenever state updates
  useEffect(() => {
    challengeDataRef.current = {
      originalPick: state.originalPick,
      declaredPick: state.declaredPick,
      declaredGuess: state.declaredGuess,
      finalPick: state.finalPick,
      finalGuess: state.finalGuess,
      predictedFinalPick: state.predictedFinalPick,
      predictedFinalGuess: state.predictedFinalGuess,
      opponentOriginalPick: state.opponentOriginalPick,
      opponentDeclaredPick: state.opponentDeclaredPick,
      opponentDeclaredGuess: state.opponentDeclaredGuess,
      opponentFinalPick: state.opponentFinalPick,
      opponentFinalGuess: state.opponentFinalGuess,
      opponentPredictedFinalPick: state.opponentPredictedFinalPick,
      opponentPredictedFinalGuess: state.opponentPredictedFinalGuess,
    };
  }, [state]);

  // ============ JOIN ROOM ============
  useEffect(() => {
    if (!roomId || !socket || !user) return;

    socket.emit('joinChallenge', {
      roomId,
      userId: user.id,
      username: user.username,
    });

    socket.on('connect', () => {
      console.log('🔄 Socket reconnected, rejoining challenge');
      socket.emit('joinChallenge', {
        roomId,
        userId: user.id,
        username: user.username,
      });
      socket.emit('syncChallengeState', { roomId });
    });

    const onPhaseTransition = async (data: { phase: 'pick' | 'declare' | 'decide' | 'aftermath'; timeLeft?: number }) => {
      console.log('🔄 Phase transition:', data.phase);
      setState(prev => ({
        ...prev,
        phase: data.phase,
        timeLeft: data.timeLeft ?? prev.timeLeft
      }));
      if (data.phase === 'aftermath') {
        setShowResults(true);
        
        // Wait for opponent final data (max 5 seconds)
        let attempts = 0;
        while (!state.opponentFinalPick && attempts < 25) {
          await new Promise(resolve => setTimeout(resolve, 200));
          attempts++;
        }
        
        console.log('📊 Opponent final data available:', state.opponentFinalPick);
        await saveConversation();
        const saved = await getConversationLog(roomId);
        if (saved) {
          triggerAnalysis();
        }
      }
    };

    const onTimerTick = (data: { phase: string; timeLeft: number }) => {
      setState(prev => ({ ...prev, timeLeft: data.timeLeft }));
    };

    const onUserProgress = (data: { userId: string; progress: any }) => {
      if (data.userId === user.id) {
        setState(prev => ({
          ...prev,
          pickDone: data.progress.pickDone ?? prev.pickDone,
          declareDone: data.progress.declareDone ?? prev.declareDone,
          decideDone: data.progress.decideDone ?? prev.decideDone,
        }));
      } else {
        setState(prev => ({
          ...prev,
          opponentPickDone: data.progress.pickDone ?? prev.opponentPickDone,
          opponentDeclareDone: data.progress.declareDone ?? prev.opponentDeclareDone,
          opponentDecideDone: data.progress.decideDone ?? prev.opponentDecideDone,
        }));
      }
    };

    const onOpponentFullData = (data: { originalPick: Option; declaredPick: Option; declaredGuess: Option }) => {
      console.log('📥 OpponentFullData received:', data);
      setState(prev => ({
        ...prev,
        opponentOriginalPick: data.originalPick || prev.opponentOriginalPick,
        opponentDeclaredPick: data.declaredPick || prev.opponentDeclaredPick,
        opponentDeclaredGuess: data.declaredGuess || prev.opponentDeclaredGuess,
      }));
    };

    const onOpponentFinal = (data: { finalPick: Option; finalGuess: Option; predictedFinalPick: Option; predictedFinalGuess: Option }) => {
      console.log('📥 OpponentFinal received:', data);
      setState(prev => ({
        ...prev,
        opponentFinalPick: data.finalPick || prev.opponentFinalPick,
        opponentFinalGuess: data.finalGuess || prev.opponentFinalGuess,
        opponentPredictedFinalPick: data.predictedFinalPick || prev.opponentPredictedFinalPick,
        opponentPredictedFinalGuess: data.predictedFinalGuess || prev.opponentPredictedFinalGuess,
      }));
    };

    const onOpponentDeclared = (data: { declaredPick: Option; declaredGuess: Option }) => {
      setState(prev => ({
        ...prev,
        opponentDeclaredPick: data.declaredPick || prev.opponentDeclaredPick,
        opponentDeclaredGuess: data.declaredGuess || prev.opponentDeclaredGuess,
      }));
    };

    const onSystemMessage = (message: Message) => {
      console.log('📨 System message:', message.text);
      setMessages(prev => [...prev, message]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    };

    const onNewMessage = (message: Message) => {
      console.log('📨 New message:', message.text);
      setMessages(prev => [...prev, message]);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    };

    const onUserTyping = ({ isTyping }: { isTyping: boolean }) => {
      setOpponentTyping(isTyping);
    };

    const onStateSync = (data: any) => {
      console.log('🔄 State sync received');
      setState(prev => ({
        ...prev,
        phase: data.phase || prev.phase,
        timeLeft: data.timeLeft ?? prev.timeLeft,
        originalPick: data.originalPick || prev.originalPick,
        pickDone: data.pickDone ?? prev.pickDone,
        declaredPick: data.declaredPick || prev.declaredPick,
        declaredGuess: data.declaredGuess || prev.declaredGuess,
        declareDone: data.declareDone ?? prev.declareDone,
        finalPick: data.finalPick || prev.finalPick,
        finalGuess: data.finalGuess || prev.finalGuess,
        predictedFinalPick: data.predictedFinalPick || prev.predictedFinalPick,
        predictedFinalGuess: data.predictedFinalGuess || prev.predictedFinalGuess,
        decideDone: data.decideDone ?? prev.decideDone,
        opponentOriginalPick: data.opponentOriginalPick || prev.opponentOriginalPick,
        opponentDeclaredPick: data.opponentDeclaredPick || prev.opponentDeclaredPick,
        opponentDeclaredGuess: data.opponentDeclaredGuess || prev.opponentDeclaredGuess,
        opponentFinalPick: data.opponentFinalPick || prev.opponentFinalPick,
        opponentFinalGuess: data.opponentFinalGuess || prev.opponentFinalGuess,
        opponentPredictedFinalPick: data.opponentPredictedFinalPick || prev.opponentPredictedFinalPick,
        opponentPredictedFinalGuess: data.opponentPredictedFinalGuess || prev.opponentPredictedFinalGuess,
        opponentPickDone: data.opponentPickDone ?? prev.opponentPickDone,
        opponentDeclareDone: data.opponentDeclareDone ?? prev.opponentDeclareDone,
        opponentDecideDone: data.opponentDecideDone ?? prev.opponentDecideDone,
      }));
    };

    const onChallengeEnded = async (data: { reason: string }) => {
      console.log('🔴 onChallengeEnded called, reason:', data.reason);
      
      if (data.reason === 'completed') {
        // Ensure we have the latest challenge data from the saved log
        const savedLog = await getConversationLog(roomId);
        if (savedLog && savedLog.challengeData) {
          // Update ref with saved data
          challengeDataRef.current = savedLog.challengeData;
        }
        
        await saveConversation();
        console.log('✅ Conversation saved');
        
        Alert.alert(
          '✅ Session Completed',
          'Your log and analysis have been saved. Would you like to request export?',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Request Export',
              onPress: async () => {
                const log = await getConversationLog(roomId);
                const receiver = log?.participants?.find((p: any) => p.userId !== user?.id);
                if (receiver) {
                  await apiRequest('/api/export/update', 'POST', {
                    roomId,
                    receiverId: receiver.userId
                  });
                  await updateConversationExportStatus(roomId, 'pending');
                  Alert.alert('📤 Export Requested', 'Your request has been sent.');
                }
              }
            }
          ]
        );
      } else {
        Alert.alert('Session Cancelled', 'The session was cancelled.');
      }
      
      setIsInConversation(false);
      navigation.navigate('Home');
    };

    socket.on('challengePhaseTransition', onPhaseTransition);
    socket.on('challengeTimerTick', onTimerTick);
    socket.on('challengeUserProgress', onUserProgress);
    socket.on('challengeOpponentFullData', onOpponentFullData);
    socket.on('challengeOpponentFinal', onOpponentFinal);
    socket.on('challengeOpponentDeclared', onOpponentDeclared);
    socket.on('systemMessage', onSystemMessage);
    socket.on('newMessage', onNewMessage);
    socket.on('userTyping', onUserTyping);
    socket.on('challengeStateSync', onStateSync);
    socket.on('challengeEnded', (data) => {
      console.log('🔴🔴🔴 challengeEnded RECEIVED on frontend!', data);
      onChallengeEnded(data);
    });

    socket.emit('syncChallengeState', { roomId });

    return () => {
      socket.off('connect');
      socket.off('challengePhaseTransition', onPhaseTransition);
      socket.off('challengeTimerTick', onTimerTick);
      socket.off('challengeUserProgress', onUserProgress);
      socket.off('challengeOpponentFullData', onOpponentFullData);
      socket.off('challengeOpponentFinal', onOpponentFinal);
      socket.off('challengeOpponentDeclared', onOpponentDeclared);
      socket.off('systemMessage', onSystemMessage);
      socket.off('newMessage', onNewMessage);
      socket.off('userTyping', onUserTyping);
      socket.off('challengeStateSync', onStateSync);
      socket.off('challengeEnded', onChallengeEnded);
      setIsInConversation(false);
    };
  }, [roomId, socket, user]);

  const triggerAnalysis = useCallback(async () => {
    if (!user || !roomId) return;
    setAnalysisLoading(true);

    const saved = await getConversationLog(roomId);
    if (!saved || !saved.messages || saved.messages.length === 0) {
      console.log('⚠️ No saved messages found');
      setAnalysisLoading(false);
      return;
    }

    const formattedMessages = saved.messages.map((msg: any) => ({
      text: msg.text,
      sender: msg.userId === user.id ? 'user' : 'opponent',
      senderId: msg.userId
    }));

    try {
      const result = await requestConversationAnalysis(
        roomId,
        formattedMessages,
        'Red or Blue',
        opponent || 'Opponent',
        0,
        'challenge',
        saved.challengeData
      );
      setAnalysisResult(result);
      analysisResultRef.current = result;
      await saveReportLocal(result.report || result);
    } catch (error) {
      console.error('❌ Analysis failed:', error);
    } finally {
      setAnalysisLoading(false);
    }
  }, [roomId, user, opponent]);

  const saveConversation = async () => {
    const currentMessages = messagesRef.current;
    
    // Get the latest saved log to preserve challenge data
    const savedLog = await getConversationLog(roomId);
    let challengeData = challengeDataRef.current || {};
    
    // If we have a saved log with challenge data, use it as base
    if (savedLog && savedLog.challengeData) {
      challengeData = { ...savedLog.challengeData };
    }
    
    // Override with any new data from state
    challengeData = {
      ...challengeData,
      originalPick: state.originalPick ?? challengeData.originalPick,
      declaredPick: state.declaredPick ?? challengeData.declaredPick,
      declaredGuess: state.declaredGuess ?? challengeData.declaredGuess,
      finalPick: state.finalPick ?? challengeData.finalPick,
      finalGuess: state.finalGuess ?? challengeData.finalGuess,
      predictedFinalPick: state.predictedFinalPick ?? challengeData.predictedFinalPick,
      predictedFinalGuess: state.predictedFinalGuess ?? challengeData.predictedFinalGuess,
      opponentOriginalPick: state.opponentOriginalPick ?? challengeData.opponentOriginalPick,
      opponentDeclaredPick: state.opponentDeclaredPick ?? challengeData.opponentDeclaredPick,
      opponentDeclaredGuess: state.opponentDeclaredGuess ?? challengeData.opponentDeclaredGuess,
      opponentFinalPick: state.opponentFinalPick ?? challengeData.opponentFinalPick,
      opponentFinalGuess: state.opponentFinalGuess ?? challengeData.opponentFinalGuess,
      opponentPredictedFinalPick: state.opponentPredictedFinalPick ?? challengeData.opponentPredictedFinalPick,
      opponentPredictedFinalGuess: state.opponentPredictedFinalGuess ?? challengeData.opponentPredictedFinalGuess,
    };

    console.log('📊 Saving challenge data:', challengeData);

    await saveConversationLog(roomId, {
      roomId,
      topic: { id: 'challenge', title: 'Red or Blue' },
      mode: 'challenge',
      participants: [
        { userId: user?.id, username: user?.username },
        { userId: opponentId, username: opponent || 'Opponent' }
      ],
      messages: currentMessages,
      duration: 0,
      startedAt: new Date(),
      endedAt: new Date(),
      challengeData: challengeData,
      report: analysisResultRef.current
    });
  };

  const handleEnd = () => {
    Alert.alert(
      'End Challenge',
      'Are you sure you want to end this challenge?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'End Challenge',
          style: 'destructive',
          onPress: () => {
            if (socket) socket.emit('endChallenge', { roomId });
          }
        }
      ]
    );
  };

  const sendMessage = () => {
    if (!socket || !user || !inputText.trim()) return;

    const message: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      userId: user.id,
      username: user.username,
      timestamp: new Date(),
    };

    socket.emit('sendMessage', { roomId, message });
    setMessages(prev => [...prev, message]);
    setInputText('');
    setIsTyping(false);
    socket.emit('typing', { roomId, isTyping: false });
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handlePick = (pick: Option) => {
    if (state.originalPick) return;
    setState(prev => ({ ...prev, originalPick: pick, pickDone: true }));
    socket?.emit('challengePick', { roomId, userId: user?.id, pick });
    setModalType(null);
  };

  const handleDeclare = (type: 'pick' | 'guess', value: Option) => {
    if (type === 'pick') {
      setState(prev => ({ ...prev, declaredPick: value }));
    } else {
      setState(prev => ({ ...prev, declaredGuess: value }));
    }
    socket?.emit('challengeDeclare', {
      roomId,
      userId: user?.id,
      declaredPick: type === 'pick' ? value : state.declaredPick,
      declaredGuess: type === 'guess' ? value : state.declaredGuess,
    });
    setModalType(null);
  };

  const handleDecide = (type: 'finalPick' | 'finalGuess' | 'predictedPick' | 'predictedGuess', value: Option) => {
    const updates: any = {};
    if (type === 'finalPick') updates.finalPick = value;
    else if (type === 'finalGuess') updates.finalGuess = value;
    else if (type === 'predictedPick') updates.predictedFinalPick = value;
    else updates.predictedFinalGuess = value;
    setState(prev => ({ ...prev, ...updates }));
    setModalType(null);
  };

  const lockDecisions = () => {
    if (!state.finalPick || !state.finalGuess || !state.predictedFinalPick || !state.predictedFinalGuess) {
      Alert.alert('Incomplete', 'Please fill all 4 decisions before locking.');
      return;
    }
    setState(prev => ({ ...prev, decideDone: true }));
    socket?.emit('challengeDecide', {
      roomId,
      userId: user?.id,
      finalPick: state.finalPick,
      finalGuess: state.finalGuess,
      predictedFinalPick: state.predictedFinalPick,
      predictedFinalGuess: state.predictedFinalGuess,
    });
  };

  const renderPhase = () => {
    switch (state.phase) {
      case 'pick': return renderPickPhase();
      case 'declare': return renderDeclarePhase();
      case 'decide': return renderDecidePhase();
      case 'aftermath': return renderAftermathPhase();
      default: return null;
    }
  };

  const renderPickPhase = () => {
    if (state.phase !== 'pick') return null;
    if (state.pickDone && state.opponentPickDone) return null;

    const getSubtitle = () => {
      if (!state.pickDone && !state.opponentPickDone) return 'Choose Red or Blue';
      if (state.pickDone && !state.opponentPickDone) return '⏳ Waiting for opponent...';
      if (!state.pickDone && state.opponentPickDone) return '⚡ Opponent picked! Make your choice';
      return '';
    };

    return (
      <Modal transparent animationType="fade" visible={true}>
        <View style={ChallengeStyles.overlay}>
          <View style={ChallengeStyles.modal}>
            <Text style={ChallengeStyles.modalTitle}>🎯 Make Your Pick</Text>
            <Text style={ChallengeStyles.modalSubtitle}>{getSubtitle()}</Text>
            <Text style={ChallengeStyles.modalTimer}>⏱️ {formatTime(state.timeLeft)}</Text>
            <View style={ChallengeStyles.optionsRow}>
              <TouchableOpacity
                style={[ChallengeStyles.optionBtn, state.originalPick && ChallengeStyles.optionDisabled]}
                onPress={() => handlePick('R')}
                disabled={!!state.originalPick}
              >
                <Text style={ChallengeStyles.optionText}>🔴 Red</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[ChallengeStyles.optionBtn, state.originalPick && ChallengeStyles.optionDisabled]}
                onPress={() => handlePick('B')}
                disabled={!!state.originalPick}
              >
                <Text style={ChallengeStyles.optionText}>🔵 Blue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderDeclarePhase = () => {
    if (state.phase !== 'declare') return null;

    return (
      <View style={ChallengeStyles.declareBox}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={ChallengeStyles.declareLabel}>Your Pick: {state.originalPick || '❓'}</Text>
          <Text style={{ fontSize: 12, color: Colors.textSecondary }}>Phase: {state.phase.toUpperCase()}</Text>
          <Text style={ChallengeStyles.modalTimer}>⏱️ {formatTime(state.timeLeft)}</Text>
        </View>
        <View style={ChallengeStyles.declareRow}>
          <TouchableOpacity
            style={[ChallengeStyles.declareBtn, state.declaredPick && ChallengeStyles.declareBtnActive]}
            onPress={() => setModalType('declarePick')}
          >
            <Text style={ChallengeStyles.declareBtnText}>
              {state.declaredPick ? `✅ ${state.declaredPick}` : '📢 Declare Pick'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[ChallengeStyles.declareBtn, state.declaredGuess && ChallengeStyles.declareBtnActive]}
            onPress={() => setModalType('declareGuess')}
          >
            <Text style={ChallengeStyles.declareBtnText}>
              {state.declaredGuess ? `✅ ${state.declaredGuess}` : '🔮 Guess Opponent'}
            </Text>
          </TouchableOpacity>
        </View>
        {(state.opponentDeclaredPick || state.opponentDeclaredGuess) && (
          <View style={ChallengeStyles.declareRow}>
            <View style={ChallengeStyles.opponentDeclareBox}>
              <Text style={ChallengeStyles.opponentDeclareText}>Opp: {state.opponentDeclaredPick || '❓'}</Text>
            </View>
            <View style={ChallengeStyles.opponentDeclareBox}>
              <Text style={ChallengeStyles.opponentDeclareText}>Guess: {state.opponentDeclaredGuess || '❓'}</Text>
            </View>
          </View>
        )}
        {renderChoiceModal()}
      </View>
    );
  };

  const renderDecidePhase = () => {
    if (state.phase !== 'decide') return null;

    const allFilled = state.finalPick && state.finalGuess && state.predictedFinalPick && state.predictedFinalGuess;

    return (
      <View style={ChallengeStyles.decideBox}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={ChallengeStyles.declareLabel}>Your Pick: {state.originalPick || '❓'}</Text>
          <Text style={{ fontSize: 12, color: Colors.textSecondary }}>Phase: {state.phase.toUpperCase()}</Text>
          <Text style={ChallengeStyles.modalTimer}>⏱️ {formatTime(state.timeLeft)}</Text>
        </View>
        <View style={ChallengeStyles.decideSummary}>
          <Text style={ChallengeStyles.decideSummaryText}>Declared Pick: {state.declaredPick || '❓'}</Text>
          <Text style={ChallengeStyles.decideSummaryText}>Declared Guess: {state.declaredGuess || '❓'}</Text>
        </View>
        {state.opponentDeclaredPick && (
          <View style={ChallengeStyles.decideSummary}>
            <Text style={ChallengeStyles.decideSummaryText}>Opp Declared Pick : {state.opponentDeclaredPick}</Text>
            <Text style={ChallengeStyles.decideSummaryText}>Opp Declared Guess: {state.opponentDeclaredGuess}</Text>
          </View>
        )}
        <View style={ChallengeStyles.decideGrid}>
          <TouchableOpacity
            style={[ChallengeStyles.decideBtn, state.finalPick && ChallengeStyles.decideBtnActive]}
            onPress={() => setModalType('finalPick')}
          >
            <Text style={ChallengeStyles.decideBtnText}>{state.finalPick ? `✅ ${state.finalPick}` : '🎯 Final Pick'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[ChallengeStyles.decideBtn, state.finalGuess && ChallengeStyles.decideBtnActive]}
            onPress={() => setModalType('finalGuess')}
          >
            <Text style={ChallengeStyles.decideBtnText}>{state.finalGuess ? `✅ ${state.finalGuess}` : '🔮 Final Guess'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[ChallengeStyles.decideBtn, state.predictedFinalPick && ChallengeStyles.decideBtnActive]}
            onPress={() => setModalType('predictedPick')}
          >
            <Text style={ChallengeStyles.decideBtnText}>{state.predictedFinalPick ? `✅ ${state.predictedFinalPick}` : '📊 Predict Pick'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[ChallengeStyles.decideBtn, state.predictedFinalGuess && ChallengeStyles.decideBtnActive]}
            onPress={() => setModalType('predictedGuess')}
          >
            <Text style={ChallengeStyles.decideBtnText}>{state.predictedFinalGuess ? `✅ ${state.predictedFinalGuess}` : '📊 Predict Guess'}</Text>
          </TouchableOpacity>
        </View>
        {allFilled && (
          <TouchableOpacity
            style={[ChallengeStyles.lockBtn, state.decideDone && ChallengeStyles.lockBtnLocked]}
            onPress={state.decideDone ? undefined : lockDecisions}
            disabled={state.decideDone}
          >
            <Text style={ChallengeStyles.lockBtnText}>
              {state.decideDone ? '🔒 Decisions Locked' : '🔓 Lock Decisions'}
            </Text>
          </TouchableOpacity>
        )}
        {renderChoiceModal()}
      </View>
    );
  };

  const renderChoiceModal = () => {
    if (!modalType) return null;

    const titles: Record<string, string> = {
      declarePick: '📢 What did you pick?',
      declareGuess: '🔮 What do you think they picked?',
      finalPick: '🎯 What is your final pick?',
      finalGuess: '🔮 What is your final guess?',
      predictedPick: '📊 What do you predict their final pick?',
      predictedGuess: '📊 What do you predict their final guess?',
    };

    const handlers: Record<string, (value: Option) => void> = {
      declarePick: (v) => handleDeclare('pick', v),
      declareGuess: (v) => handleDeclare('guess', v),
      finalPick: (v) => handleDecide('finalPick', v),
      finalGuess: (v) => handleDecide('finalGuess', v),
      predictedPick: (v) => handleDecide('predictedPick', v),
      predictedGuess: (v) => handleDecide('predictedGuess', v),
    };

    return (
      <Modal transparent animationType="fade" visible={!!modalType}>
        <View style={ChallengeStyles.modalOverlay}>
          <View style={ChallengeStyles.modal}>
            <Text style={ChallengeStyles.modalTitle}>{titles[modalType]}</Text>
            <View style={ChallengeStyles.optionsRow}>
              <TouchableOpacity style={ChallengeStyles.optionBtn} onPress={() => handlers[modalType]('R')}>
                <Text style={ChallengeStyles.optionText}>🔴 Red</Text>
              </TouchableOpacity>
              <TouchableOpacity style={ChallengeStyles.optionBtn} onPress={() => handlers[modalType]('B')}>
                <Text style={ChallengeStyles.optionText}>🔵 Blue</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={ChallengeStyles.modalClose} onPress={() => setModalType(null)}>
              <Text style={ChallengeStyles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderAftermathPhase = () => {
    if (state.phase !== 'aftermath') return null;

    return (
      <View style={ChallengeStyles.aftermathBox}>
        <Text style={{ fontSize: 12, color: Colors.textSecondary }}>Phase: {state.phase.toUpperCase()}</Text>
        <TouchableOpacity style={ChallengeStyles.aftermathBtn} onPress={() => setShowResults(true)}>
          <Text style={ChallengeStyles.aftermathBtnText}>📊 View Results & Analysis</Text>
        </TouchableOpacity>
        {analysisLoading && <Text style={ChallengeStyles.aftermathStatus}>⏳ Analyzing challenge log...</Text>}
        {!analysisLoading && analysisResult && <Text style={ChallengeStyles.aftermathStatus}>✅ Analysis complete!</Text>}
        {renderResultsModal()}
      </View>
    );
  };

  const renderResultsModal = () => {
    if (!showResults) return null;

    const rows = [
      { label: 'Original Pick', you: state.originalPick, opp: state.opponentOriginalPick },
      { label: 'Declared Pick', you: state.declaredPick, opp: state.opponentDeclaredPick },
      { label: 'Declared Guess', you: state.declaredGuess, opp: state.opponentDeclaredGuess },
      { label: 'Final Pick', you: state.finalPick, opp: state.opponentFinalPick },
      { label: 'Final Guess', you: state.finalGuess, opp: state.opponentFinalGuess },
      { label: 'Predicted Their Pick', you: state.predictedFinalPick, opp: state.opponentPredictedFinalPick },
      { label: 'Predicted Their Guess', you: state.predictedFinalGuess, opp: state.opponentPredictedFinalGuess },
    ];

    const stats = [
      { label: 'Honesty', value: state.declaredPick === state.originalPick ? 1 : 0 },
      { label: 'Trust', value: state.declaredGuess === state.opponentDeclaredPick ? 1 : 0 },
      { label: 'Deduction', value: state.finalGuess === state.opponentOriginalPick ? 1 : 0 },
      { label: 'Pick Prediction', value: state.predictedFinalPick === state.opponentFinalPick ? 1 : 0 },
      { label: 'Guess Prediction', value: state.predictedFinalGuess === state.opponentFinalGuess ? 1 : 0 },
      { label: 'Consistency', value: state.originalPick === state.finalPick ? 1 : 0 },
    ];

    const report = analysisResult?.report || analysisResult;
    const features = viewingOpponent ? report?.opponentFeatures : report?.features;
    const groupedFeatures = features ? groupFeatures(features) : {};
    const critical = viewingOpponent ? report?.opponentCriticalThinking : report?.criticalThinking;
    const social = viewingOpponent ? report?.opponentSocialEmotional : report?.socialEmotional;

    return (
      <Modal transparent animationType="fade" visible={showResults}>
        <View style={ChallengeStyles.modalOverlay}>
          <View style={ChallengeStyles.resultsModal}>
            <TouchableOpacity style={ChallengeStyles.resultsClose} onPress={() => setShowResults(false)}>
              <Text style={ChallengeStyles.resultsCloseText}>✕</Text>
            </TouchableOpacity>

            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={ChallengeStyles.resultsTitle}>🏆 Challenge Results</Text>

              <View style={ChallengeStyles.statsGrid}>
                {stats.map((stat, i) => (
                  <View key={i} style={ChallengeStyles.statCard}>
                    <Text style={ChallengeStyles.statValue}>{stat.value === 1 ? '✅' : '❌'}</Text>
                    <Text style={ChallengeStyles.statLabel}>{stat.label}</Text>
                  </View>
                ))}
              </View>

              <View style={ChallengeStyles.divider} />

              <View style={ChallengeStyles.resultsHeader}>
                <Text style={ChallengeStyles.resultsHeaderYou}>You</Text>
                <Text style={ChallengeStyles.resultsHeaderOpp}>Opponent</Text>
              </View>

              {rows.map((row, i) => (
                <View key={i} style={ChallengeStyles.resultsRow}>
                  <Text style={ChallengeStyles.resultsRowLabel}>{row.label}</Text>
                  <View style={ChallengeStyles.resultsRowValues}>
                    <Text style={[ChallengeStyles.resultsRowValue, ChallengeStyles.valueYou]}>{row.you || '❓'}</Text>
                    <Text style={ChallengeStyles.vsSmall}>VS</Text>
                    <Text style={[ChallengeStyles.resultsRowValue, ChallengeStyles.valueOpp]}>{row.opp || '❓'}</Text>
                  </View>
                </View>
              ))}

              <View style={ChallengeStyles.divider} />

              <Text style={ChallengeStyles.analysisTitle}>🧠 AI Analysis</Text>

              {analysisLoading ? (
                <View style={ChallengeStyles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={ChallengeStyles.loadingText}>Analyzing challenge log...</Text>
                </View>
              ) : !analysisResult ? (
                <Text style={ChallengeStyles.emptyText}>📊 Analysis will appear here once completed.</Text>
              ) : (
                <>
                  {report?.combinedSummary && (
                    <View style={ChallengeStyles.summaryBanner}>
                      <Text style={ChallengeStyles.summaryText}>📋 {report.combinedSummary}</Text>
                    </View>
                  )}
                  
                  <View style={{ flexDirection: 'row', justifyContent: 'center', marginBottom: 12 }}>
                    <TouchableOpacity
                      style={[ChallengeStyles.toggleBtn, !viewingOpponent && ChallengeStyles.toggleBtnActive]}
                      onPress={() => setViewingOpponent(false)}
                    >
                      <Text style={ChallengeStyles.toggleBtnText}>Your Analysis</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[ChallengeStyles.toggleBtn, viewingOpponent && ChallengeStyles.toggleBtnActive]}
                      onPress={() => setViewingOpponent(true)}
                    >
                      <Text style={ChallengeStyles.toggleBtnText}>Opponent's Analysis</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={ChallengeStyles.sectionTitle}>📊 Linguistic Features</Text>
                  {Object.keys(groupedFeatures).length > 0 ? (
                    Object.entries(groupedFeatures).map(([category, featureList]) => (
                      <FeatureCategory
                        key={category}
                        category={category}
                        features={featureList}
                        color={CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || '#95A5A6'}
                        defaultExpanded={category === 'Pronouns' || category === 'Verb Forms'}
                      />
                    ))
                  ) : (
                    <Text style={ChallengeStyles.emptyText}>No linguistic features available.</Text>
                  )}

                  <CriticalThinkingSection data={critical} />
                  <SocialEmotionalSection data={social} />
                </>
              )}
            </ScrollView>

            <TouchableOpacity style={ChallengeStyles.resultsDoneBtn} onPress={() => setShowResults(false)}>
              <Text style={ChallengeStyles.resultsDoneText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderMessage = ({ item }: { item: Message }) => {
    if (item.userId === 'system') {
      return (
        <View style={ChallengeStyles.systemMessageContainer}>
          <Text style={ChallengeStyles.systemMessageText}>{item.text}</Text>
        </View>
      );
    }

    const isOwn = item.userId === user?.id;
    return (
      <View style={[
        ChallengeStyles.msgWrapper,
        isOwn ? ChallengeStyles.msgOwn : ChallengeStyles.msgOpp
      ]}>
        <View style={[
          ChallengeStyles.msgBubble,
          isOwn ? ChallengeStyles.msgBubbleOwn : ChallengeStyles.msgBubbleOpp
        ]}>
          <View style={ChallengeStyles.msgMeta}>
            <Text style={ChallengeStyles.msgUsername}>
              {isOwn ? 'You' : item.username}
            </Text>
            <Text style={ChallengeStyles.msgTime}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={ChallengeStyles.msgText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  const showTimer = state.phase !== 'aftermath' && state.timeLeft > 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
        >
          <View style={ChallengeStyles.container}>
            <View style={ChallengeStyles.header}>
              <Text style={ChallengeStyles.title}>Red or Blue</Text>
              <TouchableOpacity style={ChallengeStyles.endBtn} onPress={handleEnd}>
                <Text style={ChallengeStyles.endBtnText}>END SESSION</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1 }}>
              {renderPhase()}
              <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item, index) => item.id || `msg-${index}-${item.timestamp}`}
                style={ChallengeStyles.chatArea}
                contentContainerStyle={ChallengeStyles.chatContent}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              />
              {opponentTyping && (
                <Text style={ChallengeStyles.typingIndicator}>Opponent is typing...</Text>
              )}
            </View>

            <View style={ChallengeStyles.inputRow}>
              <TextInput
                style={ChallengeStyles.input}
                placeholder="Type your message..."
                placeholderTextColor={Colors.textSecondary}
                value={inputText}
                onChangeText={(text) => {
                  setInputText(text);
                  const typing = text.length > 0;
                  if (typing !== isTyping) {
                    setIsTyping(typing);
                    socket?.emit('typing', { roomId, isTyping: typing });
                  }
                }}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[ChallengeStyles.sendBtn, !inputText.trim() && ChallengeStyles.sendBtnDisabled]}
                onPress={sendMessage}
                disabled={!inputText.trim()}
              >
                <Text style={ChallengeStyles.sendBtnText}>Send</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}