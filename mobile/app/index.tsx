// mobile/app/index.tsx
import React, { useState, useEffect } from 'react';
import { View, TouchableOpacity, Alert } from 'react-native';
import { Text } from '../app/components/Text';
import { HomeStyles } from './styles';
import { useAuth } from './context/AuthContext';
import Sidebar, { SideBarButton } from './components/Sidebar';
import Config from './config';
import { getSelectedTopicId, getTopicById } from '../services/localStorage';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }: any) {
  const [selectedTopic, setSelectedTopic] = useState<any>(null);
  const [selectedDuration, setSelectedDuration] = useState(300);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mode, setMode] = useState('classic');
  const { isAuthenticated, isLoading, user } = useAuth();

  useEffect(() => {
    const loadTopic = async () => {
      const id = await getSelectedTopicId();
      if (id) {
        const topic = await getTopicById(id);
        setSelectedTopic(topic);
      }
      // ✅ Load saved duration
      const savedDuration = await AsyncStorage.getItem('selectedDuration');
      if (savedDuration) {
        setSelectedDuration(JSON.parse(savedDuration));
      }
    };
    loadTopic();
  }, []);

  const handleStart = () => {
    if (!isAuthenticated) {
      Alert.alert('Login Required', 'Please login to start');
      return;
    }

    if (mode === 'classic') {
      if (!selectedTopic) {
        Alert.alert('No Topic', 'Please select a topic first.');
        return;
      }
      navigation.navigate('Matchmaking', { topicId: selectedTopic.id, duration: selectedDuration });
    } else {
      navigation.navigate('Matchmaking');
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
        <Config 
          onSelect={(topicId, duration) => {
            setSelectedTopic({ id: topicId });
            setSelectedDuration(duration);
          }}
          initialDuration={selectedDuration}
        />
      ) : (
        <View style={HomeStyles.challengeInfo}>
          <Text style={HomeStyles.challengeTitle}>🎯 Challenge</Text>
          <Text style={HomeStyles.challengeDesc}>No topic needed. Test your deception skills.</Text>
        </View>
      )}

      <TouchableOpacity style={[HomeStyles.btnPrimary, !isAuthenticated && HomeStyles.btnDisabled]} onPress={handleStart} disabled={!isAuthenticated}>
        <Text style={HomeStyles.btnText}>
          {!isAuthenticated ? '🔒 Login' : mode === 'classic' ? (selectedTopic ? '⚡ Start' : '📚 Select Topic') : '⚡ Find Match'}
        </Text>
      </TouchableOpacity>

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