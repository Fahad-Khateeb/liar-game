// mobile/app/index.tsx
import React, { useState, useCallback } from 'react';
import { View, TouchableOpacity, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { useFocusEffect } from '@react-navigation/native';
import { getSelectedTopic } from '../services/api';
import { Colors, HomeStyles } from './styles';
import { useConversation } from './context/ConversationContext';
import DurationPicker from './durationPicker';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';
import { useAuth } from './context/AuthContext';

type GameMode = 'classic' | 'challenge';

export default function HomeScreen({ navigation }: any) {
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const { isInConversation, conversationRoomId, conversationTopic, conversationOpponent } = useConversation();
  const { isAuthenticated, isLoading, user } = useAuth();

  useFocusEffect(
    useCallback(() => {
      loadSelectedTopic();
    }, [])
  );

  const loadSelectedTopic = async () => {
    const topic = await getSelectedTopic();
    setSelectedTopic(topic);
  };

  const handleStartConversation = () => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to start a conversation');
      return;
    }
    if (!selectedTopic) {
      Alert.alert('No Topic', 'Please select a topic first.');
      navigation.navigate('Topics');
      return;
    }
    if (gameMode === 'challenge') {
      Alert.alert('🚧 Coming Soon!', 'Challenge mode is under development.');
      return;
    }
    navigation.navigate('Matchmaking', {
      topic: selectedTopic,
      duration: selectedDuration,
    });
  };

  if (isLoading) {
    return (
      <View style={HomeStyles.loading}>
        <Text style={HomeStyles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (isInConversation) {
    return (
      <View style={HomeStyles.container}>
        <RibbonButton onPress={() => setSidebarOpen(true)} />
        <View style={HomeStyles.ongoingContainer}>
          <Text style={HomeStyles.ongoingIcon}>🔴</Text>
          <Text style={HomeStyles.ongoingTitle}>Ongoing Conversation</Text>
          <TouchableOpacity 
            style={HomeStyles.ongoingBtn}
            onPress={() => navigation.navigate('Conversation', {
              roomId: conversationRoomId,
              topic: conversationTopic,
              opponent: conversationOpponent,
            })}
          >
            <Text style={HomeStyles.ongoingBtnText}>🔙 Return to Conversation</Text>
          </TouchableOpacity>
        </View>
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="Home" />
      </View>
    );
  }

  return (
    <View style={HomeStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />
      
      {isAuthenticated && user ? (
        <Text style={HomeStyles.welcome}>👋 Welcome, {user.username}!</Text>
      ) : (
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={HomeStyles.welcome}>👋 Tap to Login</Text>
        </TouchableOpacity>
      )}

      <View style={HomeStyles.topicBox}>
        <Text style={HomeStyles.topicLabel}>Current Topic</Text>
        <Text style={HomeStyles.topicTitle}>
          {selectedTopic ? selectedTopic.title : (isAuthenticated ? 'Tap "Choose Topic" below' : 'Login to select a topic')}
        </Text>
      </View>

      <DurationPicker selectedDuration={selectedDuration} onSelect={setSelectedDuration} />

      <View style={HomeStyles.modeWrap}>
        <TouchableOpacity
          style={[HomeStyles.modeBtn, gameMode === 'classic' && HomeStyles.modeBtnActive]}
          onPress={() => setGameMode('classic')}
        >
          <Text style={[HomeStyles.modeBtnText, gameMode === 'classic' && HomeStyles.modeBtnTextActive]}>🎯 Classic</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[HomeStyles.modeBtn, gameMode === 'challenge' && HomeStyles.modeBtnActive]}
          onPress={() => setGameMode('challenge')}
        >
          <Text style={[HomeStyles.modeBtnText, gameMode === 'challenge' && HomeStyles.modeBtnTextActive]}>🏆 Challenge</Text>
        </TouchableOpacity>
      </View>

      <View style={HomeStyles.btnWrap}>
        <TouchableOpacity style={[HomeStyles.btnPrimary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={handleStartConversation} disabled={!isAuthenticated}>
          <Text style={HomeStyles.btnText}>
            {!isAuthenticated ? '🔒 Login to Start' : (selectedTopic ? '⚡ Start Conversation' : '📚 Select Topic')}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={[HomeStyles.btnSecondary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={() => {
          if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to select a topic');
            return;
          }
          navigation.navigate('Topics');
        }} disabled={!isAuthenticated}>
          <Text style={HomeStyles.btnTextSec}>{selectedTopic ? '🔄 Change Topic' : '📖 Choose Topic'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={HomeStyles.btnSecondary} onPress={() => {
          if (!isAuthenticated) {
            Alert.alert('Login Required', 'Please login to view history');
            return;
          }
          navigation.navigate('History');
        }}>
          <Text style={HomeStyles.btnTextSec}>📋 History</Text>
        </TouchableOpacity>

        <TouchableOpacity style={HomeStyles.btnSecondary} onPress={() => navigation.navigate('Forum')}>
          <Text style={HomeStyles.btnTextSec}>💬 Forum</Text>
        </TouchableOpacity>
      </View>

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="Home" />
    </View>
  );
}