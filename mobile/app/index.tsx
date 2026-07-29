// index.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { View, TouchableOpacity, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { useFocusEffect } from '@react-navigation/native';
import { getMe, getAuthToken, getSelectedTopic } from '../services/api';
import { Colors, HomeStyles } from './styles';
import { useDebate } from './context/DebateContext';
import DurationPicker from './durationPicker';
import RibbonButton from './components/RibbonButton';
import Sidebar from './components/Sidebar';

type GameMode = 'classic' | 'challenge';

export default function HomeScreen({ navigation }: any) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>('classic');
  const { isInDebate, debateRoomId, debateTopic, debateOpponent } = useDebate();

  useEffect(() => {
    checkAuth();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSelectedTopic();
    }, [])
  );

  const checkAuth = async () => {
    const token = await getAuthToken();
    if (!token) {
      navigation.replace('Login');
      return;
    }
    try {
      const userData = await getMe();
      setUser(userData);
    } catch (error) {
      navigation.replace('Login');
    } finally {
      setLoading(false);
    }
  };

  const loadSelectedTopic = async () => {
    const topic = await getSelectedTopic();
    setSelectedTopic(topic);
  };

  const handleStartDebate = () => {
    if (!selectedTopic) {
      Alert.alert('No Topic', 'Please select a topic first.');
      navigation.navigate('Topics');
      return;
    }
    
    if (gameMode === 'challenge') {
      Alert.alert(
        '🚧 Coming Soon!',
        'Challenge mode is under development. Stay tuned!',
        [{ text: 'OK' }]
      );
      return;
    }
    
    navigation.navigate('Matchmaking', {
      topic: selectedTopic,
      duration: selectedDuration,
    });
  };

  const handleSelectTopic = () => {
    navigation.navigate('Topics');
  };

  if (loading) {
    return (
      <View style={HomeStyles.loading}>
        <Text style={HomeStyles.loadingText}>Loading...</Text>
      </View>
    );
  }

  // ✅ If in an active debate, show the "Ongoing Debate" view
  if (isInDebate) {
    return (
      <View style={HomeStyles.container}>
        <RibbonButton onPress={() => setSidebarOpen(true)} />
        
        <View style={HomeStyles.ongoingContainer}>
          <Text style={HomeStyles.ongoingIcon}>🔴</Text>
          <Text style={HomeStyles.ongoingTitle}>Ongoing Debate</Text>
          
          <TouchableOpacity 
            style={HomeStyles.ongoingBtn}
            onPress={() => {
              navigation.navigate('Debate', {
                roomId: debateRoomId,
                topic: debateTopic,
                opponent: debateOpponent,
              });
            }}
          >
            <Text style={HomeStyles.ongoingBtnText}>🔙 Return to Debate</Text>
          </TouchableOpacity>
        </View>

        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          navigation={navigation}
          currentScreen="Home"
        />
      </View>
    );
  }

  // ✅ Normal home view
  return (
    <View style={HomeStyles.container}>
      <RibbonButton onPress={() => setSidebarOpen(true)} />

      <Text style={HomeStyles.welcome}>👋 Welcome, {user?.username}!</Text>

      {selectedTopic ? (
        <View style={HomeStyles.topicBox}>
          <Text style={HomeStyles.topicLabel}>Current Topic</Text>
          <Text style={HomeStyles.topicTitle}>{selectedTopic.title}</Text>
        </View>
      ) : (
        <View style={HomeStyles.topicBox}>
          <Text style={HomeStyles.topicLabel}>No Topic Selected</Text>
          <Text style={[HomeStyles.topicTitle, { color: Colors.textSecondary, fontSize: 14 }]}>
            Tap "Choose Topic" below
          </Text>
        </View>
      )}

      <DurationPicker selectedDuration={selectedDuration} onSelect={setSelectedDuration} />

      {/* Mode Selector */}
      <View style={HomeStyles.modeWrap}>
        <TouchableOpacity
          style={[
            HomeStyles.modeBtn,
            gameMode === 'classic' && HomeStyles.modeBtnActive,
          ]}
          onPress={() => setGameMode('classic')}
        >
          <Text
            style={[
              HomeStyles.modeBtnText,
              gameMode === 'classic' && HomeStyles.modeBtnTextActive,
            ]}
          >
            🎯 Classic
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            HomeStyles.modeBtn,
            gameMode === 'challenge' && HomeStyles.modeBtnActive,
          ]}
          onPress={() => setGameMode('challenge')}
        >
          <Text
            style={[
              HomeStyles.modeBtnText,
              gameMode === 'challenge' && HomeStyles.modeBtnTextActive,
            ]}
          >
            🏆 Challenge
          </Text>
        </TouchableOpacity>
      </View>

      <View style={HomeStyles.btnWrap}>
        <TouchableOpacity style={HomeStyles.btnPrimary} onPress={handleStartDebate}>
          <Text style={HomeStyles.btnText}>
            {selectedTopic 
              ? (gameMode === 'classic' ? '⚡ Start Debate' : '🏆 Start Challenge') 
              : '📚 Select Topic'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={HomeStyles.btnSecondary} onPress={handleSelectTopic}>
          <Text style={HomeStyles.btnTextSec}>
            {selectedTopic ? '🔄 Change Topic' : '📖 Choose Topic'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={HomeStyles.btnSecondary} onPress={() => navigation.navigate('History')}>
          <Text style={HomeStyles.btnTextSec}>📋 History</Text>
        </TouchableOpacity>
      </View>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        navigation={navigation}
        currentScreen="Home"
      />
    </View>
  );
}