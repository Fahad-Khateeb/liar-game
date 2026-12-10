// frontend/app/Home.tsx
import React, { useState, useCallback, useEffect } from 'react';
import { getSocket } from '../services/api';
import { useFocusEffect } from '@react-navigation/native';
import { View, TouchableOpacity, Alert, ActivityIndicator, FlatList, Modal } from 'react-native';
import { Text } from '../components/Text';
import { Colors, ConfigStyles, HomeStyles } from '../styles';
import { useAuth } from '../context/AuthContext';
import SideBar, { SideBarButton } from '../components/SideBar';
import {
  getConfig,
  getSelectedDuration,
  getSelectedTopicId,
  setSelectedDuration as saveSelectedDuration,
  setSelectedTopicId as saveSelectedTopicId,
} from '../services/localStorage';
import { formatDuration } from '../utils';
import { Topic } from '../types';

export default function HomeScreen({ navigation }: any) {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [durations, setDurations] = useState<number[]>([]);
  const [configLoading, setConfigLoading] = useState(true);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  const [topicPickerOpen, setTopicPickerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState(1);
  const { isAuthenticated, isLoading, user } = useAuth();
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [sessionMode, setSessionMode] = useState<1 | 0 | null>(null);

  useEffect(() => {
    let active = true;

    const loadConfig = async () => {
      try {
        const [config, savedTopicId, savedDuration] = await Promise.all([
          getConfig(),
          getSelectedTopicId(),
          getSelectedDuration(),
        ]);
        const availableTopics: Topic[] = config.classic?.topics ?? [];
        const availableDurations: number[] = config.classic?.durations ?? [];
        const topicId = savedTopicId != null && availableTopics.some(topic => topic.id === savedTopicId)
          ? savedTopicId
          : availableTopics[0]?.id ?? null;
        const duration = savedDuration != null && availableDurations.includes(savedDuration)
          ? savedDuration
          : availableDurations[0] ?? null;

        if (active) {
          setTopics(availableTopics);
          setDurations(availableDurations);
          setSelectedTopicId(topicId);
          setSelectedDuration(duration);
        }
      } catch (error) {
        console.error('❌ Config load error:', error);
        if (active) Alert.alert('Error', 'Failed to load topic and duration options.');
      } finally {
        if (active) setConfigLoading(false);
      }
    };

    void loadConfig();
    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      const socket = getSocket();
      if (!socket) return;

      const onClassic = () => { setHasActiveSession(true); setSessionMode(1); };
      const onChallenge = () => { setHasActiveSession(true); setSessionMode(0); };
      const off = () => { setHasActiveSession(false); setSessionMode(null); };

      socket.on('classicFound', onClassic);
      socket.on('challengeFound', onChallenge);
      socket.on('classicEnded', off);
      socket.on('challengeEnded', off);
      socket.emit('checkActiveSession');

      return () => {
        socket.off('classicFound', onClassic);
        socket.off('challengeFound', onChallenge);
        socket.off('classicEnded', off);
        socket.off('challengeEnded', off);
      };
    }, [])
  );

  const handleSelectTopic = async (topic: Topic) => {
    setSelectedTopicId(topic.id);
    setTopicPickerOpen(false);
    try {
      await saveSelectedTopicId(topic.id);
    } catch (error) {
      console.error('❌ Failed to save selected topic:', error);
      Alert.alert('Error', 'Failed to save selected topic.');
    }
  };

  const handleSelectDuration = async (duration: number) => {
    setSelectedDuration(duration);
    try {
      await saveSelectedDuration(duration);
    } catch (error) {
      console.error('❌ Failed to save selected duration:', error);
      Alert.alert('Error', 'Failed to save selected duration.');
    }
  };

  const handleStart = () => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to start');
      return;
    }
    if (mode === 0) {
      navigation.navigate('Matchmaking', { mode: 0 });
      return;
    }
    if (selectedTopicId == null || selectedDuration == null) {
      Alert.alert('Incomplete', 'Please select a topic and duration.');
      return;
    }
    navigation.navigate('Matchmaking', { mode: 1, topicId: selectedTopicId, duration: selectedDuration });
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
      <SideBar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} navigation={navigation} currentScreen="Home" />

      {isAuthenticated && user ? (
        <Text style={HomeStyles.welcome}>👋 Welcome, {user.username}!</Text>
      ) : (
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={HomeStyles.welcome}>👋 Tap to Login</Text>
        </TouchableOpacity>
      )}

      {hasActiveSession ? (
        <View style={HomeStyles.sessionBox}>
          <Text style={HomeStyles.sessionTitle}>
            {sessionMode === 1 ? '💬 Classic Session Active' : '🎯 Challenge Session Active'}
          </Text>
          <Text style={HomeStyles.sessionDesc}>Tap the ribbon at the bottom to return to your session.</Text>
        </View>
      ) : (
        <>
          <View style={HomeStyles.modeWrap}>
            <TouchableOpacity
              style={[HomeStyles.modeBtn, mode === 1 && HomeStyles.modeBtnActive]}
              onPress={() => { setTopicPickerOpen(false); setMode(1); }}
            >
              <Text style={[HomeStyles.modeBtnText, mode === 1 && HomeStyles.modeBtnTextActive]}>🎯 Classic</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[HomeStyles.modeBtn, mode === 0 && HomeStyles.modeBtnActive]}
              onPress={() => { setTopicPickerOpen(false); setMode(0); }}
            >
              <Text style={[HomeStyles.modeBtnText, mode === 0 && HomeStyles.modeBtnTextActive]}>🏆 Challenge</Text>
            </TouchableOpacity>
          </View>

          {mode === 1 ? (
            configLoading ? (
              <View style={ConfigStyles.loading}>
                <ActivityIndicator size="large" color={Colors.primary} />
                <Text style={ConfigStyles.loadingText}>Loading...</Text>
              </View>
            ) : (
              <View>
                <View style={ConfigStyles.topicBox}>
                  <Text style={ConfigStyles.topicLabel}>Topic</Text>
                  <TouchableOpacity onPress={() => setTopicPickerOpen(true)}>
                    <Text style={ConfigStyles.topicTitle}>
                      {topics.find(topic => topic.id === selectedTopicId)?.title || 'Choose a topic'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={ConfigStyles.durationContainer}>
                  <Text style={ConfigStyles.durationLabel}>⏱️ Duration</Text>
                  <View style={ConfigStyles.durationOptions}>
                    {durations.map(duration => (
                      <TouchableOpacity
                        key={duration}
                        style={[
                          ConfigStyles.durationOpt,
                          selectedDuration === duration && ConfigStyles.durationOptActive,
                        ]}
                        onPress={() => { void handleSelectDuration(duration); }}
                      >
                        <Text
                          style={[
                            ConfigStyles.durationOptText,
                            selectedDuration === duration && ConfigStyles.durationOptTextActive,
                          ]}
                        >
                          {formatDuration(duration)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <Modal
                  visible={topicPickerOpen}
                  animationType="slide"
                  onRequestClose={() => setTopicPickerOpen(false)}
                >
                  <View style={ConfigStyles.container}>
                    <View style={ConfigStyles.header}>
                      <Text style={ConfigStyles.title}>Select Topic</Text>
                      <TouchableOpacity onPress={() => setTopicPickerOpen(false)}>
                        <Text style={ConfigStyles.closeBtn}>✕</Text>
                      </TouchableOpacity>
                    </View>
                    <FlatList
                      data={topics}
                      keyExtractor={topic => topic.id.toString()}
                      renderItem={({ item }) => (
                        <TouchableOpacity
                          style={[
                            ConfigStyles.card,
                            selectedTopicId === item.id && ConfigStyles.cardSelected,
                          ]}
                          onPress={() => { void handleSelectTopic(item); }}
                        >
                          <View style={[ConfigStyles.badge, { backgroundColor: Colors.getCategoryColor(item.category) }]}>
                            <Text style={ConfigStyles.badgeText}>{item.category}</Text>
                          </View>
                          <Text style={ConfigStyles.title}>{item.title}</Text>
                        </TouchableOpacity>
                      )}
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={ConfigStyles.list}
                    />
                  </View>
                </Modal>
              </View>
            )
          ) : (
            <View style={HomeStyles.challengeInfo}>
              <Text style={HomeStyles.challengeTitle}>🎯 Challenge</Text>
              <Text style={HomeStyles.challengeDesc}>No topic needed. Test your deception skills.</Text>
            </View>
          )}

          <TouchableOpacity style={[HomeStyles.btnPrimary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={handleStart} disabled={!isAuthenticated}>
            <Text style={HomeStyles.btnText}>
              {!isAuthenticated ? '🔒 Login'
                : mode === 1 ? (selectedTopicId != null && selectedDuration != null ? '⚡ Classic Match' : '📚 Select Topic')
                : '⚡ Challenge Match'}
            </Text>
          </TouchableOpacity>
        </>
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
    </View>
  );
}