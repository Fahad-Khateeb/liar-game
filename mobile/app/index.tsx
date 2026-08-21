// mobile/app/index.tsx
import React, { useState, useCallback } from 'react';
import { View, TouchableOpacity, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { useFocusEffect } from '@react-navigation/native';
import { getSelectedTopic } from '../services/api';
import { HomeStyles } from './styles';
import { useConversation } from './context/ConversationContext';
import { useAuth } from './context/AuthContext';
import DurationPicker from './durationPicker';
import Sidebar, { SideBarButton } from './components/Sidebar';
import { Mode } from '../app/conversation/shared/types';

export default function HomeScreen({ navigation }: any) {
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState<Mode>('classic');
  const { isAuthenticated, isLoading, user } = useAuth();
  const { isInConversation, conversationMode, opponent } = useConversation();

  useFocusEffect(
    useCallback(() => {
      loadSelectedTopic();
    }, [])
  );

  const loadSelectedTopic = async () => {
    const topic = await getSelectedTopic();
    setSelectedTopic(topic);
  };

  const handleStart = () => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to start');
      return;
    }

    if (mode === 'classic') {
      if (!selectedTopic) {
        Alert.alert('No Topic', 'Please select a topic first.');
        navigation.navigate('Topics');
        return;
      }
      navigation.navigate('Matchmaking', {
        topic: selectedTopic,
        duration: selectedDuration,
        mode: 'classic'
      });
    } else {
      navigation.navigate('Matchmaking', {
        mode: 'challenge'
      });
    }
  };

  if (isLoading) {
    return (
      <View style={HomeStyles.loading}>
        <Text style={HomeStyles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={HomeStyles.container}>
      <SideBarButton onPress={() => setSidebarOpen(true)} />
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Home"
      />
      
      {isAuthenticated && user ? (
        <Text style={HomeStyles.welcome}>👋 Welcome, {user.username}!</Text>
      ) : (
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={HomeStyles.welcome}>👋 Tap to Login</Text>
        </TouchableOpacity>
      )}

      {isInConversation ? (
        <View style={HomeStyles.ongoingContainer}>
          <Text style={HomeStyles.ongoingTitle}>
            🔴 You're currently in a {conversationMode || 'conversation'}
          </Text>
          <Text style={HomeStyles.ongoingOpponent}>
            Opponent: {opponent || 'Unknown'}
          </Text>
          <TouchableOpacity 
            style={HomeStyles.ongoingBtn}
            onPress={() => {
              const screen = conversationMode === 'challenge' ? 'Challenge' : 'Classic';
              navigation.navigate(screen);
            }}
          >
            <Text style={HomeStyles.ongoingBtnText}>🔙 Return to Session</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={HomeStyles.modeWrap}>
            <TouchableOpacity
              style={[HomeStyles.modeBtn, mode === 'classic' && HomeStyles.modeBtnActive]}
              onPress={() => setMode('classic')}
            >
              <Text style={[HomeStyles.modeBtnText, mode === 'classic' && HomeStyles.modeBtnTextActive]}>🎯 Classic</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[HomeStyles.modeBtn, mode === 'challenge' && HomeStyles.modeBtnActive]}
              onPress={() => setMode('challenge')}
            >
              <Text style={[HomeStyles.modeBtnText, mode === 'challenge' && HomeStyles.modeBtnTextActive]}>🏆 Challenge</Text>
            </TouchableOpacity>
          </View>

          {mode === 'classic' ? (
            <>
              <View style={HomeStyles.topicBox}>
                <Text style={HomeStyles.topicLabel}>Topic</Text>
                <Text style={HomeStyles.topicTitle}>
                  {selectedTopic ? selectedTopic.title : (isAuthenticated ? 'Choose a topic' : 'Login to select')}
                </Text>
              </View>
              <DurationPicker selectedDuration={selectedDuration} onSelect={setSelectedDuration} />
              <TouchableOpacity style={[HomeStyles.btnPrimary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={handleStart} disabled={!isAuthenticated}>
                <Text style={HomeStyles.btnText}>
                  {!isAuthenticated ? '🔒 Login' : (selectedTopic ? '⚡ Start' : '📚 Select Topic')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[HomeStyles.btnSecondary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={() => {
                if (!isAuthenticated) {
                  Alert.alert('Login Required', 'Please login to select a topic');
                  return;
                }
                navigation.navigate('Topics');
              }} disabled={!isAuthenticated}>
                <Text style={HomeStyles.btnTextSec}>{selectedTopic ? '🔄 Change' : '📖 Choose Topic'}</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={HomeStyles.challengeInfo}>
              <Text style={HomeStyles.challengeTitle}>🎯 Challenge</Text>
              <Text style={HomeStyles.challengeDesc}>No topic needed. Test your deception skills.</Text>
              <TouchableOpacity style={[HomeStyles.btnPrimary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={handleStart} disabled={!isAuthenticated}>
                <Text style={HomeStyles.btnText}>{!isAuthenticated ? '🔒 Login' : '⚡ Find Match'}</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={HomeStyles.btnWrap}>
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
        </>
      )}
    </View>
  );
}