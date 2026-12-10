// frontend/app/Challenge.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Alert, View, TouchableOpacity, KeyboardAvoidingView,
  Platform, Modal, ScrollView, ActivityIndicator
} from 'react-native';
import { useFocusEffect, useIsFocused } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { getSocket, apiRequest } from '../services/api';
import { ConversationStyles, Colors } from '../styles';
import { ChatView, AnalysisView, Text } from '../components';
import { runAnalysis } from '../services/analysis';
import { patchConversation, updateConversationExportStatus } from '../services/localStorage';
import { ChatViewHandle, ChallengeState, Option, CHALLENGE_DURATIONS } from '../types';
import { formatTimer, buildChallengeData } from '../utils'

export default function ChallengeScreen({ route, navigation }: any) {
  const startedAt = Date.now();
  const { roomId, userId, username, opponent, opponentId } = route.params || {};
  const { user } = useAuth();
  const socket = getSocket();
  const chatRef = useRef<ChatViewHandle>(null);
  const [state, setState] = useState<ChallengeState>({
    phase: 'pick',
    timeLefts: { pick: 60, declare: 300, decide: 1800 },
    user: {
      originalPick: null, pickDone: false, declaredPick: null, declaredGuess: null,
      declareDone: false, finalPick: null, finalGuess: null,
      predictedFinalPick: null, predictedFinalGuess: null, decideDone: false
    },
    opponent: {
      originalPick: null, pickDone: false, declaredPick: null, declaredGuess: null,
      declareDone: false, finalPick: null, finalGuess: null,
      predictedFinalPick: null, predictedFinalGuess: null, decideDone: false
    },
    report: null
  });
  const [synced, setSynced] = useState(false);
  const hasAnyDeclaration = Boolean(
    state.user.declaredPick ||
    state.user.declaredGuess ||
    state.opponent.declaredPick ||
    state.opponent.declaredGuess
  );

  const timerRuns =
    state.phase === 'pick' ||
    state.phase === 'decide' ||
    (state.phase === 'declare' && hasAnyDeclaration);

  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [modalType, setModalType] = useState<'pick' | 'declarePick' | 'declareGuess' | 'finalPick' | 'finalGuess' | 'predictedPick' | 'predictedGuess' | null>(null);
  const isFocused = useIsFocused();

  const stateRef = useRef(state);
  
  useEffect(() => { stateRef.current = state; }, [state]);

  const triggerAnalysis = useCallback(async () => {
    if (!user || !roomId) return;
    setAnalysisLoading(true);
    try {
      const st = stateRef.current;
      const s = [roomId, userId, username, opponentId, opponent, chatRef.current?.getMessages(), undefined, buildChallengeData(st.user, st.opponent), startedAt, undefined];
      const report = await runAnalysis(s);
      setState(prev => ({ ...prev, report }));
    } catch (err) {
      console.error('❌ Analysis failed:', err);
    } finally {
      setAnalysisLoading(false);
    }
  }, [user, roomId, username, opponent]);

  useFocusEffect(
    useCallback(() => {
      if (!roomId || !socket || !user) return;

      const onChallengeStateSync = (data: any) => {
        if (!data) return;
        setSynced(true);
        setState(prev => ({
          phase: data.phase,
          timeLefts: data.timeLefts,
          user: data.user ? {
            ...data.user,
            finalPick: prev.user.finalPick,
            finalGuess: prev.user.finalGuess,
            predictedFinalPick: prev.user.predictedFinalPick,
            predictedFinalGuess: prev.user.predictedFinalGuess,
          } : prev.user,
          opponent: data.opponent,
          report: prev.report,
        }));
        if (data.messages) chatRef.current?.setMessages(data.messages);
        if (data.phase === 'aftermath') triggerAnalysis();
      };

      const onError = (e: any) => console.log('🚨 socket error:', e);

      socket.on('challengeStateSync', onChallengeStateSync);
      socket.on('error', onError);
      socket.emit('joinChallenge', { roomId, userId, username });

      return () => {
        socket.off('challengeStateSync', onChallengeStateSync);
        socket.off('error', onError);
      };
    }, [roomId, socket, user, userId, username, triggerAnalysis])
  );

  useEffect(() => {
    setSynced(false);
  }, [roomId]);

  useEffect(() => {
  if (!timerRuns || state.phase === 'aftermath') return;

  const tickingPhase = state.phase;
  const id = setInterval(() => {
    setState(prev => {
      if (prev.phase !== tickingPhase) return prev;

      return {
        ...prev,
        timeLefts: {
          ...prev.timeLefts,
          [tickingPhase]: Math.max(0, prev.timeLefts[tickingPhase] - 1),
        },
      };
    });
  }, 1000);

  return () => clearInterval(id);
}, [state.phase, timerRuns]);

  useEffect(() => {
    if (!roomId || !socket || !user) return;

    const onPhaseTransition = (data: any) => {
      const duration = data.phase === 'aftermath'
        ? 0
        : (data.timeLeft ?? CHALLENGE_DURATIONS[data.phase as keyof typeof CHALLENGE_DURATIONS] ?? 0);
      setState(prev => ({
        ...prev,
        phase: data.phase,
        timeLefts: data.phase !== 'aftermath'
          ? { ...prev.timeLefts, [data.phase]: duration }
          : prev.timeLefts,
      }));
      if (data.phase === 'aftermath') {
        setShowResults(true);
        triggerAnalysis();
      }
    };

    const onTimerSync = (data: any) => {
      setState(prev => ({
        ...prev,
        timeLefts: { ...prev.timeLefts, [data.phase]: data.timeLeft }
      }));
    };

    const onOpponentFullData = (data: any) => {
      setState(prev => ({
        ...prev,
        opponent: {
          ...prev.opponent,
          originalPick: data.originalPick || prev.opponent.originalPick,
          declaredPick: data.declaredPick || prev.opponent.declaredPick,
          declaredGuess: data.declaredGuess || prev.opponent.declaredGuess,
        }
      }));
    };

    const onOpponentFinal = (data: any) => {
      setState(prev => ({
        ...prev,
        opponent: {
          ...prev.opponent,
          finalPick: data.finalPick || prev.opponent.finalPick,
          finalGuess: data.finalGuess || prev.opponent.finalGuess,
          predictedFinalPick: data.predictedFinalPick || prev.opponent.predictedFinalPick,
          predictedFinalGuess: data.predictedFinalGuess || prev.opponent.predictedFinalGuess,
        }
      }));
    };

    const onOpponentDeclared = (data: any) => {
      setState(prev => ({
        ...prev,
        opponent: {
          ...prev.opponent,
          declaredPick: data.declaredPick || prev.opponent.declaredPick,
          declaredGuess: data.declaredGuess || prev.opponent.declaredGuess,
        }
      }));
    };

    const onChallengeEnded = async (data: { reason: string; data?: any }) => {
      if (data.reason === 'completed') {
        await patchConversation(roomId, { 2: chatRef.current?.getMessages(), 6: Date.now() });

        Alert.alert(
          '✅ Session Completed',
          'Your log and analysis have been saved. Would you like to request export?',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Request Export',
              onPress: async () => {
                if (opponentId) {
                  await apiRequest('/api/users/export/request', 'POST', { roomId, receiverId: opponentId });
                  await updateConversationExportStatus(roomId, 'pending');
                  Alert.alert('📤 Export Requested', 'Your request has been sent.');
                } else {
                  Alert.alert('❌ Error', 'Could not find opponent.');
                }
              }
            }
          ]
        );
      } else {
        Alert.alert('Session Cancelled', 'The session was cancelled.');
      }
      navigation.navigate('Home');
    };

    socket.on('challengePhaseTransition', onPhaseTransition);
    socket.on('challengeTimerSync', onTimerSync);
    socket.on('challengeOpponentFullData', onOpponentFullData);
    socket.on('challengeOpponentFinal', onOpponentFinal);
    socket.on('challengeOpponentDeclared', onOpponentDeclared);
    socket.on('challengeEnded', onChallengeEnded);

    return () => {
      socket.off('challengePhaseTransition', onPhaseTransition);
      socket.off('challengeTimerSync', onTimerSync);
      socket.off('challengeOpponentFullData', onOpponentFullData);
      socket.off('challengeOpponentFinal', onOpponentFinal);
      socket.off('challengeOpponentDeclared', onOpponentDeclared);
      socket.off('challengeEnded', onChallengeEnded);
    };
  }, [roomId, socket, user, userId, username, opponent, opponentId, triggerAnalysis]);

  const handlePick = (pick: Option) => {
    if (state.user.originalPick) return;
    setState(prev => ({ ...prev, user: { ...prev.user, originalPick: pick, pickDone: true } }));
    socket?.emit('challengePick', { roomId, userId, pick });
    setModalType(null);
  };

  const handleDeclare = (type: 'pick' | 'guess', value: Option) => {
    const update = type === 'pick' ? { declaredPick: value } : { declaredGuess: value };
    setState(prev => ({ ...prev, user: { ...prev.user, ...update } }));
    socket?.emit('challengeDeclare', {
      roomId, userId,
      declaredPick: type === 'pick' ? value : state.user.declaredPick,
      declaredGuess: type === 'guess' ? value : state.user.declaredGuess,
    });
    setModalType(null);
  };

  const handleDecide = (type: 'finalPick' | 'finalGuess' | 'predictedPick' | 'predictedGuess', value: Option) => {
    const fieldMap = { finalPick: 'finalPick', finalGuess: 'finalGuess', predictedPick: 'predictedFinalPick', predictedGuess: 'predictedFinalGuess' };
    setState(prev => ({ ...prev, user: { ...prev.user, [fieldMap[type]]: value } }));
    setModalType(null);
  };

  const lockDecisions = () => {
    const { finalPick, finalGuess, predictedFinalPick, predictedFinalGuess } = state.user;
    if (!finalPick || !finalGuess || !predictedFinalPick || !predictedFinalGuess) {
      Alert.alert('Incomplete', 'Please fill all 4 decisions before locking.');
      return;
    }
    setState(prev => ({ ...prev, user: { ...prev.user, decideDone: true } }));
    socket?.emit('challengeDecide', {
      roomId, userId,
      finalPick, finalGuess, predictedFinalPick, predictedFinalGuess
    });
  };

  const handleEnd = () => {
    Alert.alert('End Challenge', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'End', style: 'destructive', onPress: () => {
        socket?.emit('endChallenge', { roomId });
        navigation.navigate('Home');
      }}
    ]);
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
    const handlers: Record<string, (v: Option) => void> = {
      declarePick: (v) => handleDeclare('pick', v),
      declareGuess: (v) => handleDeclare('guess', v),
      finalPick: (v) => handleDecide('finalPick', v),
      finalGuess: (v) => handleDecide('finalGuess', v),
      predictedPick: (v) => handleDecide('predictedPick', v),
      predictedGuess: (v) => handleDecide('predictedGuess', v),
    };
    return (
      <Modal transparent animationType="fade" visible={!!modalType} onRequestClose={() => setModalType(null)}>
        <View style={ConversationStyles.modalOverlay}>
          <View style={ConversationStyles.modal}>
            <Text style={ConversationStyles.modalTitle}>{titles[modalType]}</Text>
            <View style={ConversationStyles.optionsRow}>
              <TouchableOpacity style={ConversationStyles.optionBtn} onPress={() => handlers[modalType]('R')}>
                <Text style={ConversationStyles.optionText}>🔴 Red</Text>
              </TouchableOpacity>
              <TouchableOpacity style={ConversationStyles.optionBtn} onPress={() => handlers[modalType]('B')}>
                <Text style={ConversationStyles.optionText}>🔵 Blue</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={ConversationStyles.modalClose} onPress={() => setModalType(null)}>
              <Text style={ConversationStyles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const getTimeLeftForPhase = useCallback(() => {
    if (state.phase === 'aftermath') return 0;
    return state.timeLefts[state.phase as 'pick' | 'declare' | 'decide'] || 0;
  }, [state.phase, state.timeLefts]);

  const renderPhase = () => {
    if (!isFocused) return null;
    if (state.phase === 'pick') {
      if (!synced || !isFocused) return null;
      if (state.user.pickDone && state.opponent.pickDone) return null;
      const subtitle = !state.user.pickDone && !state.opponent.pickDone ? 'Choose Red or Blue' :
                       state.user.pickDone && !state.opponent.pickDone ? '⏳ Waiting for opponent...' :
                       '⚡ Opponent picked! Make your choice';
      return (
        <Modal transparent animationType="fade" visible={true} onRequestClose={() => navigation.navigate('Home')}>
          <View style={ConversationStyles.overlay}>
            <View style={ConversationStyles.modal}>
              <Text style={ConversationStyles.modalTitle}>🎯 Make Your Pick</Text>
              <Text style={ConversationStyles.modalSubtitle}>{subtitle}</Text>
              <Text style={ConversationStyles.modalTimer}>⏱️ {formatTimer(getTimeLeftForPhase())}</Text>
              <View style={ConversationStyles.optionsRow}>
                <TouchableOpacity style={[ConversationStyles.optionBtn, state.user.originalPick && ConversationStyles.optionDisabled]} onPress={() => handlePick('R')} disabled={!!state.user.originalPick}>
                  <Text style={ConversationStyles.optionText}>🔴 Red</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[ConversationStyles.optionBtn, state.user.originalPick && ConversationStyles.optionDisabled]} onPress={() => handlePick('B')} disabled={!!state.user.originalPick}>
                  <Text style={ConversationStyles.optionText}>🔵 Blue</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      );
    }

    if (state.phase === 'declare') {
      return (
        <View style={ConversationStyles.declareBox}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={ConversationStyles.declareLabel}>Your Pick: {state.user.originalPick || '❓'}</Text>
            <Text style={{ fontSize: 12, color: Colors.textSecondary }}>Phase: {state.phase.toUpperCase()}</Text>
            <Text style={ConversationStyles.modalTimer}>⏱️ {formatTimer(getTimeLeftForPhase())}</Text>
          </View>
          <View style={ConversationStyles.declareRow}>
            <TouchableOpacity style={[ConversationStyles.declareBtn, state.user.declaredPick && ConversationStyles.declareBtnActive]} onPress={() => setModalType('declarePick')}>
              <Text style={ConversationStyles.declareBtnText}>{state.user.declaredPick ? `✅ ${state.user.declaredPick}` : '📢 Declare Pick'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[ConversationStyles.declareBtn, state.user.declaredGuess && ConversationStyles.declareBtnActive]} onPress={() => setModalType('declareGuess')}>
              <Text style={ConversationStyles.declareBtnText}>{state.user.declaredGuess ? `✅ ${state.user.declaredGuess}` : '🔮 Guess Opponent'}</Text>
            </TouchableOpacity>
          </View>
          {(state.opponent.declaredPick || state.opponent.declaredGuess) && (
            <View style={ConversationStyles.declareRow}>
              <View style={ConversationStyles.opponentDeclareBox}><Text style={ConversationStyles.opponentDeclareText}>Opp: {state.opponent.declaredPick || '❓'}</Text></View>
              <View style={ConversationStyles.opponentDeclareBox}><Text style={ConversationStyles.opponentDeclareText}>Guess: {state.opponent.declaredGuess || '❓'}</Text></View>
            </View>
          )}
          {renderChoiceModal()}
        </View>
      );
    }

    if (state.phase === 'decide') {
      const allFilled = state.user.finalPick && state.user.finalGuess && state.user.predictedFinalPick && state.user.predictedFinalGuess;
      return (
        <View style={ConversationStyles.decideBox}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Text style={ConversationStyles.declareLabel}>Your Pick: {state.user.originalPick || '❓'}</Text>
            <Text style={{ fontSize: 12, color: Colors.textSecondary }}>Phase: {state.phase.toUpperCase()}</Text>
            <Text style={ConversationStyles.modalTimer}>⏱️ {formatTimer(getTimeLeftForPhase())}</Text>
          </View>
          <View style={ConversationStyles.decideSummary}>
            <Text style={ConversationStyles.decideSummaryText}>Declared Pick: {state.user.declaredPick || '❓'}</Text>
            <Text style={ConversationStyles.decideSummaryText}>Declared Guess: {state.user.declaredGuess || '❓'}</Text>
          </View>
          {state.opponent.declaredPick && (
            <View style={ConversationStyles.decideSummary}>
              <Text style={ConversationStyles.decideSummaryText}>Opp Declared Pick: {state.opponent.declaredPick}</Text>
              <Text style={ConversationStyles.decideSummaryText}>Opp Declared Guess: {state.opponent.declaredGuess}</Text>
            </View>
          )}
          <View style={ConversationStyles.decideGrid}>
            {[
              { key: 'finalPick', label: '🎯 Final Pick', value: state.user.finalPick },
              { key: 'finalGuess', label: '🔮 Final Guess', value: state.user.finalGuess },
              { key: 'predictedPick', label: '📊 Predict Pick', value: state.user.predictedFinalPick },
              { key: 'predictedGuess', label: '📊 Predict Guess', value: state.user.predictedFinalGuess },
            ].map(({ key, label, value }) => (
              <TouchableOpacity key={key} style={[ConversationStyles.decideBtn, value && ConversationStyles.decideBtnActive]} onPress={() => setModalType(key as any)}>
                <Text style={ConversationStyles.decideBtnText}>{value ? `✅ ${value}` : label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          {allFilled && (
            <TouchableOpacity style={[ConversationStyles.lockBtn, state.user.decideDone && ConversationStyles.lockBtnLocked]} onPress={state.user.decideDone ? undefined : lockDecisions} disabled={state.user.decideDone}>
              <Text style={ConversationStyles.lockBtnText}>{state.user.decideDone ? '🔒 Decisions Locked' : '🔓 Lock Decisions'}</Text>
            </TouchableOpacity>
          )}
          {renderChoiceModal()}
        </View>
      );
    }

    if (state.phase === 'aftermath') {
      return (
        <View style={ConversationStyles.aftermathBox}>
          <Text style={{ fontSize: 12, color: Colors.textSecondary }}>Phase: {state.phase.toUpperCase()}</Text>
          <TouchableOpacity style={ConversationStyles.aftermathBtn} onPress={() => setShowResults(true)}>
            <Text style={ConversationStyles.aftermathBtnText}>📊 View Results & Analysis</Text>
          </TouchableOpacity>
          {analysisLoading && <Text style={ConversationStyles.aftermathStatus}>⏳ Analyzing...</Text>}
          {!analysisLoading && state.report && <Text style={ConversationStyles.aftermathStatus}>✅ Analysis complete!</Text>}
        </View>
      );
    }
    return null;
  };

  const renderResultsModal = () => {
    if (!showResults) return null;
    const rows = [
      { label: 'Original Pick', you: state.user.originalPick, opp: state.opponent.originalPick },
      { label: 'Declared Pick', you: state.user.declaredPick, opp: state.opponent.declaredPick },
      { label: 'Declared Guess', you: state.user.declaredGuess, opp: state.opponent.declaredGuess },
      { label: 'Final Pick', you: state.user.finalPick, opp: state.opponent.finalPick },
      { label: 'Final Guess', you: state.user.finalGuess, opp: state.opponent.finalGuess },
      { label: 'Predicted Their Pick', you: state.user.predictedFinalPick, opp: state.opponent.predictedFinalPick },
      { label: 'Predicted Their Guess', you: state.user.predictedFinalGuess, opp: state.opponent.predictedFinalGuess },
    ];

    return (
      <Modal transparent animationType="fade" visible={showResults} onRequestClose={() => setShowResults(false)}>
        <View style={ConversationStyles.modalOverlay}>
          <View style={ConversationStyles.resultsModal}>
            <TouchableOpacity style={ConversationStyles.resultsClose} onPress={() => setShowResults(false)}>
              <Text style={ConversationStyles.resultsCloseText}>✕</Text>
            </TouchableOpacity>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={ConversationStyles.resultsTitle}>🏆 Challenge Results</Text>
              <View style={ConversationStyles.resultsHeader}>
                <Text style={ConversationStyles.resultsHeaderYou}>You</Text>
                <Text style={ConversationStyles.resultsHeaderOpp}>Opponent</Text>
              </View>
              {rows.map((row, i) => (
                <View key={i} style={ConversationStyles.resultsRow}>
                  <Text style={ConversationStyles.resultsRowLabel}>{row.label}</Text>
                  <View style={ConversationStyles.resultsRowValues}>
                    <Text style={[ConversationStyles.resultsRowValue, ConversationStyles.valueYou]}>{row.you || '❓'}</Text>
                    <Text style={ConversationStyles.vsSmall}>VS</Text>
                    <Text style={[ConversationStyles.resultsRowValue, ConversationStyles.valueOpp]}>{row.opp || '❓'}</Text>
                  </View>
                </View>
              ))}
              <View style={ConversationStyles.divider} />
              <Text style={ConversationStyles.analysisTitle}>🧠 AI Analysis</Text>
              {analysisLoading ? (
                <View style={ConversationStyles.loadingContainer}>
                  <ActivityIndicator size="large" color={Colors.primary} />
                  <Text style={ConversationStyles.loadingText}>Analyzing...</Text>
                </View>
              ) : state.report ? (
                <AnalysisView report={state.report} />
              ) : (
                <Text style={ConversationStyles.emptyText}>📊 Analysis will appear here once completed.</Text>
              )}
            </ScrollView>
            <TouchableOpacity style={ConversationStyles.resultsDoneBtn} onPress={() => setShowResults(false)}>
              <Text style={ConversationStyles.resultsDoneText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}>
      <View style={ConversationStyles.container}>
        <View style={ConversationStyles.header}>
          <Text style={ConversationStyles.title}>Red or Blue</Text>
          <TouchableOpacity style={ConversationStyles.endBtn} onPress={handleEnd}>
            <Text style={ConversationStyles.endBtnText}>END SESSION</Text>
          </TouchableOpacity>
        </View>
        {renderPhase()}
        <ChatView
          ref={chatRef}
          roomId={roomId}
          userId={userId}
          username={username}
          socket={socket}
          styles={ConversationStyles}
        />
        {renderResultsModal()}
      </View>
    </KeyboardAvoidingView>
  );
}