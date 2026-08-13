// mobile/app/challenge.tsx
import React, { useEffect, useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform, Keyboard, TouchableWithoutFeedback, ActivityIndicator, Alert, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '../app/components/Text';
import { getSocket, getMe, apiRequest } from '../services/api';
import { useConversation } from './context/ConversationContext';
import { useChallenge } from './context/ChallengeContext';
import { saveConversationLog } from '../services/localStorage';
import { Colors, ChallengeStyles } from './styles';

interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  timestamp: Date;
}

interface TimerState {
  timeLeft: number;
  isRunning: boolean;
}

export default function ChallengeScreen({ route, navigation }: any) {
  const { roomId, topic, opponent, isHistory, messages: historyMessages } = route.params;
  const [inputText, setInputText] = useState('');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [timer, setTimer] = useState<TimerState>({ timeLeft: 300, isRunning: false });
  const [opponentTyping, setOpponentTyping] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [showDeclareModal, setShowDeclareModal] = useState(false);
  const [showDecideModal, setShowDecideModal] = useState(false);
  const [modalType, setModalType] = useState<'pick' | 'guess' | 'finalPick' | 'finalGuess' | 'predictedPick' | 'predictedGuess'>('pick');
  const socket = getSocket();
  const flatListRef = useRef<FlatList>(null);
  const inputRef = useRef<TextInput>(null);
  
  const { 
    setIsInConversation, 
    setConversationDetails, 
    conversationMessages, 
    setConversationMessages, 
    addConversationMessage,
    clearConversationMessages 
  } = useConversation();

  const {
    state: challengeState,
    setOriginalPick,
    setDeclaredPick,
    setDeclaredGuess,
    lockDeclarations,
    setFinalPick,
    setFinalGuess,
    setPredictedFinalPick,
    setPredictedFinalGuess,
    lockDecisions,
    resetChallenge
  } = useChallenge();
  
  const messages = isHistory ? (historyMessages || []) : conversationMessages;

  useEffect(() => {
    if (!isHistory) {
      setIsInConversation(true);
      setConversationDetails(roomId, topic, opponent);
      console.log('🔴 Challenge started - isInConversation: true');
      console.log('📝 Challenge details:', { roomId, topic, opponent });
    } else if (isHistory && historyMessages) {
      setConversationMessages(historyMessages);
      console.log('📚 History view - loaded messages:', historyMessages.length);
    }
    
    return () => {
      if (!isHistory) {
        clearConversationMessages();
        resetChallenge();
      }
    };
  }, [isHistory]);

  const saveConversationLogLocally = async () => {
    try {
      const conversationLog = {
        roomId: roomId,
        topic: topic,
        participants: [
          { userId: currentUser?._id, username: currentUser?.username },
          { userId: 'unknown', username: opponent || 'Opponent' }
        ],
        messages: messages,
        duration: 300 - timer.timeLeft,
        startedAt: new Date(Date.now() - (300 - timer.timeLeft) * 1000),
        endedAt: new Date(),
        challengeData: challengeState
      };
      
      console.log('💾 Saving challenge log with roomId:', roomId);
      await saveConversationLog(roomId, {
        ...conversationLog,
        mode: 'challenge'
      });
    } catch (error) {
      console.error('❌ Failed to save conversation log:', error);
    }
  };

  const directExportRequest = async (roomId: string) => {
    try {
      console.log('📤 Direct export request for room:', roomId);
      const response = await apiRequest(`/api/history/${roomId}/export-request`, 'POST');
      console.log('✅ Export request response:', response);
      Alert.alert(
        '✅ Export Requested',
        'Your export request has been sent. The other participant will be notified.',
        [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
      );
    } catch (error: any) {
      console.error('❌ Direct export request failed:', error);
      let message = error.message || 'Failed to request export.';
      if (error.message?.includes('pending')) {
        message = 'An export request is already pending.';
      } else if (error.message?.includes('already exported')) {
        message = 'This conversation has already been exported.';
      }
      Alert.alert('❌ Export Request Failed', message, [
        { text: 'OK', onPress: () => navigation.navigate('Home') }
      ]);
    }
  };

  useEffect(() => {
    loadUserAndSetup();

    return () => {
      if (socket) {
        if (currentUser) {
          socket.emit('conversationInactive', { roomId, userId: currentUser._id });
        }
        socket.off('newMessage');
        socket.off('timerUpdate');
        socket.off('timerEnd');
        socket.off('userTyping');
        socket.off('conversationEnded');
      }
    };
  }, []);

  const loadUserAndSetup = async () => {
    try {
      const user = await getMe();
      setCurrentUser(user);
      console.log('✅ Current user loaded:', user.username);

      if (isHistory) {
        console.log('📚 History view - skipping socket setup');
        setTimer({ timeLeft: 300, isRunning: false });
        return;
      }

      if (!socket) {
        Alert.alert('Error', 'Lost connection to server');
        navigation.goBack();
        return;
      }

      if (!socket.connected) {
        console.log('⚠️ Socket disconnected, reconnecting...');
        socket.connect();
      }

      socket.emit('conversationActive', { roomId, userId: user._id });
      console.log('📡 Joining conversation room:', roomId);
      socket.emit('joinConversation', { roomId, userId: user._id, username: user.username });

      socket.on('newMessage', (message: Message) => {
        console.log('📩 Received message:', message);
        addConversationMessage(message);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
      });

      socket.on('timerUpdate', ({ timeLeft }: { timeLeft: number }) => {
        if (timeLeft % 10 === 0 || timeLeft < 5) {
          console.log(`⏱️ Timer update: ${timeLeft}s`);
        }
        setTimer({ timeLeft, isRunning: timeLeft > 0 });
      });

      socket.on('timerEnd', async ({ roomId }: { roomId: string }) => {
        console.log('⏱️ Timer ended for room:', roomId);
        setTimer({ timeLeft: 0, isRunning: false });
        
        await saveConversationLogLocally();
        
        Alert.alert(
          '⏰ Time\'s Up!',
          'The challenge has ended. Would you like to export it?',
          [
            { text: '🏠 Home', style: 'cancel', onPress: () => {
              setIsInConversation(false);
              navigation.navigate('Home');
            }},
            { text: '📤 Request Export', onPress: () => directExportRequest(roomId) }
          ]
        );
      });

      socket.on('userTyping', ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
        if (userId !== socket.id) {
          setOpponentTyping(isTyping);
        }
      });

      socket.on('conversationEnded', async ({ roomId }: { roomId: string }) => {
        console.log(`🏁 Challenge ended for room ${roomId}`);
        
        await saveConversationLogLocally();

        setIsInConversation(false);
        
        Alert.alert(
          '🏁 Challenge Ended',
          'The challenge has been ended by the other user.',
          [
            { text: '🏠 Home', style: 'cancel', onPress: () => {
              setIsInConversation(false);
              navigation.navigate('Home')
            }},
            { text: '📤 Request Export', onPress: () => directExportRequest(roomId) }
          ]
        );
      });
      setTimer({ timeLeft: 300, isRunning: true });
    } catch (error) {
      console.log('❌ Failed to get user:', error);
      Alert.alert('Error', 'Failed to load user data');
      navigation.goBack();
    }
  };

  const sendMessage = () => {
    if (!inputText.trim()) return;
    if (!socket) return;
    if (!currentUser) return;
    if (!timer.isRunning) return;

    const message: Message = {
      id: Date.now().toString(),
      text: inputText,
      userId: currentUser._id,
      username: currentUser.username,
      timestamp: new Date(),
    };

    socket.emit('sendMessage', { roomId, message });
    addConversationMessage(message);
    setInputText('');
    setIsTyping(false);
    socket.emit('typing', { roomId, isTyping: false });
    
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleTextChange = (text: string) => {
    setInputText(text);
    if (!isTyping && text.length > 0 && timer.isRunning) {
      setIsTyping(true);
      socket?.emit('typing', { roomId, isTyping: true });
    } else if (isTyping && text.length === 0) {
      setIsTyping(false);
      socket?.emit('typing', { roomId, isTyping: false });
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const getTimerColor = (timeLeft: number): string => {
    if (timeLeft > 60) return Colors.primary;
    if (timeLeft > 30) return Colors.timerWarning;
    return Colors.timerDanger;
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.userId === currentUser?._id;
    return (
      <View style={[
        ChallengeStyles.msgWrapper,
        isOwnMessage ? ChallengeStyles.msgOwn : ChallengeStyles.msgOpp
      ]}>
        <View style={[
          ChallengeStyles.msgBubble,
          isOwnMessage ? ChallengeStyles.msgBubbleOwn : ChallengeStyles.msgBubbleOpp
        ]}>
          <View style={ChallengeStyles.msgMeta}>
            <Text style={ChallengeStyles.msgUsername}>
              {isOwnMessage ? 'You' : item.username}
            </Text>
            <Text style={ChallengeStyles.msgTime}>
              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
          </View>
          <Text style={ChallengeStyles.msgText}>
            {item.text}
          </Text>
        </View>
      </View>
    );
  };

  const handleEndConversation = () => {
    Alert.alert(
      'End Challenge',
      'Are you sure you want to end this challenge?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Challenge', 
          style: 'destructive',
          onPress: async () => {
            await saveConversationLogLocally();
            setIsInConversation(false);
            if (socket) {
              socket.emit('leaveConversation', { roomId });
            }
            navigation.navigate('Home');
          }
        }
      ]
    );
  };

  const openModal = (type: typeof modalType) => {
    setModalType(type);
    if (type === 'pick' || type === 'guess') {
      setShowDeclareModal(true);
    } else {
      setShowDecideModal(true);
    }
  };

  const renderDeclareModal = () => {
    const isPick = modalType === 'pick';
    const title = isPick ? '📢 What did you pick?' : '🔮 What do you think they picked?';
    const currentValue = isPick ? challengeState.declaredPick : challengeState.declaredGuess;
    const setValue = isPick ? setDeclaredPick : setDeclaredGuess;

    return (
      <Modal visible={showDeclareModal} transparent animationType="fade">
        <View style={ChallengeStyles.modalOverlay}>
          <View style={ChallengeStyles.modalContent}>
            <Text style={ChallengeStyles.modalTitle}>{title}</Text>
            <View style={ChallengeStyles.modalOptions}>
              <TouchableOpacity
                style={[ChallengeStyles.modalOption, currentValue === 'R' && ChallengeStyles.modalOptionActive]}
                onPress={() => { setValue('R'); setShowDeclareModal(false); }}
              >
                <Text style={ChallengeStyles.modalOptionText}>🔴 Red</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[ChallengeStyles.modalOption, currentValue === 'B' && ChallengeStyles.modalOptionActive]}
                onPress={() => { setValue('B'); setShowDeclareModal(false); }}
              >
                <Text style={ChallengeStyles.modalOptionText}>🔵 Blue</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={ChallengeStyles.modalClose}
              onPress={() => setShowDeclareModal(false)}
            >
              <Text style={ChallengeStyles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderDecideModal = () => {
    const titles = {
      finalPick: '🎯 What is your final pick?',
      finalGuess: '🔮 What is your final guess?',
      predictedPick: '📊 What do you predict their final pick will be?',
      predictedGuess: '📊 What do you predict their final guess will be?'
    };
    const setters = {
      finalPick: setFinalPick,
      finalGuess: setFinalGuess,
      predictedPick: setPredictedFinalPick,
      predictedGuess: setPredictedFinalGuess
    };
    const currentValues = {
      finalPick: challengeState.finalPick,
      finalGuess: challengeState.finalGuess,
      predictedPick: challengeState.predictedFinalPick,
      predictedGuess: challengeState.predictedFinalGuess
    };

    const title = titles[modalType as keyof typeof titles] || 'Make your choice';
    const currentValue = currentValues[modalType as keyof typeof currentValues];
    const setValue = setters[modalType as keyof typeof setters];

    return (
      <Modal visible={showDecideModal} transparent animationType="fade">
        <View style={ChallengeStyles.modalOverlay}>
          <View style={ChallengeStyles.modalContent}>
            <Text style={ChallengeStyles.modalTitle}>{title}</Text>
            <View style={ChallengeStyles.modalOptions}>
              <TouchableOpacity
                style={[ChallengeStyles.modalOption, currentValue === 'R' && ChallengeStyles.modalOptionActive]}
                onPress={() => { setValue('R'); setShowDecideModal(false); }}
              >
                <Text style={ChallengeStyles.modalOptionText}>🔴 Red</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[ChallengeStyles.modalOption, currentValue === 'B' && ChallengeStyles.modalOptionActive]}
                onPress={() => { setValue('B'); setShowDecideModal(false); }}
              >
                <Text style={ChallengeStyles.modalOptionText}>🔵 Blue</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={ChallengeStyles.modalClose}
              onPress={() => setShowDecideModal(false)}
            >
              <Text style={ChallengeStyles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  const renderChallengeOverlay = () => {
    if (challengeState.phase === 'results') {
      return (
        <View style={ChallengeStyles.challengeOverlay}>
          <View style={ChallengeStyles.challengeHeader}>
            <Text style={ChallengeStyles.challengeTitle}>🏆 Results</Text>
            <Text style={ChallengeStyles.challengePhase}>All choices locked!</Text>
          </View>
          <View style={ChallengeStyles.challengeResults}>
            <Text style={ChallengeStyles.challengeResultText}>Your Original Pick: {challengeState.originalPick}</Text>
            <Text style={ChallengeStyles.challengeResultText}>Your Declared Pick: {challengeState.declaredPick}</Text>
            <Text style={ChallengeStyles.challengeResultText}>Your Declared Guess: {challengeState.declaredGuess}</Text>
            <Text style={ChallengeStyles.challengeResultText}>Your Final Pick: {challengeState.finalPick}</Text>
            <Text style={ChallengeStyles.challengeResultText}>Your Final Guess: {challengeState.finalGuess}</Text>
            <Text style={ChallengeStyles.challengeResultText}>Predicted Their Final Pick: {challengeState.predictedFinalPick}</Text>
            <Text style={ChallengeStyles.challengeResultText}>Predicted Their Final Guess: {challengeState.predictedFinalGuess}</Text>
          </View>
        </View>
      );
    }

    const isDeclarePhase = challengeState.phase === 'declare';
    const isDecidePhase = challengeState.phase === 'decide';
    const declarationsDone = challengeState.declarationsLocked;
    const decisionsDone = challengeState.decisionsLocked;

    return (
      <View style={ChallengeStyles.challengeOverlay}>
        <View style={ChallengeStyles.challengeHeader}>
          <Text style={ChallengeStyles.challengeTitle}>🎯 Challenge</Text>
          <Text style={ChallengeStyles.challengePhase}>
            {isDeclarePhase && !declarationsDone && '📢 Declare Phase'}
            {isDecidePhase && !decisionsDone && '🤔 Decide Phase'}
            {declarationsDone && isDecidePhase && '✅ Declarations Locked'}
            {decisionsDone && '✅ Decisions Locked'}
          </Text>
          <Text style={ChallengeStyles.challengePick}>
            Your Pick: {challengeState.originalPick || '❓'}
          </Text>
        </View>

        {!declarationsDone && isDeclarePhase && (
          <View style={ChallengeStyles.challengeActions}>
            <TouchableOpacity
              style={[ChallengeStyles.challengeBtn, challengeState.declaredPick && ChallengeStyles.challengeBtnActive]}
              onPress={() => openModal('pick')}
            >
              <Text style={ChallengeStyles.challengeBtnText}>
                {challengeState.declaredPick ? `✅ ${challengeState.declaredPick}` : '📢 Declare Pick'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[ChallengeStyles.challengeBtn, challengeState.declaredGuess && ChallengeStyles.challengeBtnActive]}
              onPress={() => openModal('guess')}
            >
              <Text style={ChallengeStyles.challengeBtnText}>
                {challengeState.declaredGuess ? `✅ ${challengeState.declaredGuess}` : '🔮 Declare Guess'}
              </Text>
            </TouchableOpacity>
            {challengeState.declaredPick && challengeState.declaredGuess && (
              <TouchableOpacity
                style={[ChallengeStyles.challengeBtn, ChallengeStyles.challengeBtnConfirm]}
                onPress={lockDeclarations}
              >
                <Text style={ChallengeStyles.challengeBtnText}>🔒 Lock Declarations</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {!decisionsDone && isDecidePhase && declarationsDone && (
          <View style={ChallengeStyles.challengeActions}>
            <TouchableOpacity
              style={[ChallengeStyles.challengeBtn, challengeState.finalPick && ChallengeStyles.challengeBtnActive]}
              onPress={() => openModal('finalPick')}
            >
              <Text style={ChallengeStyles.challengeBtnText}>
                {challengeState.finalPick ? `✅ ${challengeState.finalPick}` : '🎯 Final Pick'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[ChallengeStyles.challengeBtn, challengeState.finalGuess && ChallengeStyles.challengeBtnActive]}
              onPress={() => openModal('finalGuess')}
            >
              <Text style={ChallengeStyles.challengeBtnText}>
                {challengeState.finalGuess ? `✅ ${challengeState.finalGuess}` : '🔮 Final Guess'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[ChallengeStyles.challengeBtn, challengeState.predictedFinalPick && ChallengeStyles.challengeBtnActive]}
              onPress={() => openModal('predictedPick')}
            >
              <Text style={ChallengeStyles.challengeBtnText}>
                {challengeState.predictedFinalPick ? `✅ ${challengeState.predictedFinalPick}` : '📊 Predict Their Pick'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[ChallengeStyles.challengeBtn, challengeState.predictedFinalGuess && ChallengeStyles.challengeBtnActive]}
              onPress={() => openModal('predictedGuess')}
            >
              <Text style={ChallengeStyles.challengeBtnText}>
                {challengeState.predictedFinalGuess ? `✅ ${challengeState.predictedFinalGuess}` : '📊 Predict Their Guess'}
              </Text>
            </TouchableOpacity>
            {challengeState.finalPick && challengeState.finalGuess && 
             challengeState.predictedFinalPick && challengeState.predictedFinalGuess && (
              <TouchableOpacity
                style={[ChallengeStyles.challengeBtn, ChallengeStyles.challengeBtnConfirm]}
                onPress={lockDecisions}
              >
                <Text style={ChallengeStyles.challengeBtnText}>🔒 Lock Decisions</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    );
  };

  if (!currentUser) {
    return (
      <View style={ChallengeStyles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={ChallengeStyles.loadingText}>Connecting...</Text>
      </View>
    );
  }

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
              <Text style={ChallengeStyles.title}>🎯 Challenge</Text>
              <Text style={ChallengeStyles.topicText}>Topic: {topic.title}</Text>
              <Text style={ChallengeStyles.opponentText}>Opponent: {opponent}</Text>
              
              {!isHistory && (
                <View style={ChallengeStyles.timerBox}>
                  <Text style={[ChallengeStyles.timerText, { color: getTimerColor(timer.timeLeft) }]}>
                    ⏱️ {formatTime(timer.timeLeft)}
                  </Text>
                  <Text style={timer.isRunning ? ChallengeStyles.timerStatusActive : ChallengeStyles.timerStatusEnded}>
                    {timer.isRunning ? '⏳ Active' : '⏹️ Ended'}
                  </Text>
                </View>
              )}
              
              {!isHistory && (
                <TouchableOpacity 
                  style={ChallengeStyles.endBtn} 
                  onPress={handleEndConversation}
                >
                  <Text style={ChallengeStyles.endBtnText}>⏹ End Challenge</Text>
                </TouchableOpacity>
              )}
            </View>

            {renderChallengeOverlay()}
            {renderDeclareModal()}
            {renderDecideModal()}

            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item, index) => item.id || `msg-${index}-${item.timestamp}`}
              style={ChallengeStyles.chatArea}
              contentContainerStyle={ChallengeStyles.chatContent}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
              ListEmptyComponent={
                isHistory ? (
                  <Text style={{ color: Colors.textSecondary, fontSize: 16, textAlign: 'center' }}>
                    No messages in this challenge.
                  </Text>
                ) : null
              }
            />

            {!isHistory && opponentTyping && (
              <View style={ChallengeStyles.typingBox}>
                <Text style={ChallengeStyles.typingIndicator}>Opponent is typing...</Text>
              </View>
            )}

            {!isHistory && (
              <View style={ChallengeStyles.inputRow}>
                <TextInput
                  ref={inputRef}
                  style={ChallengeStyles.input}
                  placeholder="Type your argument..."
                  placeholderTextColor={Colors.textSecondary}
                  value={inputText}
                  onChangeText={handleTextChange}
                  editable={timer.isRunning}
                  multiline
                  maxLength={500}
                />
                <TouchableOpacity 
                  style={[
                    ChallengeStyles.sendBtn,
                    (!timer.isRunning || !inputText.trim()) && ChallengeStyles.sendBtnDisabled
                  ]} 
                  onPress={sendMessage}
                  disabled={!timer.isRunning || !inputText.trim()}
                >
                  <Text style={ChallengeStyles.sendBtnText}>Send</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  );
}